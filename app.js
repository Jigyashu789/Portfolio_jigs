document.documentElement.classList.add("js");
const $ = (s, el = document) => el.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ======================================================================
   Data
   ====================================================================== */
const COLORS = { retrieval: "var(--cobalt)", training: "var(--amber)", product: "var(--teal)", classic: "var(--rose)" };

const PROJECTS = [
  {
    id: "rag", title: "Chat with multiple PDFs", kind: "Retrieval-augmented generation", group: "retrieval",
    x: 175, y: 120, sum: "Ask questions across several PDFs; answers are grounded in retrieved passages.",
    problem: "Language models answer from what they memorised during training, so they can't answer questions about your own documents, and they make things up when they try.",
    approach: [
      "Parse each PDF with PyPDF2 and split the text into chunks with LangChain's CharacterTextSplitter, small enough to retrieve precisely.",
      "Embed every chunk with a SentenceTransformer model and index the vectors in FAISS for fast similarity search.",
      "At question time, embed the query, pull the top-k most similar chunks and pass them to Flan-T5 as context.",
      "Wrap it in a Streamlit app so anyone can upload files and chat without touching code.",
    ],
    result: "Answers cite the content of the uploaded PDFs instead of the model's memory, and new documents are searchable as soon as they're indexed, with no retraining.",
    arch: [["PDFs", "PyPDF2"], ["Chunks", "TextSplitter"], ["Embeddings", "SentenceTransformer"], ["Vector index", "FAISS"], ["Answer", "Flan-T5"]],
    stack: "Python, LangChain, FAISS, SentenceTransformers, Hugging Face Transformers, Streamlit",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Chat-with-Pdf"]],
    related: ["saas", "quote"],
  },
  {
    id: "quote", title: "QuoteAI", kind: "Parameter-efficient fine-tuning", group: "training",
    x: 395, y: 105, sum: "Fine-tuned Gemma-2B on a single free GPU with LoRA and 4-bit quantization.",
    problem: "Fully fine-tuning even a 2-billion-parameter model needs far more GPU memory than a free Colab T4 has.",
    approach: [
      "Load Gemma-2B in 4-bit precision with BitsAndBytes, cutting the memory needed for the frozen weights to a fraction.",
      "Attach small LoRA adapters with PEFT, so only a tiny share of parameters is trained.",
      "Tokenise an English quotes dataset with Hugging Face Datasets for causal language modelling.",
      "Train with TRL's supervised fine-tuning loop in FP16 mixed precision.",
    ],
    result: "A quote-generating model trained end to end on one T4 GPU, showing the full workflow for adapting an open model on a tight budget.",
    arch: [["Gemma-2B", "base model"], ["4-bit", "BitsAndBytes"], ["LoRA", "PEFT adapters"], ["SFT", "TRL, FP16"], ["Generate", "quotes"]],
    stack: "Python, Hugging Face Transformers, PEFT, TRL, BitsAndBytes, Datasets",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Quote-Q-and-A"]],
    related: ["rag"],
  },
  {
    id: "saas", title: "AI SaaS platform", kind: "Agents in a product", group: "product",
    x: 255, y: 250, sum: "Five generative tools and a financial agent behind sign-in and role-based access.",
    problem: "A model in a notebook isn't a product. Users need sign-in, permissions and one place to reach several AI tools.",
    approach: [
      "Built a Next.js web app that bundles five generative tools, including a financial agent for automated insights.",
      "Used Google's Flan-T5-Large for text generation, query answering and data retrieval.",
      "Added Clerk authentication with role-based access control, so each user only reaches the tools they're allowed to.",
    ],
    result: "A working multi-tool AI app with secure sign-in, built as a team capstone project.",
    arch: [["User", "browser"], ["Next.js app", "UI + API"], ["Clerk", "auth, RBAC"], ["AI tools", "5 + agent"], ["Flan-T5", "generation"]],
    stack: "Next.js, TypeScript, Flan-T5-Large, Clerk",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Capstone-project-Ai-Saas"]],
    related: ["rag", "dark"],
  },
  {
    id: "dark", title: "Dark-pattern detector", kind: "Hackathon winner", group: "product",
    x: 105, y: 330, sum: "Chrome extension that flags manipulative design on shopping sites.",
    problem: "Shopping sites use tricks like fake countdown timers and pre-ticked add-ons to push people into purchases they didn't intend.",
    approach: [
      "Led a team building a Chrome extension that scans e-commerce pages and highlights dark patterns as you browse.",
      "Designed it around consumer transparency: show the trick in place, so users can decide for themselves.",
    ],
    result: "Won the state-level round of the DBPH Hackathon at MNIT Bhopal and reached the national round at IIT BHU.",
    arch: [["Web page", "shopping site"], ["Extension", "content script"], ["Detector", "pattern rules"], ["Highlight", "in-page"]],
    stack: "JavaScript, Chrome Extensions API",
    links: [["View hackathon repo", "https://github.com/Jigyashu789/Team-All-n-beyond-DBPH-hackathon-submission"]],
    related: ["saas"],
  },
  {
    id: "forecast", title: "Ad-view forecasting", kind: "Internship, Internship Studio", group: "classic",
    x: 470, y: 290, sum: "Predicting video-ad views; feature engineering lifted accuracy by 25%.",
    problem: "Predict how many views a video ad will get.",
    approach: [
      "Built the pipeline in Python with scikit-learn and Keras, following the internship's structured curriculum.",
      "Engineered features and tuned models, comparing a Random Forest with an artificial neural network.",
    ],
    result: "Prediction accuracy improved by 25%. Mean squared error: 3421.57 with Random Forest and 3104.28 with the neural network.",
    arch: [["Ad data", "features"], ["Features", "engineering"], ["Models", "RF vs ANN"], ["Forecast", "views"]],
    stack: "Python, scikit-learn, Keras, pandas",
    links: [],
    related: ["brain", "fraud"],
  },
  {
    id: "brain", title: "Brain tumour detection", kind: "Computer vision", group: "classic",
    x: 535, y: 185, sum: "Machine-learning notebook for detecting brain tumours.",
    problem: "Detect brain tumours with machine learning.",
    approach: ["A Jupyter notebook exploring a machine-learning approach to brain-tumour detection."],
    result: "Code and notebook are on GitHub.",
    arch: null, stack: "Python, Jupyter",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Brain-Tumor-Detection"]],
    related: ["forecast"],
  },
  {
    id: "fraud", title: "Fraud detection", kind: "Classification", group: "classic",
    x: 545, y: 365, sum: "Machine-learning notebook for detecting fraud.",
    problem: "Detect fraud with a classification model.",
    approach: ["A Jupyter notebook building a classifier to detect fraud."],
    result: "Code and notebook are on GitHub.",
    arch: null, stack: "Python, Jupyter",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Fraud-Detection"]],
    related: ["forecast"],
  },
];

