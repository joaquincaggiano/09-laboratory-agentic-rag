import { readFileSync } from "node:fs";
import { QUESTIONS } from "./data/questions.js";
import type { SystemName, Trace } from "./types/common.types.js";

const traces: Trace[] = JSON.parse(
  readFileSync(new URL("../trazas.json", import.meta.url), "utf-8"),
);

/**
 * Corrección revisada a mano leyendo las respuestas de trazas.json
 * (cuántas de las 3 ejecuciones fueron correctas), por id de pregunta y sistema.
 */
const CORRECT_RUNS: Record<string, Record<SystemName, number>> = {
  "q1-envio-canarias": { naive: 3, agentic: 3 },
  "q2-dosis-creatina": { naive: 3, agentic: 3 },
  "q3-ciudad-fabricacion": { naive: 0, agentic: 3 },
  "q4-certificacion-creatina": { naive: 3, agentic: 3 },
  "q5-devolver-dinero": { naive: 3, agentic: 3 },
  "q6-tienda-fisica": { naive: 1, agentic: 2 },
};

const range = (values: number[]) => {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `${min}` : `${min}–${max}`;
};
const mean = (values: number[]) =>
  Math.round(values.reduce((a, b) => a + b, 0) / values.length);

const rows = ["| Pregunta | Sistema | Búsquedas (mín–máx) | Llamadas al modelo | Tokens totales | Latencia media (ms) | ¿Correcta? |", "|---|---|---|---|---|---|---|"];

for (const q of QUESTIONS) {
  for (const system of ["naive", "agentic"] as const) {
    const runs = traces.filter((t) => t.question === q.text && t.system === system);
    const correct = CORRECT_RUNS[q.id][system];
    const mark = correct === runs.length ? "✅" : correct === 0 ? "❌" : "⚠️";
    rows.push(
      `| ${q.id} | ${system} | ${range(runs.map((t) => t.searches.length))} | ${range(runs.map((t) => t.modelCalls))} | ${mean(runs.map((t) => t.inputTokens + t.outputTokens))} | ${mean(runs.map((t) => t.latencyMs))} | ${mark} ${correct}/${runs.length} |`,
    );
  }
}

console.log(rows.join("\n"));
