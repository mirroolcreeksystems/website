const q = (s, r=document) => r.querySelector(s);
const qa = (s, r=document) => [...r.querySelectorAll(s)];

const BASE = "/website/mirrool/";

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"
  }[c]));
}

// Navigation
const navToggle = q(".nav-toggle");
const nav = q("#site-nav");
navToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
qa("#site-nav a").forEach(a => a.addEventListener("click", () => {
  nav?.classList.remove("open");
  navToggle?.setAttribute("aria-expanded", "false");
}));

// Theme
const themeToggle = q("#themeToggle");
const savedTheme = localStorage.getItem("mcs-theme");
if (savedTheme === "dark") document.documentElement.dataset.theme = "dark";
function updateTheme() {
  if (!themeToggle) return;
  const dark = document.documentElement.dataset.theme === "dark";
  themeToggle.textContent = dark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-pressed", String(dark));
}
updateTheme();
themeToggle?.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme === "dark";
  document.documentElement.dataset.theme = dark ? "light" : "dark";
  localStorage.setItem("mcs-theme", dark ? "light" : "dark");
  updateTheme();
});

// Reveal
const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: 0.1 })
  : null;
qa(".reveal").forEach(el => revealObserver ? revealObserver.observe(el) : el.classList.add("visible"));

// Home console
const runDemo = q("#runDemo");
const heroConsole = q("#heroConsole");
runDemo?.addEventListener("click", () => {
  const lines = [
    ["console-info", "$ evaluate --case demo-001"],
    ["console-ok", "[ok] authority: confirmed"],
    ["console-ok", "[ok] evidence: admissible"],
    ["console-ok", "[ok] action: reversible"],
    ["console-info", "result: ACT | trace: deterministic"]
  ];
  runDemo.disabled = true;
  let i = 0;
  const timer = setInterval(() => {
    const div = document.createElement("div");
    div.className = lines[i][0];
    div.textContent = lines[i][1];
    heroConsole.appendChild(div);
    heroConsole.scrollTop = heroConsole.scrollHeight;
    i += 1;
    if (i === lines.length) {
      clearInterval(timer);
      runDemo.disabled = false;
      runDemo.textContent = "Run again";
    }
  }, 220);
});

// Architecture path
const pathData = {
  observe: ["Observe", "Admit observations with source, time, confidence and provenance before they can affect canonical state."],
  govern: ["Govern", "Apply identity, authority, jurisdiction, admissibility and policy constraints before state transition."],
  simulate: ["Simulate", "Evaluate reachable continuations in an isolated computational branch without silently rewriting canonical state."],
  act: ["Act", "Cross the control boundary only through an authorised, attributable and reversible path where required."]
};
qa(".path-node").forEach(node => node.addEventListener("click", () => {
  qa(".path-node").forEach(n => n.classList.remove("selected"));
  node.classList.add("selected");
  const [title, body] = pathData[node.dataset.node];
  const box = q("#pathDetail");
  if (box) box.innerHTML = `<strong>${title}</strong><p>${body}</p>`;
}));

// Catalogue filtering
const filters = qa(".filter");
const systemCards = qa("[data-category]");
filters.forEach(button => button.addEventListener("click", () => {
  filters.forEach(b => b.classList.remove("active"));
  button.classList.add("active");
  const f = button.dataset.filter;
  systemCards.forEach(card => {
    const cats = (card.dataset.category || "").split(" ");
    card.hidden = f !== "all" && !cats.includes(f);
  });
}));

// Engine tabs
const tabs = qa(".engine-tab");
const panels = qa(".engine-panel");
tabs.forEach(tab => tab.addEventListener("click", () => {
  tabs.forEach(t => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
  panels.forEach(p => p.hidden = true);
  tab.classList.add("active");
  tab.setAttribute("aria-selected", "true");
  const panel = q(`#${tab.dataset.engine}`);
  if (panel) panel.hidden = false;
}));

["dalEvidence", "dalReversibility", "temporalConfidence", "reachCost", "reachBenefit"].forEach(id => {
  const el = q(`#${id}`), out = q(`#${id}Out`);
  el?.addEventListener("input", () => { if (out) out.textContent = el.value; });
});

// DAL engine
q("#dalForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const authority = q("#dalAuthority").value;
  const evidence = Number(q("#dalEvidence").value);
  const reversibility = Number(q("#dalReversibility").value);
  const unknowns = q("#dalUnknowns").value === "yes";
  const score = Math.round(evidence * .6 + reversibility * .4);

  let decision = "HOLD", cls = "hold", reason = "Action remains outside the admissible set.";
  if (authority === "absent") {
    reason = "Authority is absent. Intervention is prohibited.";
  } else if (authority === "uncertain") {
    decision = "LEARN"; cls = "learn"; reason = "Authority is uncertain. Resolve authority before intervention.";
  } else if (unknowns && evidence < 85) {
    decision = "LEARN"; cls = "learn"; reason = "Material unknowns remain. Acquire information before intervention.";
  } else if (score >= 72 && reversibility >= 45) {
    decision = "ACT"; cls = "act"; reason = "Declared constraints admit a reversible action path.";
  } else if (evidence < 55) {
    decision = "LEARN"; cls = "learn"; reason = "Evidence quality is below threshold.";
  }
  const box = q("#dalOutput");
  const state = box.querySelector(".engine-state");
  state.textContent = decision;
  state.className = `engine-state ${cls}`;
  box.querySelector(".reason").textContent = reason;
  q("#dalTrace").innerHTML = `
    <dt>Authority</dt><dd>${authority}</dd>
    <dt>Evidence</dt><dd>${evidence}/100</dd>
    <dt>Reversibility</dt><dd>${reversibility}/100</dd>
    <dt>Unknowns</dt><dd>${unknowns ? "material" : "not material"}</dd>
    <dt>Conductivity</dt><dd>${score}/100</dd>`;
});

