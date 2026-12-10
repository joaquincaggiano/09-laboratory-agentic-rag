export type Chunk = {
  id: string;
  title: string;
  source: string;
  date: string;
  text: string;
}

export type Search = (question: string, k: number) => Promise<Chunk[]>;