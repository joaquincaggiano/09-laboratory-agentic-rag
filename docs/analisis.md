# 📊 Análisis: Naive RAG vs. Agentic RAG

## ❓ Pregunta

> Para tu empresa, ¿qué preguntas mandarías al naive RAG y cuáles al agente? Justifícalo con la tabla.

---

## 📈 Tabla de resultados

Tres ejecuciones por pregunta y sistema. Tokens = entrada + salida, media por ejecución. Los datos salen de `trazas.json` (`npm run report`).

| Pregunta | Sistema | Búsquedas (mín–máx) | Llamadas al modelo | Tokens totales | Latencia media (ms) | ¿Correcta? |
|---|---|---|---|---|---|---|
| q1-envio-canarias | naive | 1 | 1 | 615 | 1105 | ✅ 3/3 |
| q1-envio-canarias | agentic | 1–2 | 2 | 2633 | 1996 | ✅ 3/3 |
| q2-dosis-creatina | naive | 1 | 1 | 666 | 1045 | ✅ 3/3 |
| q2-dosis-creatina | agentic | 1 | 2 | 2638 | 2010 | ✅ 3/3 |
| q3-ciudad-fabricacion | naive | 1 | 1 | 622 | 960 | ❌ 0/3 |
| q3-ciudad-fabricacion | agentic | 2 | 3 | 4444 | 2855 | ✅ 3/3 |
| q4-certificacion-creatina | naive | 1 | 1 | 591 | 833 | ✅ 3/3 |
| q4-certificacion-creatina | agentic | 1 | 2 | 2557 | 1660 | ✅ 3/3 |
| q5-devolver-dinero | naive | 1 | 1 | 677 | 1240 | ✅ 3/3 |
| q5-devolver-dinero | agentic | 1 | 2 | 2683 | 2444 | ✅ 3/3 |
| q6-tienda-fisica | naive | 1 | 1 | 574 | 1100 | ⚠️ 1/3 |
| q6-tienda-fisica | agentic | 0–1 | 1–2 | 1574 | 1848 | ⚠️ 2/3 |

✅ todas correctas · ⚠️ parcial · ❌ ninguna. En q6 la respuesta correcta es "no consta en los documentos". Cuenta como fallo deducir "no tenemos tienda física" a partir de que Vitalcore es una tienda online, y en una ejecución del naive además se afirmó que las instalaciones de producción son de Vitalcore, cuando son del proveedor.

---

## 💬 Respuesta

Por los datos que obtuve al ejecutar ambos RAG, puedo decir que para mi tipo de empresa con el **RAG Naive** me es suficiente con **preguntas simples**. Ya para **preguntas encadenadas** el RAG Naive no me fue suficiente y obtuve mejor respuesta del **RAG Agéntico**.

Hay que tener en cuenta que el RAG Agéntico siempe me gastó entre 4 y 7 veces más tokens que el RAG simple, por lo que el consumo en gasto de dinero sería notable con muchas peticiones.
