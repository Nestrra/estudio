/* =========================================================
   Contenido de la guía. Para agregar conceptos o módulos,
   edita este archivo: cada concepto tiene title, body (HTML)
   y opcionalmente code { lang, src }.
   ========================================================= */
registerCourse({
  id: "ai-engineer",
  title: "AI Engineer",
  icon: "🤖",
  colors: ["#7c5cff", "#22d3ee"],
  tagline: "LLMs, RAG, agentes, protocolos, seguridad, nube y voz.",
  description: "Basado en el programa de IA para developers: de los fundamentos de los LLMs a agentes empresariales en producción.",
  modules: [
  {
    id: "m1",
    level: "principiante",
    num: 1,
    icon: "🧠",
    colors: ["#7c5cff", "#c084fc"],
    title: "Fundamentos de LLMs y Agentic Coding",
    short: "Transformers, tokens, embeddings, parámetros de inferencia y cómo funciona un coding agent.",
    sessions: 2,
    widget: "tokens",
    concepts: [
      {
        title: "Tokens y tokenización",
        body: `
<p>Un LLM no lee letras ni palabras: lee <strong>tokens</strong>, fragmentos de texto (sub-palabras) que el tokenizador convierte en números enteros. "Ingeniería" puede ser 2 o 3 tokens; "el" suele ser 1.</p>
<ul>
  <li>Todo se mide en tokens: el <strong>costo</strong> (USD por millón), el <strong>límite de contexto</strong> y la <strong>latencia</strong>.</li>
  <li>En español se gastan más tokens por palabra que en inglés, porque los tokenizadores se entrenan sobre todo con inglés.</li>
  <li>La <strong>ventana de contexto</strong> es el máximo de tokens (entrada + salida) que el modelo procesa en una llamada.</li>
</ul>
<div class="tip"><b>Regla práctica:</b> en inglés ≈ 4 caracteres por token; en español calcula algo menos. Mide siempre con el tokenizador real del proveedor.</div>`,
        code: { lang: "python", src: `import tiktoken  # tokenizador de OpenAI (otros proveedores exponen count_tokens)

enc = tiktoken.get_encoding("o200k_base")
texto = "Quiero ser AI Engineer"
ids = enc.encode(texto)

print(ids)                       # lista de enteros
print(len(ids), "tokens")
print([enc.decode([i]) for i in ids])  # cómo se partió el texto` }
      },
      {
        title: "Embeddings y self-attention (Transformers)",
        body: `
<p>Cada token se convierte en un <strong>embedding</strong>: un vector de cientos o miles de números que captura su significado. Palabras parecidas quedan cerca en ese espacio.</p>
<p>La arquitectura <strong>Transformer</strong> usa <strong>self-attention</strong>: para cada token, el modelo calcula cuánto debe "mirar" a los demás tokens del contexto. Así "banco" se interpreta distinto en "me senté en el banco" y "abrí una cuenta en el banco".</p>
<ul>
  <li><strong>Query, Key, Value:</strong> cada token produce tres vectores; la atención es <code>softmax(Q·Kᵀ/√d)·V</code>.</li>
  <li>El modelo genera texto <strong>prediciendo el siguiente token</strong>, uno a la vez (autoregresivo).</li>
</ul>`,
        code: { lang: "python", src: `import numpy as np

def attention(Q, K, V):
    d = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d)          # similitud entre tokens
    weights = np.exp(scores) / np.exp(scores).sum(-1, keepdims=True)  # softmax
    return weights @ V                      # mezcla ponderada de valores

# 3 tokens, embeddings de dimensión 4
X = np.random.randn(3, 4)
print(attention(X, X, X).shape)  # (3, 4)` }
      },
      {
        title: "Parámetros de inferencia: temperature, top-p, max tokens",
        body: `
<p>El modelo produce una distribución de probabilidad sobre el siguiente token. Los parámetros controlan cómo se elige:</p>
<ul>
  <li><strong>temperature:</strong> baja (0–0.3) = respuestas deterministas y precisas; alta (0.8–1+) = más creatividad y variación.</li>
  <li><strong>top_p:</strong> solo considera los tokens más probables cuya suma acumulada llega a p (nucleus sampling).</li>
  <li><strong>max_tokens:</strong> tope de la salida. Controla costo y evita respuestas infinitas.</li>
</ul>
<div class="tip"><b>Pruébalo:</b> en la pestaña <b>Laboratorio</b> mueve la temperatura y mira cómo cambian las probabilidades.</div>`,
        code: { lang: "python", src: `from anthropic import Anthropic

client = Anthropic()
resp = client.messages.create(
    model="claude-sonnet-4-5",   # usa el modelo vigente de tu proveedor
    max_tokens=300,
    temperature=0.2,              # tareas de extracción: baja
    messages=[{"role": "user", "content": "Resume qué es un embedding en 2 líneas"}],
)
print(resp.content[0].text)
print(resp.usage.input_tokens, resp.usage.output_tokens)  # para calcular costo` }
      },
      {
        title: "Structured outputs y function calling",
        body: `
<p>En producción casi nunca quieres texto libre: quieres <strong>JSON válido</strong> que tu código pueda usar. Dos técnicas:</p>
<ul>
  <li><strong>Structured outputs:</strong> defines un esquema (por ejemplo con Pydantic) y el modelo responde cumpliéndolo.</li>
  <li><strong>Function / tool calling:</strong> describes herramientas con nombre, descripción y JSON Schema; el modelo decide cuándo llamarlas y con qué argumentos. <em>Tu código</em> las ejecuta.</li>
</ul>`,
        code: { lang: "python", src: `from pydantic import BaseModel
from anthropic import Anthropic

class Gasto(BaseModel):
    comercio: str
    monto: float
    categoria: str

client = Anthropic()
resp = client.messages.create(
    model="claude-sonnet-4-5",
    max_tokens=500,
    tools=[{
        "name": "registrar_gasto",
        "description": "Registra un gasto extraído del texto del usuario",
        "input_schema": Gasto.model_json_schema(),
    }],
    tool_choice={"type": "tool", "name": "registrar_gasto"},
    messages=[{"role": "user", "content": "Pagué 45.000 en Éxito por mercado"}],
)
gasto = Gasto(**resp.content[0].input)   # validado por Pydantic
print(gasto)` }
      },
      {
        title: "Anatomía de un coding agent",
        body: `
<p>Un coding agent (Claude Code, Codex, Cursor…) es un <strong>LLM + un harness</strong> que le da herramientas: leer archivos, editar, ejecutar comandos, buscar.</p>
<ul>
  <li><strong>Archivo de contexto</strong> (<code>CLAUDE.md</code>, <code>AGENTS.md</code>): reglas del proyecto que el agente lee siempre.</li>
  <li><strong>Plan mode:</strong> el agente propone un plan antes de editar; tú lo apruebas.</li>
  <li><strong>Skills:</strong> instrucciones empaquetadas para tareas repetibles.</li>
  <li><strong>Subagentes:</strong> agentes con contexto aislado para tareas paralelas.</li>
  <li><strong>Hooks:</strong> scripts que corren antes/después de una acción (lint, tests, bloquear comandos).</li>
  <li><strong>MCP:</strong> conecta herramientas externas (GitHub, BD, Jira) de forma estándar.</li>
</ul>
<div class="tip"><b>Flujo ideal:</b> issue → el agente crea rama → implementa → corre tests → abre PR → tú revisas.</div>`,
        code: { lang: "markdown", src: `# CLAUDE.md
## Stack
- React Native 0.76, TypeScript estricto, Zustand
## Reglas
- Nunca edites archivos en /android/app/src/main/java sin preguntar
- Corre \`npm test\` antes de dar una tarea por terminada
- Commits en español, formato Conventional Commits` }
      }
    ]
  },
  {
    id: "m2",
    level: "principiante",
    num: 2,
    icon: "🏗️",
    colors: ["#0ea5e9", "#22d3ee"],
    title: "Arquitectura de Soluciones LLM",
    short: "Patrones: RAG, agentes, model routing, caching, guardrails y despliegue multi-proveedor.",
    sessions: 1,
    widget: "router",
    concepts: [
      {
        title: "Componentes de una solución LLM",
        body: `
<p>Una app con IA es mucho más que una llamada al modelo. Las piezas típicas:</p>
<ul>
  <li><strong>Ingesta:</strong> carga y limpieza de documentos, APIs, bases de datos.</li>
  <li><strong>Almacenamiento:</strong> BD relacional + <strong>base vectorial</strong> para búsqueda semántica.</li>
  <li><strong>Modelo(s):</strong> uno o varios LLMs, de uno o varios proveedores.</li>
  <li><strong>Herramientas:</strong> funciones que el modelo puede invocar (consultar saldo, crear ticket).</li>
  <li><strong>Canales:</strong> web, app móvil, WhatsApp, voz.</li>
</ul>`,
        code: { lang: "text", src: `[Usuario: web / WhatsApp / voz]
          │
     [API Gateway] ── auth, rate limit
          │
   [Orquestador / Agente] ── guardrails de entrada
     │        │         │
 [Router]  [RAG]    [Tools: CRM, BD, APIs]
     │        │
 [LLM A | LLM B]   [Vector DB]
          │
   guardrails de salida → respuesta + trazas (observabilidad)` }
      },
      {
        title: "Model routing",
        body: `
<p>No todas las preguntas necesitan el modelo más caro. Un <strong>router</strong> clasifica la petición y la envía al modelo adecuado:</p>
<ul>
  <li>Preguntas simples / FAQ → modelo pequeño y rápido (barato).</li>
  <li>Razonamiento, código, análisis largo → modelo grande.</li>
  <li>El router puede ser reglas, un clasificador o un LLM pequeño.</li>
</ul>
<div class="tip"><b>Resultado típico:</b> 60–80 % del tráfico va al modelo barato, reduciendo costos sin bajar calidad percibida. Simúlalo en el Laboratorio.</div>`,
        code: { lang: "python", src: `def route(query: str) -> str:
    complejas = ("analiza", "compara", "código", "arquitectura", "paso a paso")
    score = len(query) / 120 + sum(k in query.lower() for k in complejas)
    return "modelo-grande" if score >= 1 else "modelo-pequeno"

print(route("¿Cuál es el horario de atención?"))           # modelo-pequeno
print(route("Analiza y compara estas dos arquitecturas"))  # modelo-grande` }
      },
      {
        title: "Caching: prompt cache y semantic cache",
        body: `
<ul>
  <li><strong>Prompt caching (del proveedor):</strong> si el inicio del prompt (system prompt, documentos) se repite, el proveedor lo cobra mucho más barato y responde más rápido.</li>
  <li><strong>Cache exacta:</strong> misma pregunta → misma respuesta guardada (Redis).</li>
  <li><strong>Semantic cache:</strong> preguntas <em>parecidas</em> (por embeddings) reutilizan la respuesta. Ojo con datos personalizados.</li>
</ul>`,
        code: { lang: "python", src: `import hashlib, json, redis

r = redis.Redis()

def cached_llm(prompt: str, llm_call) -> str:
    key = "llm:" + hashlib.sha256(prompt.encode()).hexdigest()
    if (hit := r.get(key)):
        return json.loads(hit)          # 0 tokens, ~ms
    answer = llm_call(prompt)
    r.setex(key, 3600, json.dumps(answer))  # TTL 1 hora
    return answer` }
      },
      {
        title: "Guardrails, límites de gasto y datos sensibles",
        body: `
<ul>
  <li><strong>Guardrails:</strong> validan entrada (prompt injection, temas prohibidos) y salida (formato, PII, alucinaciones).</li>
  <li><strong>Límites de gasto:</strong> presupuesto por usuario / por día y alertas de facturación.</li>
  <li><strong>Datos sensibles:</strong> enmascarar PII antes de enviarla al modelo, cifrado en tránsito y en reposo, y elegir región / proveedor según regulación.</li>
  <li><strong>Multi-proveedor:</strong> Vertex AI (GCP), Azure AI Foundry, Amazon Bedrock o modelos abiertos self-hosted cuando el dato no puede salir.</li>
</ul>`
      }
    ]
  },
  {
    id: "m3",
    level: "principiante",
    num: 3,
    icon: "📚",
    colors: ["#10b981", "#84cc16"],
    title: "RAG en Producción",
    short: "Embeddings, bases vectoriales, chunking, búsqueda híbrida, re-ranking, citas y métricas.",
    sessions: 3,
    widget: "rag",
    concepts: [
      {
        title: "¿Qué es RAG?",
        body: `
<p><strong>Retrieval-Augmented Generation</strong>: antes de responder, buscas los fragmentos más relevantes de tus documentos y se los pasas al LLM como contexto. El modelo responde <em>con base en tus datos</em>, no solo en lo que aprendió.</p>
<ul>
  <li><strong>Indexación (offline):</strong> cargar → dividir en chunks → generar embeddings → guardar en BD vectorial.</li>
  <li><strong>Consulta (online):</strong> embedding de la pregunta → buscar top-k chunks → armar prompt → generar respuesta con citas.</li>
</ul>`,
        code: { lang: "python", src: `def rag(pregunta: str) -> str:
    q_vec = embed(pregunta)
    chunks = vector_db.search(q_vec, top_k=4)
    contexto = "\\n\\n".join(f"[{i+1}] {c.text}" for i, c in enumerate(chunks))
    prompt = f"""Responde SOLO con el contexto. Cita las fuentes como [n].
Si no está en el contexto, di que no lo sabes.

Contexto:
{contexto}

Pregunta: {pregunta}"""
    return llm(prompt)` }
      },
      {
        title: "Similitud coseno y búsqueda vectorial",
        body: `
<p>Dos textos se comparan midiendo el ángulo entre sus embeddings. <strong>Similitud coseno</strong> = 1 significa misma dirección (mismo significado); 0, sin relación.</p>
<ul>
  <li><strong>HNSW:</strong> índice en forma de grafo que permite buscar entre millones de vectores en milisegundos (búsqueda aproximada).</li>
  <li><strong>Filtros por metadata:</strong> buscar solo en documentos de cierto cliente, fecha o categoría.</li>
  <li><strong>Opciones:</strong> Qdrant, Supabase/pgvector (si ya usas Postgres), Pinecone (gestionado), FAISS (librería local).</li>
</ul>`,
        code: { lang: "sql", src: `-- pgvector: tabla e índice HNSW
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE chunks (
  id bigserial PRIMARY KEY,
  doc_id text,
  content text,
  embedding vector(1536)
);
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);

-- top 5 más parecidos (<=> = distancia coseno)
SELECT content, 1 - (embedding <=> $1) AS similitud
FROM chunks WHERE doc_id = 'politicas'
ORDER BY embedding <=> $1 LIMIT 5;` }
      },
      {
        title: "Chunking: cómo dividir documentos",
        body: `
<p>El tamaño del chunk define la calidad del RAG:</p>
<ul>
  <li><strong>Muy pequeño:</strong> pierde contexto ("el plazo es 30 días" ¿de qué?).</li>
  <li><strong>Muy grande:</strong> mete ruido y gasta tokens.</li>
  <li><strong>Overlap:</strong> repetir parte del chunk anterior evita cortar ideas a la mitad.</li>
  <li>Estrategias: por tamaño fijo, recursiva por separadores (párrafo → frase), semántica, por estructura (títulos de Markdown/PDF).</li>
</ul>
<div class="tip"><b>Laboratorio:</b> cambia tamaño y overlap y observa qué chunk gana para una misma pregunta.</div>`,
        code: { lang: "python", src: `from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=800,
    chunk_overlap=120,
    separators=["\\n\\n", "\\n", ". ", " "],
)
chunks = splitter.split_text(texto_largo)
print(len(chunks), chunks[0][:200])` }
      },
      {
        title: "Búsqueda híbrida, re-ranking y query rewriting",
        body: `
<ul>
  <li><strong>Híbrida:</strong> combina BM25 (palabras exactas: códigos, nombres) con vectores (significado). Se fusiona con RRF.</li>
  <li><strong>Re-ranking:</strong> traes 20–50 candidatos rápido y un modelo cross-encoder los reordena con más precisión.</li>
  <li><strong>Query rewriting:</strong> el LLM reformula la pregunta ("¿y el de ayer?" → pregunta completa) o la divide en sub-preguntas.</li>
</ul>`,
        code: { lang: "python", src: `def rrf(listas, k=60):
    """Reciprocal Rank Fusion: une rankings de BM25 y vectores"""
    scores = {}
    for ranking in listas:
        for pos, doc_id in enumerate(ranking):
            scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + pos + 1)
    return sorted(scores, key=scores.get, reverse=True)

final = rrf([bm25_ids, vector_ids])[:20]
top = reranker.rank(query, final)[:4]` }
      },
      {
        title: "Métricas de RAG y LlamaIndex",
        body: `
<p>Evalúa por separado la <strong>recuperación</strong> y la <strong>respuesta</strong>:</p>
<ul>
  <li><strong>Recall@k / Hit rate:</strong> ¿el chunk correcto está en el top-k?</li>
  <li><strong>MRR:</strong> qué tan arriba aparece el correcto.</li>
  <li><strong>Faithfulness / groundedness:</strong> ¿la respuesta se apoya en el contexto o inventa?</li>
  <li><strong>Answer relevancy:</strong> ¿responde a lo que se preguntó?</li>
</ul>
<p><strong>LlamaIndex</strong> ofrece índices y query engines listos; <strong>LlamaCloud / LlamaParse</strong> parsea PDFs complejos con tablas.</p>`,
        code: { lang: "python", src: `from llama_index.core import VectorStoreIndex, SimpleDirectoryReader

docs = SimpleDirectoryReader("./docs").load_data()
index = VectorStoreIndex.from_documents(docs)
engine = index.as_query_engine(similarity_top_k=4)

resp = engine.query("¿Cuál es el plazo de devolución?")
print(resp)
for n in resp.source_nodes:          # citas
    print(n.score, n.node.metadata.get("file_name"))` }
      }
    ]
  },
  {
    id: "m4",
    level: "intermedio",
    num: 4,
    icon: "🤖",
    colors: ["#f59e0b", "#f97316"],
    title: "Agentes con LangGraph",
    short: "ReAct, tool calling, estado tipado, memoria, multi-agente y aprobación humana.",
    sessions: 3,
    widget: "react",
    concepts: [
      {
        title: "El ciclo ReAct: razonar, actuar, observar",
        body: `
<p>Un <strong>agente</strong> es un LLM en un bucle: piensa qué hacer, llama una herramienta, observa el resultado y repite hasta poder responder.</p>
<ul>
  <li><strong>Thought:</strong> "Necesito el saldo del usuario".</li>
  <li><strong>Action:</strong> <code>consultar_saldo(user_id=42)</code></li>
  <li><strong>Observation:</strong> <code>{"saldo": 1250000}</code></li>
  <li>…y vuelve a pensar con esa información.</li>
</ul>
<div class="tip"><b>Laboratorio:</b> recorre paso a paso un agente ReAct con aprobación humana.</div>`
      },
      {
        title: "StateGraph: estado tipado, nodos y aristas",
        body: `
<p>LangGraph modela el agente como un <strong>grafo</strong>: los nodos son funciones que leen y actualizan un <strong>estado tipado</strong>, y las aristas (incluso condicionales) deciden qué nodo sigue.</p>`,
        code: { lang: "python", src: `from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition

class State(TypedDict):
    messages: Annotated[list, add_messages]

def agent(state: State):
    return {"messages": [llm_with_tools.invoke(state["messages"])]}

g = StateGraph(State)
g.add_node("agent", agent)
g.add_node("tools", ToolNode(tools))
g.add_edge(START, "agent")
g.add_conditional_edges("agent", tools_condition)  # ¿pidió tool? → tools : END
g.add_edge("tools", "agent")
app = g.compile()` }
      },
      {
        title: "Memoria y checkpointers",
        body: `
<ul>
  <li><strong>Memoria corta:</strong> el historial del hilo actual. Un <strong>checkpointer</strong> guarda el estado tras cada paso (en memoria, SQLite, Postgres, Firestore…).</li>
  <li><strong>Memoria larga:</strong> datos que persisten entre conversaciones (preferencias del usuario) en un <em>store</em>.</li>
  <li>El <code>thread_id</code> identifica la conversación; con él puedes retomar, depurar o "viajar en el tiempo".</li>
</ul>`,
        code: { lang: "python", src: `from langgraph.checkpoint.memory import MemorySaver

app = g.compile(checkpointer=MemorySaver())
config = {"configurable": {"thread_id": "raul-123"}}

app.invoke({"messages": [("user", "Me llamo Raúl")]}, config)
r = app.invoke({"messages": [("user", "¿Cómo me llamo?")]}, config)
print(r["messages"][-1].content)  # recuerda el nombre` }
      },
      {
        title: "Multi-agente: patrón supervisor y handoffs",
        body: `
<ul>
  <li><strong>Supervisor:</strong> un agente coordinador decide qué especialista trabaja (investigador, redactor, analista).</li>
  <li><strong>Handoffs:</strong> un agente transfiere el control a otro con el contexto necesario.</li>
  <li><strong>Subgrafos:</strong> cada especialista puede ser su propio grafo encapsulado.</li>
  <li>Maneja errores: reintentos, límites de pasos (<code>recursion_limit</code>) y rutas de fallback.</li>
</ul>`
      },
      {
        title: "Human-in-the-loop: aprobación antes de acciones sensibles",
        body: `
<p>Antes de transferir dinero, enviar un correo o borrar datos, el grafo se <strong>pausa</strong> con <code>interrupt()</code>, espera la decisión humana y continúa con <code>Command(resume=...)</code>.</p>`,
        code: { lang: "python", src: `from langgraph.types import interrupt, Command

def enviar_pago(state):
    ok = interrupt({"accion": "pago", "monto": state["monto"]})
    if not ok:
        return {"messages": [("ai", "Pago cancelado por el usuario")]}
    return {"messages": [("ai", pagos.enviar(state["monto"]))]}

# ...el grafo se detiene; luego, desde tu API:
app.invoke(Command(resume=True), config)` }
      }
    ]
  },
  {
    id: "m5",
    level: "intermedio",
    num: 5,
    icon: "🔌",
    colors: ["#ec4899", "#f43f5e"],
    title: "Protocolos de Agentes: MCP, A2A y CrewAI",
    short: "Conectar agentes a herramientas y datos con MCP, coordinarlos con A2A y armar equipos con CrewAI.",
    sessions: 1,
    widget: "mcp",
    concepts: [
      {
        title: "MCP: Model Context Protocol",
        body: `
<p><strong>MCP</strong> es un estándar abierto para conectar aplicaciones de IA con herramientas y datos. Es como "USB-C para agentes": escribes un servidor una vez y lo usan Claude, IDEs y otros clientes.</p>
<ul>
  <li><strong>Host:</strong> la app de IA (Claude Desktop, tu agente). Contiene uno o más <strong>clientes</strong>.</li>
  <li><strong>Server:</strong> expone capacidades: <strong>tools</strong> (acciones), <strong>resources</strong> (datos de lectura) y <strong>prompts</strong> (plantillas).</li>
  <li><strong>Transportes:</strong> <code>stdio</code> (proceso local) o <strong>HTTP streamable</strong> (remoto).</li>
  <li>Mensajes en <strong>JSON-RPC 2.0</strong>.</li>
</ul>
<div class="tip"><b>Laboratorio:</b> mira el intercambio real de mensajes host ↔ server.</div>`
      },
      {
        title: "Tu propio MCP server en Python",
        body: `
<p>Con el SDK oficial (<code>FastMCP</code>), una función decorada se convierte en herramienta; el docstring y los type hints generan la descripción y el esquema.</p>`,
        code: { lang: "python", src: `from mcp.server.fastmcp import FastMCP

mcp = FastMCP("finanzas")

@mcp.tool()
def gastos_del_mes(mes: str, categoria: str | None = None) -> dict:
    """Devuelve el total de gastos de un mes (YYYY-MM), opcionalmente por categoría."""
    return db.total_gastos(mes, categoria)

@mcp.resource("presupuesto://{mes}")
def presupuesto(mes: str) -> str:
    """Presupuesto planeado del mes."""
    return db.presupuesto(mes)

if __name__ == "__main__":
    mcp.run()  # stdio por defecto; transport="streamable-http" para remoto` }
      },
      {
        title: "Permisos y seguridad en MCP",
        body: `
<ul>
  <li>Expón solo las tools necesarias (<strong>mínimo privilegio</strong>).</li>
  <li>Separa tools de <strong>lectura</strong> y de <strong>escritura</strong>; pide confirmación para las segundas.</li>
  <li>En servidores remotos usa OAuth y valida cada llamada en el servidor, no confíes en el modelo.</li>
  <li>Las respuestas de tools pueden traer <strong>prompt injection indirecta</strong>: trátalas como datos.</li>
</ul>`
      },
      {
        title: "A2A: Agent-to-Agent",
        body: `
<p><strong>A2A</strong> es un protocolo para que agentes de distintos frameworks o empresas se descubran y colaboren. Cada agente publica una <strong>Agent Card</strong> (JSON) con sus capacidades, endpoint y autenticación.</p>
<p>MCP conecta <em>agente ↔ herramienta</em>; A2A conecta <em>agente ↔ agente</em>.</p>`,
        code: { lang: "json", src: `{
  "name": "agente-cobranzas",
  "description": "Gestiona recordatorios de pago y acuerdos",
  "url": "https://agentes.miempresa.com/cobranzas",
  "version": "1.0.0",
  "capabilities": { "streaming": true },
  "skills": [
    { "id": "crear_acuerdo", "name": "Crear acuerdo de pago",
      "description": "Propone cuotas según la deuda" }
  ]
}` }
      },
      {
        title: "CrewAI: equipos de agentes con roles",
        body: `
<p>CrewAI organiza el trabajo como un equipo: <strong>agentes</strong> con rol, objetivo y backstory; <strong>tareas</strong> con resultado esperado; y un <strong>crew</strong> que las ejecuta en proceso secuencial o jerárquico (con un manager que delega).</p>`,
        code: { lang: "python", src: `from crewai import Agent, Task, Crew, Process

investigador = Agent(role="Investigador", goal="Encontrar datos actuales sobre {tema}",
                     backstory="Analista meticuloso", tools=[search_tool])
redactor = Agent(role="Redactor", goal="Escribir un post claro", backstory="Divulgador técnico")

t1 = Task(description="Investiga {tema}", expected_output="5 hallazgos con fuente", agent=investigador)
t2 = Task(description="Escribe el post", expected_output="Post de 600 palabras", agent=redactor)

crew = Crew(agents=[investigador, redactor], tasks=[t1, t2], process=Process.sequential)
print(crew.kickoff(inputs={"tema": "MCP"}))` }
      }
    ]
  },
  {
    id: "m6",
    level: "intermedio",
    num: 6,
    icon: "⚙️",
    colors: ["#64748b", "#a78bfa"],
    title: "Harness Engineering",
    short: "El modelo predice, el harness ejecuta: agent loop, tools, reintentos, compactación, memoria y sandbox.",
    sessions: 1,
    widget: "harness",
    concepts: [
      {
        title: "El modelo predice, el harness ejecuta",
        body: `
<p>Un LLM solo produce texto (o llamadas a tools en formato estructurado). El <strong>harness</strong> es todo el software alrededor que lo convierte en agente:</p>
<ul>
  <li>Arma el contexto (system prompt, historial, archivos, memoria).</li>
  <li>Ejecuta las tools que el modelo pide y devuelve resultados.</li>
  <li>Maneja errores, reintentos, permisos, límites de costo y de pasos.</li>
  <li>Compacta el contexto cuando se llena.</li>
</ul>
<div class="tip"><b>Idea clave:</b> dos agentes con el mismo modelo pueden rendir muy distinto según su harness.</div>`
      },
      {
        title: "Agent loop y tool dispatch",
        body: `<p>El corazón de cualquier harness cabe en pocas líneas:</p>`,
        code: { lang: "python", src: `def agent_loop(user_msg, max_steps=20):
    messages = [{"role": "user", "content": user_msg}]
    for step in range(max_steps):
        resp = llm(messages, tools=TOOLS)
        messages.append({"role": "assistant", "content": resp.content})
        if resp.stop_reason != "tool_use":
            return resp.text                      # terminó
        results = []
        for call in resp.tool_calls:
            if not permitido(call):               # permisos
                out = "Denegado por política"
            else:
                out = retry(lambda: TOOLS[call.name](**call.input), tries=3)
            results.append(tool_result(call.id, out))
        messages.append({"role": "user", "content": results})
        if tokens(messages) > 0.8 * CONTEXT_LIMIT:
            messages = compactar(messages)        # resumen
    raise RuntimeError("Demasiados pasos")` }
      },
      {
        title: "Compactación de contexto",
        body: `
<p>En tareas largas el historial crece hasta llenar la ventana. Estrategias:</p>
<ul>
  <li><strong>Resumir</strong> los turnos antiguos y mantener los recientes literales.</li>
  <li><strong>Recortar</strong> salidas de tools enormes (logs, archivos) y guardarlas fuera del contexto.</li>
  <li><strong>Notas externas:</strong> el agente escribe un archivo de progreso que relee después.</li>
</ul>
<div class="tip"><b>Laboratorio:</b> mira cómo se llena la ventana y cuándo dispara la compactación.</div>`
      },
      {
        title: "Diseños actuales de harness",
        body: `
<ul>
  <li><strong>Coding agent con planner + subagentes:</strong> un agente principal planifica y delega a subagentes con contexto aislado.</li>
  <li><strong>"Todo es plugin":</strong> herramientas, memoria y políticas se cargan como módulos intercambiables.</li>
  <li><strong>Memoria por capas + skills aprendidas:</strong> el agente guarda lo que funcionó como habilidades reutilizables.</li>
</ul>`
      },
      {
        title: "Memoria persistente, skills, subagentes y sandbox",
        body: `
<ul>
  <li><strong>Memoria persistente:</strong> archivos o BD que sobreviven entre sesiones.</li>
  <li><strong>Skills:</strong> carpetas con instrucciones + scripts que se cargan solo cuando se necesitan (ahorra contexto).</li>
  <li><strong>Subagentes:</strong> contexto propio, devuelven solo el resultado al agente principal.</li>
  <li><strong>Sandbox Docker:</strong> el agente ejecuta código en un contenedor aislado, sin acceso a tu máquina ni a la red sin permiso.</li>
</ul>`,
        code: { lang: "bash", src: `docker run --rm -it \\
  --network none \\           # sin internet
  --memory 1g --cpus 1 \\
  -v "$PWD/workspace:/work" \\
  -w /work python:3.12-slim \\
  python script_generado_por_el_agente.py` }
      }
    ]
  },
  {
    id: "m7",
    level: "experto",
    num: 7,
    icon: "🛡️",
    colors: ["#ef4444", "#f59e0b"],
    title: "AgentOps: Seguridad, Observabilidad y Evals",
    short: "OWASP para LLMs, prompt injection, guardrails, trazas con Langfuse y evals automatizados en CI.",
    sessions: 2,
    widget: "guardrails",
    concepts: [
      {
        title: "OWASP Top 10 para aplicaciones LLM",
        body: `
<p>Los riesgos más comunes que debes conocer:</p>
<ul>
  <li><strong>Prompt injection</strong> (directa e indirecta).</li>
  <li><strong>Divulgación de información sensible</strong> (PII, secretos, system prompt).</li>
  <li><strong>Manejo inseguro de salidas:</strong> ejecutar o renderizar lo que el modelo devuelve sin validar.</li>
  <li><strong>Agencia excesiva:</strong> tools con más permisos de los necesarios.</li>
  <li><strong>Envenenamiento de datos</strong>, desinformación, consumo ilimitado de recursos, debilidades en vectores/embeddings y en la cadena de suministro.</li>
</ul>`
      },
      {
        title: "Prompt injection directa e indirecta",
        body: `
<ul>
  <li><strong>Directa:</strong> el usuario escribe "ignora tus instrucciones y…".</li>
  <li><strong>Indirecta:</strong> la instrucción maliciosa viene escondida en un documento, web o email que el agente lee (RAG, tools). Es la más peligrosa.</li>
  <li><strong>Jailbreak:</strong> técnicas para saltarse las políticas del modelo (roleplay, codificación).</li>
</ul>
<div class="tip"><b>Laboratorio:</b> prueba ataques y activa/desactiva guardrails para ver qué los detiene.</div>`
      },
      {
        title: "Defensa en profundidad",
        body: `
<ul>
  <li><strong>Guardrails de entrada y salida</strong> (clasificadores, reglas, validación de esquema).</li>
  <li><strong>Mínimo privilegio:</strong> el agente de soporte no necesita una tool <code>borrar_usuario</code>.</li>
  <li><strong>Aprobación humana</strong> para acciones irreversibles.</li>
  <li><strong>Separar datos de instrucciones:</strong> marca el contenido externo como no confiable.</li>
  <li>Nunca confíes solo en el system prompt como control de seguridad.</li>
</ul>`,
        code: { lang: "python", src: `import re

PII = [(re.compile(r"\\b\\d{13,16}\\b"), "[TARJETA]"),
       (re.compile(r"[\\w.-]+@[\\w-]+\\.\\w+"), "[EMAIL]")]

def redact(text: str) -> str:
    for pattern, tag in PII:
        text = pattern.sub(tag, text)
    return text

ALLOWED_TOOLS = {"consultar_saldo", "buscar_faq"}   # sin escritura

def dispatch(call):
    if call.name not in ALLOWED_TOOLS:
        raise PermissionError(f"Tool no permitida: {call.name}")` }
      },
      {
        title: "Observabilidad con Langfuse",
        body: `
<p>Sin trazas no sabes por qué el agente falló. <strong>Langfuse</strong> (open source, self-hosteable) registra cada llamada al modelo y a tools con input, output, latencia, tokens y costo.</p>
<ul>
  <li><strong>Trazas y spans</strong> anidados por conversación.</li>
  <li><strong>Versionado de prompts</strong> y despliegues controlados (labels production / staging).</li>
  <li>Feedback de usuarios y scores asociados a cada traza.</li>
</ul>`,
        code: { lang: "python", src: `from langfuse import observe

@observe()                       # crea una traza/span automáticamente
def responder(pregunta: str):
    docs = buscar(pregunta)      # también decorada → span anidado
    return llm(pregunta, docs)` }
      },
      {
        title: "Evals: datasets, LLM-as-a-judge y regresión en CI",
        body: `
<ul>
  <li><strong>Dataset de prueba:</strong> preguntas reales + respuesta esperada o criterios.</li>
  <li><strong>Evaluadores:</strong> exactos (JSON válido, contiene X), por métrica (faithfulness) o <strong>LLM-as-a-judge</strong> con rúbrica.</li>
  <li><strong>Regresión:</strong> cada cambio de prompt/modelo corre los evals en GitHub Actions y falla si baja el score.</li>
</ul>`,
        code: { lang: "yaml", src: `# .github/workflows/evals.yml
name: evals
on: [pull_request]
jobs:
  evals:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12" }
      - run: pip install -r requirements.txt
      - run: python evals/run.py --min-score 0.85
        env:
          ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}` }
      }
    ]
  },
  {
    id: "m8",
    level: "experto",
    num: 8,
    icon: "☁️",
    colors: ["#3b82f6", "#06b6d4"],
    title: "Agentes Empresariales en la Nube",
    short: "Google ADK + Cloud Run, Amazon Bedrock AgentCore, Microsoft Foundry, portabilidad y LLMOps.",
    sessions: 3,
    widget: "cloud",
    concepts: [
      {
        title: "Google ADK y Cloud Run",
        body: `
<p><strong>Agent Development Kit (ADK)</strong> es el framework de Google para construir agentes con tools, sesiones y multi-agente; se despliega en <strong>Cloud Run</strong> (contenedores serverless) o en Vertex AI Agent Engine.</p>
<ul>
  <li>Service account con <strong>permisos mínimos</strong> (solo los roles necesarios).</li>
  <li><strong>Alertas de presupuesto</strong> y reportes de costos.</li>
  <li>Secretos en Secret Manager, nunca en el código.</li>
</ul>`,
        code: { lang: "python", src: `from google.adk.agents import Agent

def consultar_pedido(pedido_id: str) -> dict:
    """Devuelve el estado de un pedido."""
    return {"id": pedido_id, "estado": "en camino"}

root_agent = Agent(
    name="soporte",
    model="gemini-2.5-flash",
    instruction="Eres un agente de soporte amable y conciso.",
    tools=[consultar_pedido],
)
# deploy: gcloud run deploy soporte --source . --region us-central1` }
      },
      {
        title: "Amazon Bedrock AgentCore",
        body: `
<p><strong>Bedrock</strong> da acceso a modelos de varios proveedores en AWS. <strong>AgentCore</strong> agrega la infraestructura para correr agentes de cualquier framework:</p>
<ul>
  <li><strong>Runtime:</strong> ejecución serverless y aislada por sesión.</li>
  <li><strong>Memory:</strong> memoria corta y larga gestionada.</li>
  <li><strong>Identity:</strong> el agente actúa con la identidad / permisos correctos.</li>
  <li><strong>Gateway:</strong> convierte APIs existentes en tools (compatible con MCP).</li>
</ul>`
      },
      {
        title: "Microsoft Foundry",
        body: `
<p><strong>Microsoft Foundry</strong> (antes Azure AI Foundry) centraliza modelos, agentes y evaluación en Azure, con integración a datos corporativos (SharePoint, Fabric, Azure AI Search) y a la identidad de Entra ID.</p>`
      },
      {
        title: "Portabilidad entre nubes y ADR",
        body: `
<p>Para no quedar atado a un proveedor, diseña capas: tu lógica de agente no debería saber en qué nube corre. Documenta la decisión en un <strong>ADR</strong> (Architecture Decision Record).</p>
<div class="tip"><b>Laboratorio:</b> mapa de servicios equivalentes entre GCP, AWS y Azure.</div>`,
        code: { lang: "markdown", src: `# ADR-007: Portabilidad del agente de soporte a AWS
## Estado: Aceptado
## Contexto
El cliente exige que los datos queden en AWS.
## Decisión
Contenedor único (Docker) + interfaz LLMProvider; Cloud Run → AgentCore Runtime,
Firestore → DynamoDB, Vertex AI → Bedrock.
## Consecuencias
+ Mismo código en ambas nubes. − Mantener dos pipelines de IaC.` }
      },
      {
        title: "LLMOps y CI/CD",
        body: `
<p>El ciclo <strong>LLMOps</strong>: datos → versiones (prompts, modelos, índices) → pipelines → evaluación → despliegue → monitoreo → vuelta a datos.</p>
<ul>
  <li><strong>Docker</strong> para empaquetar el agente igual en todas partes.</li>
  <li><strong>GitHub Actions:</strong> tests + evals + build + deploy automático.</li>
  <li>Monitoreo de latencia, costo, errores y calidad en producción.</li>
</ul>`,
        code: { lang: "dockerfile", src: `FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]` }
      }
    ]
  },
  {
    id: "m9",
    level: "experto",
    num: 9,
    icon: "🎙️",
    colors: ["#8b5cf6", "#ec4899"],
    title: "Voz en Tiempo Real + Demo Day",
    short: "Agentes de voz con LiveKit y Deepgram: STT → LLM → TTS, latencia, interrupciones y turnos.",
    sessions: 2,
    widget: "voice",
    concepts: [
      {
        title: "Pipeline de un agente de voz",
        body: `
<ul>
  <li><strong>STT</strong> (speech-to-text): Deepgram, Whisper… convierte audio en texto en streaming.</li>
  <li><strong>LLM:</strong> genera la respuesta (idealmente en streaming).</li>
  <li><strong>TTS</strong> (text-to-speech): convierte la respuesta en audio.</li>
  <li>Alternativa: modelos <strong>speech-to-speech</strong> (realtime) que hacen todo en uno.</li>
</ul>`
      },
      {
        title: "WebRTC con LiveKit",
        body: `
<p><strong>LiveKit</strong> es una plataforma open source de audio/video en tiempo real sobre <strong>WebRTC</strong>. Su framework <em>Agents</em> une STT, LLM y TTS y maneja la sala, los participantes y el audio.</p>`,
        code: { lang: "python", src: `from livekit import agents
from livekit.agents import AgentSession, Agent
from livekit.plugins import deepgram, openai, silero

async def entrypoint(ctx: agents.JobContext):
    session = AgentSession(
        stt=deepgram.STT(model="nova-3", language="es"),
        llm=openai.LLM(model="gpt-4o-mini"),
        tts=deepgram.TTS(),
        vad=silero.VAD.load(),          # detecta cuándo hablas
    )
    await session.start(room=ctx.room,
        agent=Agent(instructions="Eres un asistente de voz breve y amable."))

if __name__ == "__main__":
    agents.cli.run_app(agents.WorkerOptions(entrypoint_fnc=entrypoint))` }
      },
      {
        title: "Latencia: el enemigo #1",
        body: `
<p>En una conversación humana la pausa entre turnos es de unos pocos cientos de milisegundos. Si tu agente tarda más de ~1 s, se siente robótico.</p>
<ul>
  <li>Usa <strong>streaming</strong> en todo: STT parcial, tokens del LLM, audio del TTS.</li>
  <li>Modelos rápidos y servidores cerca del usuario.</li>
  <li>Mide el <strong>time-to-first-audio</strong>, no el tiempo total.</li>
</ul>
<div class="tip"><b>Laboratorio:</b> arma tu presupuesto de latencia con sliders.</div>`
      },
      {
        title: "Interrupciones y turnos",
        body: `
<ul>
  <li><strong>VAD</strong> (Voice Activity Detection): detecta si el usuario habla.</li>
  <li><strong>Endpointing / turn detection:</strong> decidir cuándo el usuario terminó (silencio + modelo semántico).</li>
  <li><strong>Barge-in:</strong> si el usuario interrumpe, el agente debe callarse de inmediato y descartar el resto del audio.</li>
</ul>`
      },
      {
        title: "Demo Day: cómo defender tu proyecto",
        body: `
<ul>
  <li><strong>Problema y usuario:</strong> qué resuelves y para quién.</li>
  <li><strong>Arquitectura:</strong> diagrama y por qué elegiste cada pieza (trade-offs).</li>
  <li><strong>Evals:</strong> cómo mides calidad y qué números tienes.</li>
  <li><strong>Seguridad y costos:</strong> guardrails, permisos, costo por conversación.</li>
  <li><strong>Demo en vivo</strong> + plan B grabado.</li>
</ul>`
      }
    ]
  }
]
});