// Temporal engine with local persistence
const temporalKey = "mcs-temporal-records-v3";
let temporalRecords = [];
try { temporalRecords = JSON.parse(localStorage.getItem(temporalKey) || "[]"); } catch (_) { temporalRecords = []; }

function renderTemporal() {
  const list = q("#temporalLog"), status = q("#temporalStatus");
  if (!list || !status) return;
  list.innerHTML = "";
  temporalRecords.forEach((r, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${i + 1}. ${escapeHtml(r.label)}</strong><br>
      <code>event=${r.eventTime} knowledge=${r.knowledgeTime} confidence=${r.confidence}%</code>`;
    list.appendChild(li);
  });
  status.textContent = temporalRecords.length
    ? `${temporalRecords.length} observation(s) admitted.`
    : "No observations admitted yet.";
  localStorage.setItem(temporalKey, JSON.stringify(temporalRecords));
}
renderTemporal();

q("#temporalForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const label = q("#temporalLabel").value.trim() || "Observation";
  const eventTime = Number(q("#eventTime").value);
  const knowledgeTime = Number(q("#knowledgeTime").value);
  const confidence = Number(q("#temporalConfidence").value);
  if (knowledgeTime < eventTime) {
    q("#temporalStatus").textContent = "Rejected: knowledge time cannot precede event time in this demonstration model.";
    return;
  }
  temporalRecords.push({ label, eventTime, knowledgeTime, confidence });
  temporalRecords.sort((a,b) => a.knowledgeTime - b.knowledgeTime || a.eventTime - b.eventTime || a.label.localeCompare(b.label));
  renderTemporal();
});
q("#clearTemporal")?.addEventListener("click", () => { temporalRecords = []; renderTemporal(); });

// Provenance ledger with local persistence + export
const ledgerKey = "mcs-ledger-v3";
let ledger = [];
try { ledger = JSON.parse(localStorage.getItem(ledgerKey) || "[]"); } catch (_) { ledger = []; }

function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i=0; i<text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

function renderLedger() {
  const list = q("#ledgerList"), summary = q("#ledgerSummary");
  if (!list || !summary) return;
  list.innerHTML = "";
  ledger.forEach((r, i) => {
    const div = document.createElement("div");
    div.className = "record";
    div.innerHTML = `<strong>#${i+1} ${escapeHtml(r.actor)}: ${escapeHtml(r.action)}</strong>
      <span>Authority: ${escapeHtml(r.authority)}</span>
      <code>prev=${r.prev} checksum=${r.checksum}</code>`;
    list.appendChild(div);
  });
  const head = ledger.length ? ledger[ledger.length - 1].checksum : "00000000";
  summary.textContent = `${ledger.length} record(s). Chain head: ${head}.`;
  localStorage.setItem(ledgerKey, JSON.stringify(ledger));
}
renderLedger();

q("#ledgerForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const actor = q("#ledgerActor").value.trim() || "unknown";
  const action = q("#ledgerAction").value.trim() || "unspecified action";
  const authority = q("#ledgerAuthority").value.trim() || "UNDECLARED";
  const prev = ledger.length ? ledger[ledger.length - 1].checksum : "00000000";
  const ordinal = ledger.length + 1;
  const checksum = fnv1a(`${ordinal}|${actor}|${action}|${authority}|${prev}`);
  ledger.push({ actor, action, authority, prev, checksum });
  renderLedger();
});
q("#clearLedger")?.addEventListener("click", () => { ledger = []; renderLedger(); });

q("#exportLedger")?.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({version:3, ledger}, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "mirrool-provenance-ledger.json"; a.click();
  URL.revokeObjectURL(url);
});

// Reachability engine
q("#reachForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const authority = q("#reachAuthority").value === "yes";
  const hardBlock = q("#reachBlock").value === "yes";
  const cost = Number(q("#reachCost").value);
  const benefit = Number(q("#reachBenefit").value);
  let state = "UNREACHABLE", cls = "hold", reason = "A hard constraint blocks the continuation.";
  if (authority && !hardBlock) {
    const margin = benefit - cost;
    if (margin >= 15) {
      state = "REACHABLE"; cls = "act"; reason = "Continuation remains admissible with positive margin.";
    } else {
      state = "HOLD"; cls = "learn"; reason = "Continuation is admissible but margin is insufficient.";
    }
  } else if (!authority) {
    reason = "Authority is absent, so the continuation is not admissible.";
  }
  const box = q("#reachOutput");
  const st = box.querySelector(".engine-state");
  st.textContent = state;
  st.className = `engine-state ${cls}`;
  box.querySelector(".reason").textContent = reason;
  q("#reachTrace").innerHTML = `
    <dt>Authority</dt><dd>${authority ? "confirmed" : "absent"}</dd>
    <dt>Hard block</dt><dd>${hardBlock ? "present" : "none"}</dd>
    <dt>Cost</dt><dd>${cost}</dd>
    <dt>Benefit</dt><dd>${benefit}</dd>
    <dt>Margin</dt><dd>${benefit - cost}</dd>`;
});