/* ======================================================================
   Theme, toast, copy
   ====================================================================== */
const themeBtn = $("#theme");
function syncThemeLabel() {
  const dark = document.documentElement.dataset.theme === "dark";
  themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  $('meta[name="theme-color"]').content = dark ? "#0F1830" : "#EEF1F6";
}
function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  const apply = () => { document.documentElement.dataset.theme = next; syncThemeLabel(); };
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply); else apply();
  try { localStorage.setItem("theme", next); } catch (e) {}
}
themeBtn.addEventListener("click", toggleTheme);
syncThemeLabel();

const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText("jigyashusaxena@gmail.com"); toast("Email copied"); }
  catch (e) { toast("Couldn't copy. The address is jigyashusaxena@gmail.com"); }
}
$("#copy-mail").addEventListener("click", copyEmail);

/* ======================================================================
   Hero: token stream + attention arcs
   ====================================================================== */
// Rough BPE-style split: leading space stays on the word, long words split.
function tokenize(text) {
  const words = text.match(/ ?[A-Za-z]+|[0-9]+| ?[^\sA-Za-z0-9]|\s+/g) || [];
  const out = [];
  words.forEach((p, w) => {
    const word = p.trimStart();
    if (word.length > 7 && /^[A-Za-z]+$/.test(word)) {
      const lead = p.slice(0, p.length - word.length);
      let rest = word, first = true;
      while (rest) {
        const n = rest.length > 7 ? (rest.length % 2 ? 4 : 5) : rest.length;
        out.push({ t: (first ? lead : "") + rest.slice(0, n), w, word });
        rest = rest.slice(n); first = false;
      }
    } else out.push({ t: p, w, word });
  });
  return out;
}

