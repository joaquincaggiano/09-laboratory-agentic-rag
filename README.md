# 🧪 Agentic RAG vs. Naive RAG

Laboratorio que compara un **naive RAG** (una búsqueda, una respuesta) con un **agentic RAG** (el modelo decide cuándo y qué buscar, con el bucle escrito a mano) sobre las mismas preguntas.

La empresa del corpus es **Vitalcore Nutrición Deportiva**, una tienda online de suplementos deportivos inventada.

## 📦 Requisitos

- Node.js 20 o superior
- Una clave del servicio del curso

## ⚙️ Instalación

```bash
npm install
```

Crea un archivo `.env` en la raíz:

```env
OPENAI_API_KEY=<tu clave del curso>
OPENAI_BASE_URL=https://ai.commitacademy.io/v1
MODEL=fast
MODEL_EMBEDDING=embed
```

## ▶️ Cómo ejecutarlo

```bash
npm start
```

Recorre las 6 preguntas, ejecuta cada una **3 veces con cada sistema** y:

- imprime en consola una tabla por pregunta (búsquedas, llamadas al modelo, tokens y latencia),
- guarda las 36 trazas en `trazas.json`.

La primera vez calcula los embeddings del corpus con una sola llamada y los guarda en `indice.json`. Las siguientes ejecuciones lo reutilizan. Si cambias el corpus, el índice se recalcula solo (o bórralo a mano).

Para generar la tabla de resultados en Markdown a partir de `trazas.json`:

```bash
npm run report
```

## 🗂️ Estructura

```
src/
├── app.ts                  # ejecuta las preguntas con ambos sistemas y guarda trazas.json
├── report.ts               # genera la tabla de resultados desde trazas.json
├── config/config.ts        # cliente de OpenAI y variables del .env
├── data/
│   ├── corpus.ts           # CORPUS: 10 documentos de Vitalcore
│   └── questions.ts        # QUESTIONS: preguntas compartidas por ambos sistemas
├── embeddings/embeddings.ts  # embed() con encoding_format "float"
├── search/search.ts        # buscador en memoria (coseno) + indice.json
├── rags/
│   ├── naiveRag.ts         # answerQuestion(search, question, k)
│   └── agenticRag.ts       # runAgent(search, question)
└── types/common.types.ts   # Chunk, SearchResult, Search, Question, Trace
docs/
├── laboratory-assigment.md # enunciado
└── analisis.md             # tabla de resultados y conclusiones
indice.json                 # embeddings del corpus (generado)
trazas.json                 # trazas de las ejecuciones (generado)
```

## 🧠 Cómo funciona

**Buscador** (`createMemorySearch`): carga o calcula los embeddings del corpus una sola vez y, para cada consulta, devuelve los *k* chunks con mayor similitud coseno.

**Naive RAG** (`answerQuestion`): busca una vez con `k=3`, construye el contexto con esos chunks y responde con una única llamada al modelo.

**Agentic RAG** (`runAgent`): le da al modelo la herramienta `search_docs(query)`, que devuelve 2 chunks con su `id`. El *system prompt* indica cuándo buscar y cuándo no. El bucle tiene un **límite de 5 iteraciones**: si se agota, devuelve un aviso claro en lugar de inventar una respuesta. Si el modelo pide varias `tool_calls` en un mensaje, se responde a todas con su `tool_call_id`.

**Trazas** (`trazas.json`): una por consulta y sistema, con la pregunta, el sistema (`naive` o `agentic`), las búsquedas (consulta e ids devueltos), el número de llamadas al modelo, los tokens de entrada y salida sumados, la latencia total y la respuesta final.

## 📊 Resultados

La tabla completa y la conclusión (qué preguntas mandar a cada sistema) están en [`docs/analisis.md`](docs/analisis.md).
