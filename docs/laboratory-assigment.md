# 🧪 Laboratorio: Agentic RAG vs. Naive RAG

## 📋 Enunciado

> **Objetivo:** construir un *agentic RAG* con el bucle del agente escrito a mano, compararlo con un *naive RAG* sobre las mismas preguntas y decidir con números cuándo compensa.

Programa en **Python** o **TypeScript**, a mano o con ayuda de una IA: lo importante es que entiendas el concepto y cómo funciona. Los nombres de las funciones van en inglés (`run_agent` en Python, `runAgent` en TypeScript).

---

## 🛠️ Actividades a realizar

### 1. Preparación

Crear una carpeta `laboratorio-agentic-rag` e instalar la librería oficial de OpenAI y la que carga el `.env`:

| Lenguaje | Comandos |
| --- | --- |
| **Python** | `python3 -m venv .venv`, activar el entorno y `pip install openai python-dotenv` |
| **TypeScript** | `npm init -y`, `npm pkg set type=module`, `npm install openai dotenv` y `npm install --save-dev tsx` |

Crear el archivo `.env` con tu clave del curso:

```env
OPENAI_API_KEY=<tu clave del curso>
OPENAI_BASE_URL=https://ai.commitacademy.io/v1
MODELO=fast
MODELO_EMBEDDING=embed
```

### 2. El corpus

Inventa una empresa pequeña (una academia, un gimnasio, una tienda...) y escribe **entre 8 y 12 documentos** cortos, de uno o dos párrafos.

> ⚠️ Tiene que ser **inventada**: así el modelo no puede saber nada de ella, y cualquier dato correcto que dé tiene que venir de tus documentos.

Cada documento tiene los campos `id`, `title`, `source`, `date` y `text`. Entre ellos tiene que haber, a propósito:

- 🔗 **Una cadena de tres documentos:** un dato que solo se responde enlazando los tres. Por ejemplo, el catálogo dice qué proveedor tiene un producto, otro documento da la garantía de esa pieza y otro dice dónde fabrica ese proveedor.
- 🗣️ **Un documento con vocabulario formal** sobre algo que la gente pregunta de forma coloquial (*"reembolso"* frente a *"me devolvéis el dinero"*).

> 💡 Con un documento por chunk basta.

### 3. Lo que tiene que hacer tu código

#### 🔍 Buscador en memoria

Calcula los embeddings **una sola vez** y guárdalos en `indice.json`.

`search(consulta, k)` devuelve los *k* chunks más parecidos con:

`id` · `title` · `source` · `date` · `text` · `similarity`

> La similitud es **coseno**: más es mejor.

#### 📚 Naive RAG (referencia)

`answerQuestion(search, question, k)` busca **una vez** con `k=3` y responde con ese contexto.

#### 🤖 Agentic RAG

`runAgent(search, question)`:

- Le da al modelo una herramienta `search_docs(query)` que devuelve **2 chunks** con su `id`.
- Usa un *system prompt* que diga **cuándo buscar y cuándo no**.
- Tiene un **límite de 5 iteraciones**. Si se agota, no inventa una respuesta: devuelve un aviso claro.

#### 🧾 Trazas

Una traza por consulta, en `trazas.json`, para **los dos sistemas**. Cada traza incluye:

| Campo | Descripción |
| --- | --- |
| Pregunta | La consulta realizada |
| Sistema | `naive` o `agentic` |
| Búsquedas | Cada una con su consulta y los `id` que devolvió |
| Llamadas al modelo | Número total |
| Tokens | Entrada y salida, sumando todas las llamadas |
| Latencia | Total |
| Respuesta | Texto final |

### 💡 Dos pistas

1. Un mismo mensaje del modelo puede traer **varias** `tool_calls`. Recórrelas todas y responde a cada una con su `tool_call_id`, o la siguiente llamada fallará.
2. Pasa `encoding_format: "float"` al pedir los embeddings. Con el formato por defecto, el servicio del curso devuelve vectores que no sirven.

---

## 📦 Entregable

El estudiante deberá enviar un archivo `.zip` que contenga:

- 💻 El **código fuente**, el **corpus** y un **README** breve con cómo ejecutarlo.
- 📄 El archivo `trazas.json` con las ejecuciones.
- 📄 Un archivo con:
  - Una **tabla** con una fila por pregunta y sistema:
    - búsquedas (mínimo y máximo de las tres ejecuciones),
    - llamadas al modelo,
    - tokens totales,
    - latencia media,
    - y si la respuesta fue correcta.
  - Para tu empresa, **¿qué preguntas mandarías al naive RAG y cuáles al agente?** Justifícalo con la tabla.

---

## 🔒 Buenas prácticas

- ❌ No incluir el `.env` ni las carpetas de dependencias (`.venv`, `node_modules`) en el `.zip`.
- 🔑 No mostrar la clave en capturas ni en las trazas.
- ♻️ Calcular los embeddings una sola vez y reutilizar `indice.json`.
