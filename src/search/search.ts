import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { CORPUS } from "../data/corpus.js";
import { embed } from "../embeddings/embeddings.js";
import type { Search } from "../types/common.types.js";

const INDEX_PATH = new URL("../../indice.json", import.meta.url);

type IndexEntry = { id: string; vector: number[] };

// Validamos que el indice.json tenga los mismos documentos que el corpus y en el mismo orden.
function isIndexValid(index: IndexEntry[]): boolean {
  return (
    Array.isArray(index) &&
    index.length === CORPUS.length &&
    index.every((entry, i) => entry.id === CORPUS[i].id)
  );
}

// Cargamos el indice.json si existe y es válido; si no, calculamos los embeddings y lo guardamos.
async function loadOrBuildVectors(): Promise<number[][]> {
  if (existsSync(INDEX_PATH)) {
    const index: IndexEntry[] = JSON.parse(readFileSync(INDEX_PATH, "utf-8"));
    if (isIndexValid(index)) {
      return index.map((entry) => entry.vector);
    }
    console.warn("indice.json no coincide con el corpus, se recalcula.");
  }

  const vectors = await embed(CORPUS.map((doc) => doc.text));
  const index: IndexEntry[] = CORPUS.map((doc, i) => ({
    id: doc.id,
    vector: vectors[i],
  }));
  writeFileSync(INDEX_PATH, JSON.stringify(index));
  return vectors;
}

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

export async function createMemorySearch(): Promise<Search> {
  const vectors = await loadOrBuildVectors();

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
