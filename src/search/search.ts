import { CORPUS } from "../data/corpus.js";
import { embed } from "../embeddings/embeddings.js";
import { Search } from "../types/common.types.js";

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/** Indexa el corpus en memoria: un embedding por documento, en cada ejecución. */
export async function search(): Promise<Search> {
  const vectors = await embed(CORPUS.map((doc) => doc.text));

  return async (question, k) => {
    const [questionVector] = await embed([question]);
    return CORPUS.map((doc, i) => ({
      ...doc,
      similarity: cosineSimilarity(questionVector, vectors[i]),
    }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, k);
  };
}
