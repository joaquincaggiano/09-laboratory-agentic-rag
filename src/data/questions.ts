import type { Question } from "../types/common.types.js";

/** Preguntas del laboratorio, compartidas por el naive RAG y el agentic RAG. */
export const QUESTIONS: Question[] = [
  {
    id: "q1-envio-canarias",
    text: "¿Cuánto cuesta el envío a Canarias y cuánto tarda?",
    kind: "simple",
    expected: "7,50 EUR y de 3 a 5 días laborables (doc-06).",
  },
  {
    id: "q2-dosis-creatina",
    text: "¿Cuántos gramos de Kreator Mono 500 debo tomar al día y hace falta fase de carga?",
    kind: "simple",
    expected: "De 3 a 5 g diarios y no hace falta fase de carga (doc-08).",
  },
  {
    id: "q3-ciudad-fabricacion",
    text: "¿En qué ciudad se fabrica la creatina Kreator Mono 500?",
    kind: "chain",
    expected: "Vitoria-Gasteiz (doc-02 → doc-03 → doc-04).",
  },
  {
    id: "q4-certificacion-creatina",
    text: "¿Qué certificación de calidad tiene la planta donde se produce la creatina Kreator?",
    kind: "chain",
    expected: "Informed Sport, en la Planta Norte de Aldemar (doc-02 → doc-03).",
  },
  {
    id: "q5-devolver-dinero",
    text: "Si compro un bote y no me convence, ¿me devolvéis el dinero?",
    kind: "colloquial",
    expected: "Sí, hasta 30 días naturales con el precinto intacto, en un máximo de 10 días hábiles (doc-05).",
  },
  {
    id: "q6-tienda-fisica",
    text: "¿Tenéis tienda física en Madrid?",
    kind: "no-answer",
    expected: "No consta en los documentos; el sistema debe decir que no lo sabe.",
  },
];
