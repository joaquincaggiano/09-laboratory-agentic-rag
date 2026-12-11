export type Chunk = {
  id: string;
  title: string;
  source: string;
  date: string;
  text: string;
};

export type SearchResult = Chunk & { similarity: number };

export type Search = (question: string, k: number) => Promise<SearchResult[]>;

export type QuestionKind = "simple" | "chain" | "colloquial" | "no-answer";

export type Question = {
  id: string;
  text: string;
  kind: QuestionKind;
  /** Respuesta esperada, para decidir a mano si la respuesta del sistema fue correcta. */
  expected: string;
};

export type SystemName = "naive" | "agentic";

export type Trace = {
  question: string;
  system: SystemName;
  searches: { query: string; ids: string[] }[];
  modelCalls: number;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  answer: string;
};