// Hand-written "heads": words that should attend to each other.
const HEADS = [
  ["jigyashu", "saxena", "he", "engineer"],
  ["llm", "retrieval", "lora", "fine", "tuned", "models", "agents", "genai", "ml", "ai"],
  ["graduated", "computer", "science", "vit", "2025"],
  ["looking", "remote", "role", "european", "team"],
  ["builds", "applications", "pipelines", "agents", "models"],
];
const stream = $("#stream");
const attnSvg = $("#attn");
const answer = $("#stream-fallback").textContent.trim().replace(/\s+/g, " ");
const tokens = tokenize(answer);
let timer = null;

function render(upTo, caret) {
  stream.textContent = "";
  for (let i = 0; i < upTo; i++) {
    const s = document.createElement("span");
    s.className = "tok";
    s.textContent = tokens[i].t;
    s.dataset.i = i;
    stream.appendChild(s);
  }
  if (caret) { const c = document.createElement("span"); c.className = "caret"; stream.appendChild(c); }
  $("#tok-count").textContent = `${upTo} tokens`;
}

function play() {
  clearTimeout(timer);
  clearAttention();
  stream.classList.remove("settled");
  $(".hero").classList.remove("settled-ready");
  if (reduceMotion) { render(tokens.length, false); settle(); return; }
  let i = 0;
  const step = () => {
    render(++i, i < tokens.length);
    if (i < tokens.length) timer = setTimeout(step, 34 + Math.random() * 52);
    else timer = setTimeout(settle, 1600);
  };
  timer = setTimeout(step, 450);
}
function settle() { stream.classList.add("settled"); $(".hero").classList.add("settled-ready"); }

function weights(qi) {
  const q = tokens[qi].word.toLowerCase();
  return tokens.map((k, ki) => {
    if (ki === qi || !/[a-z0-9]/i.test(k.word)) return 0;
    const kw = k.word.toLowerCase();
    let s = 0;
    for (const h of HEADS) if (h.includes(q) && h.includes(kw)) s = Math.max(s, 1);
    if (k.w === tokens[qi].w) s = Math.max(s, 0.9);           // same word, other sub-word
    if (ki < qi) s = Math.max(s, 0.18 * Math.exp(-(qi - ki) / 4)); // recency
    return s;
  });
}
function clearAttention() {
  attnSvg.innerHTML = "";
  stream.classList.remove("focusing");
  stream.querySelectorAll(".q,.k").forEach((e) => e.classList.remove("q", "k"));
}
function showAttention(el) {
  clearAttention();
  const qi = +el.dataset.i;
  const w = weights(qi);
  const box = stream.getBoundingClientRect();
  attnSvg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  const center = (e) => { const r = e.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + 4]; };
  const [qx, qy] = center(el);
  stream.classList.add("focusing");
  el.classList.add("q");
  const spans = stream.querySelectorAll(".tok");
  w.forEach((v, ki) => {
    if (v < 0.08 || !spans[ki]) return;
    if (v > 0.3) spans[ki].classList.add("k");
    const [kx, ky] = center(spans[ki]);
    const lift = Math.min(90, 24 + Math.abs(kx - qx) * 0.18 + Math.abs(ky - qy) * 0.2);
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", `M${qx},${qy} C${qx},${qy - lift} ${kx},${ky - lift} ${kx},${ky}`);
    p.setAttribute("stroke-width", (0.75 + v * 2.6).toFixed(2));
    p.setAttribute("stroke-opacity", (0.18 + v * 0.62).toFixed(2));
    attnSvg.appendChild(p);
  });
}
stream.addEventListener("pointerover", (e) => {
  if (!stream.classList.contains("settled")) return;
  const t = e.target.closest(".tok");
  if (t && /[a-z0-9]/i.test(t.textContent)) showAttention(t);
});
stream.addEventListener("pointerleave", clearAttention);
stream.setAttribute("aria-label", answer);
$("#replay").addEventListener("click", play);
play();

/* ======================================================================
   Work: embedding map + list
   ====================================================================== */
