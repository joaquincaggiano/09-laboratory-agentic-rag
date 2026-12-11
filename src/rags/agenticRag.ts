import type OpenAI from "openai";
import { client, MODEL } from "../config/config.js";
import type { Search, Trace } from "../types/common.types.js";

const MAX_ITERATIONS = 5;
const TOOL_K = 2;

const SYSTEM_PROMPT = `Eres el asistente de Vitalcore Nutrición Deportiva, una tienda de suplementos deportivos.
Tienes la herramienta search_docs para consultar los documentos de la empresa.

Cuándo buscar:
- Cualquier pregunta sobre productos, precios, proveedores, envíos, devoluciones, garantías, alérgenos o políticas de la empresa: BUSCA antes de responder. Nunca respondas de memoria sobre la empresa.
- Si la pregunta necesita varios datos encadenados (por ejemplo producto → proveedor → planta → ciudad), haz una búsqueda por cada eslabón usando lo que descubriste en la anterior.
- Si los resultados no responden, reformula la consulta con otras palabras (la gente habla coloquial y los documentos son formales) antes de rendirte.

Cuándo NO buscar:
- Saludos, agradecimientos o conversación general que no dependa de los documentos.

Reglas de respuesta:
- Responde SOLO con lo que aparezca en los documentos, y cita el id del documento entre corchetes, por ejemplo [doc-03].
- Si tras buscar no hay información suficiente, di claramente que no lo sabes. No inventes.
- Responde en español y de forma breve.`;

export const tools: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "search_docs",
      description:
        "Busca en la documentación de Vitalcore (catálogo, proveedores, envíos, devoluciones, garantías, guías, alérgenos). Devuelve los 2 fragmentos más relevantes con su id.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description:
              "Texto a buscar, con las palabras clave de lo que necesitas saber.",
          },
        },
        required: ["query"],
      },
    },
  },
];

type SearchLog = Trace["searches"];

/** Agentic RAG: el modelo decide cuándo y qué buscar, con un máximo de 5 iteraciones. */
export async function runAgent(
  search: Search,
  question: string,
): Promise<Trace> {
  const start = performance.now();
  const searches: SearchLog = [];
  let modelCalls = 0;
  let inputTokens = 0;
  let outputTokens = 0;

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: question },
  ];

  const buildTrace = (answer: string): Trace => ({
    question,
    system: "agentic",
    searches,
    modelCalls,
    inputTokens,
    outputTokens,
    latencyMs: Math.round(performance.now() - start),
    answer,
  });

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages,
      tools,
    });
    modelCalls++;
    inputTokens += completion.usage?.prompt_tokens ?? 0;
    outputTokens += completion.usage?.completion_tokens ?? 0;

    const message = completion.choices[0].message;
    messages.push(message);

    // Sin tool_calls, el modelo ya respondió.
    if (!message.tool_calls?.length) {
      return buildTrace(message.content ?? "");
    }

    // Un mensaje puede traer varias tool_calls: se responde a todas con su tool_call_id.
    for (const toolCall of message.tool_calls) {
      let result: string;
      if (
        toolCall.type === "function" &&
        toolCall.function.name === "search_docs"
      ) {
        let query: string | undefined;
        try {
          query = (JSON.parse(toolCall.function.arguments) as { query?: string })
            .query;
        } catch {
          // JSON mal formado: se trata igual que un query ausente.
        }

        if (query) {
          const chunks = await search(query, TOOL_K);
          searches.push({ query, ids: chunks.map((c) => c.id) });
          result = chunks
            .map((c) => `[${c.id}] ${c.title}\n${c.text}`)
            .join("\n\n");
        } else {
          result =
            "Error: argumentos inválidos. Envía un JSON con el campo 'query'.";
        }
      } else {
        result = "Error: herramienta desconocida.";
      }
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: result,
      });
    }
  }

  return buildTrace(
    `No he podido responder: se agotó el límite de ${MAX_ITERATIONS} iteraciones sin llegar a una respuesta fiable.`,
  );
}
