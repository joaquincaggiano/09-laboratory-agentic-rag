import { writeFileSync } from "node:fs";
import { QUESTIONS } from "./data/questions.js";
import { answerQuestion } from "./rags/naiveRag.js";
import { runAgent } from "./rags/agenticRag.js";
import { createMemorySearch } from "./search/search.js";
import type { Trace } from "./types/common.types.js";

const RUNS_PER_QUESTION = 3;
const NAIVE_K = 3;
const TRACES_PATH = new URL("../trazas.json", import.meta.url);

async function main() {
  const search = await createMemorySearch();
  const traces: Trace[] = [];

  for (const question of QUESTIONS) {
    console.log(`\n=== ${question.id} (${question.kind}): ${question.text}`);

    const questionTraces: Trace[] = [];

    for (let run = 1; run <= RUNS_PER_QUESTION; run++) {
      const naive = await answerQuestion(search, question.text, NAIVE_K);
      const agentic = await runAgent(search, question.text);
      questionTraces.push(naive, agentic);
    }
    traces.push(...questionTraces);

    // Una tabla por pregunta: una fila por ejecución y sistema.
    console.table(
      questionTraces.map((t, i) => ({
        run: Math.floor(i / 2) + 1,
        system: t.system,
        searches: t.searches.length,
        modelCalls: t.modelCalls,
        tokens: t.inputTokens + t.outputTokens,
        latencyMs: t.latencyMs,
      })),
    );

    // Las respuestas, fuera de la tabla porque son largas: la de la primera ejecución.
    for (const t of questionTraces.slice(0, 2)) {
      console.log(`  ${t.system.padEnd(7)} → ${t.answer.replace(/\s+/g, " ").slice(0, 200)}`);
    }
    console.log(`  esperada → ${question.expected}`);
  }

  writeFileSync(TRACES_PATH, JSON.stringify(traces, null, 2));
  console.log(`\n${traces.length} trazas guardadas en trazas.json`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