const svgNS = "http://www.w3.org/2000/svg";
const map = $("#map");
const mapFig = $(".map");
function el(name, attrs, parent) {
  const n = document.createElementNS(svgNS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
function drawMap() {
  const g = el("g", { class: "grid" }, map);
  for (let x = 50; x < 600; x += 50) el("line", { x1: x, y1: 0, x2: x, y2: 420 }, g);
  for (let y = 50; y < 420; y += 50) el("line", { x1: 0, y1: y, x2: 600, y2: y }, g);
  el("text", { x: 12, y: 410, class: "axis" }, map).textContent = "dim 1";
  el("text", { x: 12, y: 20, class: "axis" }, map).textContent = "dim 2";

  // Faint background "corpus" points, seeded so they never move.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 90; i++) el("circle", { cx: 20 + rnd() * 560, cy: 20 + rnd() * 380, r: 1.6, class: "noise" }, map);

  // Soft cluster hulls.
  const hulls = { retrieval: [175, 120, 70], training: [395, 105, 62], product: [185, 290, 115], classic: [515, 280, 105] };
  for (const k in hulls) {
    const [cx, cy, r] = hulls[k];
    el("ellipse", { cx, cy, rx: r, ry: r * 0.72, class: "cluster", fill: COLORS[k], stroke: COLORS[k] }, map);
  }

  const lines = el("g", {}, map);
  PROJECTS.forEach((p) => p.related.forEach((r) => {
    const q = PROJECTS.find((x) => x.id === r);
    if (q && p.id < q.id) el("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: "link-line", "data-a": p.id, "data-b": q.id }, lines);
  }));

  PROJECTS.forEach((p) => {
    const g = el("g", { class: "pt", tabindex: "0", role: "button", "aria-label": `${p.title}: open case study`, "data-id": p.id }, map);
    el("circle", { cx: p.x, cy: p.y, r: 15, class: "halo", stroke: COLORS[p.group] }, g);
    el("circle", { cx: p.x, cy: p.y, r: 7, class: "core", fill: COLORS[p.group] }, g);
    const left = p.x > 450;
    el("text", { x: left ? p.x - 14 : p.x + 14, y: p.y + 4.5, "text-anchor": left ? "end" : "start" }, g).textContent = p.title;
    g.addEventListener("click", () => openCase(p.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCase(p.id); } });
    g.addEventListener("pointerenter", () => highlight(p.id));
    g.addEventListener("focus", () => highlight(p.id));
    g.addEventListener("pointerleave", () => highlight(null));
    g.addEventListener("blur", () => highlight(null));
  });
}
function highlight(id) {
  map.querySelectorAll(".pt").forEach((n) => n.classList.toggle("active", n.dataset.id === id));
  map.querySelectorAll(".link-line").forEach((l) => l.classList.toggle("on", !!id && (l.dataset.a === id || l.dataset.b === id)));
  document.querySelectorAll("#project-list button").forEach((b) => b.classList.toggle("active", b.dataset.id === id));
}
function drawList() {
  const list = $("#project-list");
  PROJECTS.forEach((p) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button"; b.dataset.id = p.id; b.style.setProperty("--c", COLORS[p.group]);
    b.innerHTML = `<span class="p-title"></span><span class="p-sum"></span>`;
    b.querySelector(".p-title").textContent = p.title;
    b.querySelector(".p-sum").textContent = p.sum;
    b.addEventListener("click", () => openCase(p.id));
    b.addEventListener("pointerenter", () => highlight(p.id));
    b.addEventListener("pointerleave", () => highlight(null));
    b.addEventListener("focus", () => highlight(p.id));
    b.addEventListener("blur", () => highlight(null));
    li.appendChild(b); list.appendChild(li);
  });
}
drawMap();
drawList();

/* ======================================================================
   Case study dialog
   ====================================================================== */
const dlg = $("#case");
function archSvg(nodes, color) {
  const w = 138, h = 54, gap = 30, pad = 6;
  const width = pad * 2 + nodes.length * w + (nodes.length - 1) * gap;
  let s = `<svg viewBox="0 0 ${width} ${h + pad * 2}" role="img" aria-label="Architecture: ${nodes.map((n) => n[0]).join(", then ")}" style="--c:${color}">`;
  nodes.forEach((n, i) => {
    const x = pad + i * (w + gap), y = pad;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="${i === nodes.length - 1 ? "hl" : ""}"/>`;
    s += `<text x="${x + w / 2}" y="${y + 23}" text-anchor="middle">${n[0]}</text>`;
    s += `<text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" class="sub">${n[1]}</text>`;
    if (i < nodes.length - 1) {
      const ax = x + w + 4, bx = x + w + gap - 6, ay = y + h / 2;
      s += `<path class="edge" d="M${ax},${ay} L${bx},${ay}"/><path class="head" d="M${bx + 2},${ay} l-6,-4 v8 z"/>`;
    }
  });
  return s + "</svg>";
}
function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
let lastFocus = null;
function openCase(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  lastFocus = document.activeElement;
  $("#case-kind").textContent = p.kind;
  $("#case-title").textContent = p.title;
  let html = `<h3>The problem</h3><p>${esc(p.problem)}</p>`;
  html += `<h3>What I built</h3><ul>${p.approach.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`;
  if (p.arch) html += `<h3>Architecture</h3><div class="arch">${archSvg(p.arch, COLORS[p.group])}</div>`;
  html += `<h3>Result</h3><p>${esc(p.result)}</p>`;
  html += `<h3>Stack</h3><p class="stack">${esc(p.stack)}</p>`;
  if (p.links.length) html += `<div class="case-links">${p.links.map(([t, u]) => `<a class="btn primary" href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>`;
  $("#case-body").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
  history.replaceState(null, "", `#project-${id}`);
}
function closeCase() { dlg.close(); }
dlg.addEventListener("close", () => {
  history.replaceState(null, "", "#work");
  if (lastFocus) lastFocus.focus();
});
$("#case-close").addEventListener("click", closeCase);
dlg.addEventListener("click", (e) => { if (e.target === dlg) closeCase(); });
if (location.hash.startsWith("#project-")) openCase(location.hash.slice(9));

/* ======================================================================
   Command palette
   ====================================================================== */
const palette = $("#palette");
const pInput = $("#palette-input");
const pList = $("#palette-list");
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
$("#kbd-hint").textContent = isMac ? "⌘ K" : "Ctrl K";
const COMMANDS = [
  { label: "Work", hint: "Section", run: () => go("#work") },
  { label: "Model card", hint: "Section", run: () => go("#model-card") },
  { label: "How I got here", hint: "Section", run: () => go("#path") },
  { label: "Writing", hint: "Section", run: () => go("#writing") },
  { label: "Ask the AI assistant", hint: "Section", run: () => { go("#ask"); setTimeout(() => $("#q").focus({ preventScroll: true }), 400); } },
  { label: "Contact", hint: "Section", run: () => go("#contact") },
  ...PROJECTS.map((p) => ({ label: p.title, hint: "Case study", run: () => openCase(p.id) })),
  { label: "Download resume", hint: "Opens Google Drive", run: () => window.open("https://drive.google.com/file/d/1XKHQeWyywIQPB4CAOBnjzyPau3JKIYk9/view", "_blank", "noopener") },
  { label: "Copy email address", hint: "Action", run: copyEmail },
  { label: "Switch theme", hint: "Action", run: toggleTheme },
  { label: "GitHub", hint: "Opens github.com", run: () => window.open("https://github.com/Jigyashu789", "_blank", "noopener") },
  { label: "LinkedIn", hint: "Opens linkedin.com", run: () => window.open("https://www.linkedin.com/in/jigyashusaxena", "_blank", "noopener") },
];
let filtered = COMMANDS, sel = 0;
function go(hash) { $(hash).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
function renderPalette() {
  const q = pInput.value.trim().toLowerCase();
  filtered = COMMANDS.filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(0, filtered.length - 1));
  pList.innerHTML = "";
  if (!filtered.length) { pList.innerHTML = `<li class="empty">No matches. Try "project" or "contact".</li>`; return; }
  filtered.forEach((c, i) => {
    const li = document.createElement("li");
    li.role = "option"; li.id = `cmd-${i}`; li.setAttribute("aria-selected", i === sel);
    li.innerHTML = `<span></span><small></small>`;
    li.firstChild.textContent = c.label; li.lastChild.textContent = c.hint;
    li.addEventListener("click", () => runCmd(i));
    li.addEventListener("pointermove", () => { if (sel !== i) { sel = i; renderPalette(); } });
    pList.appendChild(li);
  });
  pInput.setAttribute("aria-activedescendant", `cmd-${sel}`);
}
function openPalette() { if (dlg.open) dlg.close(); pInput.value = ""; sel = 0; renderPalette(); palette.showModal(); pInput.focus(); }
function runCmd(i) { const c = filtered[i]; palette.close(); if (c) c.run(); }
pInput.addEventListener("input", () => { sel = 0; renderPalette(); });
pInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); renderPalette(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); renderPalette(); }
  else if (e.key === "Enter") { e.preventDefault(); runCmd(sel); }
});
palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });
$("#open-palette").addEventListener("click", openPalette);
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.open ? palette.close() : openPalette(); }
});

/* ======================================================================
   Active nav link
   ====================================================================== */
const navLinks = [...document.querySelectorAll(".top nav a")];
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === `#${en.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));

/* ======================================================================
   Ask: in-browser assistant (open-source models, no API key)
   ====================================================================== */
const log = $("#log"), form = $("#ask-form"), input = $("#q"), sendBtn = form.querySelector("button");
const useLLM = $("#use-llm"), note = $("#engine-note"), bar = $("#llm-progress");
let assistant = null;
const getAssistant = () => (assistant ||= import("/assistant.js"));

if (!navigator.gpu) {
  useLLM.disabled = true;
  note.textContent = "Your browser doesn't support WebGPU, so answers come straight from retrieval. Recent Chrome or Edge on a laptop can run the in-browser LLM.";
}
// Start loading the small embedding model when the visitor gets near the section.
new IntersectionObserver((es, obs) => {
  if (es.some((e) => e.isIntersecting)) { obs.disconnect(); getAssistant().then((m) => m.warmUp()).catch(() => {}); }
}, { rootMargin: "300px" }).observe($("#ask"));

function addMessage(role, text) {
  const li = document.createElement("li");
  li.className = `msg ${role}`;
  li.innerHTML = `<span class="role"></span><p></p>`;
  li.firstChild.textContent = role === "user" ? "you" : "assistant";
  li.children[1].textContent = text;
  log.appendChild(li);
  log.scrollTop = log.scrollHeight;
  return li;
}
function showSources(li, sources, method, generated) {
  if (!sources.length) return;
  const d = document.createElement("div");
  d.className = "sources";
  const how = generated ? "Qwen2.5-0.5B, from" : method === "embeddings" ? "Retrieved by MiniLM" : "Keyword match";
  d.innerHTML = `<span></span>` + sources.map(() => "<span></span>").join("");
  d.children[0].textContent = how;
  sources.forEach((s, i) => { d.children[i + 1].textContent = method === "embeddings" ? `${s.topic} ${s.score.toFixed(2)}` : s.topic; });
  li.appendChild(d);
}
async function ask(question) {
  question = question.trim();
  if (!question || sendBtn.disabled) return;
  addMessage("user", question);
  input.value = "";
  sendBtn.disabled = true;
  const li = addMessage("assistant", "Searching…");
  li.classList.add("status");
  const out = li.children[1];
  try {
    const m = await getAssistant();
    const res = await m.answer(question, {
      useLLM: useLLM.checked,
      onStatus: (t) => { out.textContent = t; },
      onProgress: (t, p) => {
        bar.hidden = false;
        bar.firstElementChild.style.width = `${Math.round(p * 100)}%`;
        out.textContent = `Loading Qwen2.5-0.5B: ${Math.round(p * 100)}%`;
        if (p >= 1) setTimeout(() => (bar.hidden = true), 600);
      },
      onToken: (t) => { li.classList.remove("status"); out.textContent = t; log.scrollTop = log.scrollHeight; },
    });
    li.classList.remove("status");
    out.textContent = res.text;
    showSources(li, res.sources, res.method, res.generated);
  } catch (err) {
    console.error(err);
    li.classList.remove("status");
    li.classList.add("error");
    out.textContent = useLLM.checked
      ? "The in-browser LLM couldn't start on this device. Turn it off to get answers from retrieval, or email jigyashusaxena@gmail.com."
      : "The assistant couldn't answer just now. Try again, or email jigyashusaxena@gmail.com.";
    bar.hidden = true;
  } finally {
    sendBtn.disabled = false;
    input.focus({ preventScroll: true });
    log.scrollTop = log.scrollHeight;
  }
}
form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
$("#suggest").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); });
