"use strict";

/* =====================================================================
   Reference data (Ministry of Corporate Affairs, India)
   A CIN is 21 characters: L 17110 MH 1973 PLC 019786
     1       listing status   L = listed, U = unlisted
     2-6     industry/activity code (5 digits)
     7-8     state / ROC code  (2 letters)
     9-12    year of incorporation (4 digits)
     13-15   company ownership/type code (3 letters)
     16-21   registration number (6 digits)
   A CIN has no checksum — it is validated structurally.
   ===================================================================== */

// Position 7-8 — state / ROC codes used inside a CIN.
const STATE_CODES = {
  AN: "Andaman & Nicobar Islands", AP: "Andhra Pradesh", AR: "Arunachal Pradesh",
  AS: "Assam", BR: "Bihar", CH: "Chandigarh", CT: "Chhattisgarh", DD: "Daman & Diu",
  DL: "Delhi", DN: "Dadra & Nagar Haveli", GA: "Goa", GJ: "Gujarat", HP: "Himachal Pradesh",
  HR: "Haryana", JH: "Jharkhand", JK: "Jammu & Kashmir", KA: "Karnataka", KL: "Kerala",
  LD: "Lakshadweep", MH: "Maharashtra", ML: "Meghalaya", MN: "Manipur", MP: "Madhya Pradesh",
  MZ: "Mizoram", NL: "Nagaland", OR: "Odisha", PB: "Punjab", PY: "Puducherry",
  RJ: "Rajasthan", SK: "Sikkim", TN: "Tamil Nadu", TG: "Telangana", TR: "Tripura",
  UP: "Uttar Pradesh", UR: "Uttarakhand", WB: "West Bengal", LA: "Ladakh",
  // Variants seen in real CINs alongside the canonical codes above, accepted
  // so genuine numbers aren't wrongly rejected.
  OD: "Odisha", TS: "Telangana", UT: "Uttarakhand",
};

// Position 13-15 — company ownership / type codes.
const TYPE_CODES = {
  PLC: "Public limited company",
  PTC: "Private limited company",
  OPC: "One-person company (private)",
  GOI: "Company owned by the Union (central) government",
  SGC: "Company owned by a state government",
  NPL: "Not-for-profit (Section 8) company",
  FLC: "Subsidiary of a foreign company, as a public company",
  FTC: "Subsidiary of a foreign company, as a private company",
  GAP: "Public company limited by guarantee",
  GAT: "Private company limited by guarantee",
  ULL: "Public company with unlimited liability",
  ULT: "Private company with unlimited liability",
};

// Sample data for the "Try an example" button — a deliberate mix of
// listed, unlisted, LLP, and clearly wrong inputs so the states all show.
const SAMPLE = [
  "L17110MH1973PLC019786",   // Reliance Industries — listed, Maharashtra, 1973, public
  "L85110KA1981PLC013115",   // Infosys — listed, Karnataka, 1981, public
  "U72900KA2015PTC082988",   // unlisted private company, Karnataka (format demo)
  "U85110DL2009OPC193891",   // one-person company, Delhi (format demo)
  "AAB-1234",                // valid LLPIN
  "L17110MH1973PLC01978",    // too short — only 20 characters
  "X17110MH1973PLC019786",   // bad first letter — must be L or U
  "U72900XX2015PTC082988",   // unknown state code XX
].join("\n");

const MAX_LINES = 500; // keep very long pastes snappy and the page usable

/* ===================== Parsing ===================== */

function cleanCin(raw) {
  return raw.replace(/[\s.\-]/g, "").toUpperCase();
}

// Diagnose a string meant to be a CIN. Returns {valid, data} or {valid:false, reason}.
function parseCin(cin) {
  if (cin.length !== 21) {
    const diff = cin.length < 21 ? "short" : "long";
    return fail(`A CIN is <b>21 characters</b>. This one is <b>${cin.length}</b> — ${Math.abs(cin.length - 21)} too ${diff}.`);
  }

  const seg = {
    list:  cin.slice(0, 1),
    ind:   cin.slice(1, 6),
    state: cin.slice(6, 8),
    year:  cin.slice(8, 12),
    type:  cin.slice(12, 15),
    reg:   cin.slice(15, 21),
  };

  if (seg.list !== "L" && seg.list !== "U")
    return fail(`The first letter must be <b>L</b> (listed) or <b>U</b> (unlisted). This starts with <span class="mono">${esc(seg.list)}</span>.`);
  if (!/^\d{5}$/.test(seg.ind))
    return fail(`Characters 2–6 should be the <b>5-digit industry code</b>. Got <span class="mono">${esc(seg.ind)}</span>.`);
  if (!/^[A-Z]{2}$/.test(seg.state))
    return fail(`Characters 7–8 should be a <b>2-letter state code</b>. Got <span class="mono">${esc(seg.state)}</span>.`);
  if (!STATE_CODES[seg.state])
    return fail(`<span class="mono">${esc(seg.state)}</span> is not a recognised <b>state code</b>.`);
  if (!/^\d{4}$/.test(seg.year))
    return fail(`Characters 9–12 should be the <b>4-digit year</b>. Got <span class="mono">${esc(seg.year)}</span>.`);
  const year = Number(seg.year);
  const nextYear = new Date().getFullYear() + 1;
  if (year < 1850 || year > nextYear)
    return fail(`The year <b>${year}</b> doesn't look right — expected something between 1850 and ${nextYear}.`);
  if (!/^[A-Z]{3}$/.test(seg.type))
    return fail(`Characters 13–15 should be a <b>3-letter company-type code</b>. Got <span class="mono">${esc(seg.type)}</span>.`);
  if (!TYPE_CODES[seg.type])
    return fail(`<span class="mono">${esc(seg.type)}</span> is not a recognised <b>company-type code</b>.`);
  if (!/^\d{6}$/.test(seg.reg))
    return fail(`The last 6 characters should be the <b>registration number</b>. Got <span class="mono">${esc(seg.reg)}</span>.`);

  return {
    valid: true,
    kind: "CIN",
    seg,
    data: {
      "Company or LLP": "Company",
      "Listed": seg.list === "L" ? "Listed on a stock exchange" : "Unlisted",
      "State": STATE_CODES[seg.state],
      "Year of incorporation": seg.year,
      "Company type": TYPE_CODES[seg.type],
      "Industry code": seg.ind + " · activity code",
    },
  };
}

// An LLPIN like AAB-1234. LLPINs don't encode state, year or listing.
function parseLlpin(raw) {
  const s = raw.replace(/\s/g, "").toUpperCase();
  const m = s.match(/^([A-Z]{3})-?(\d{4})$/);
  if (!m) {
    if (/^[A-Z]{3}-?\d+$/.test(s))
      return fail(`An LLPIN ends in <b>4 digits</b> (like <span class="mono">AAB-1234</span>). This has a different number of digits.`);
    return fail(`This isn't a valid <b>LLPIN</b>. The format is three letters, a dash, then four digits — <span class="mono">AAB-1234</span>.`);
  }
  return {
    valid: true,
    kind: "LLPIN",
    display: m[1] + "-" + m[2],
    data: {
      "Company or LLP": "LLP (limited liability partnership)",
      "Listed": "Not applicable — an LLP cannot be listed",
      "State": "Not encoded in an LLPIN",
      "Year of incorporation": "Not encoded in an LLPIN",
      "Company type": "Limited liability partnership",
    },
  };
}

function fail(reason) { return { valid: false, reason }; }

// Route each line to the right parser based on its shape.
function classify(rawLine) {
  const trimmed = rawLine.trim();
  const compact = trimmed.replace(/\s+/g, "").toUpperCase();

  // Looks like an LLPIN (short, letters then digits, maybe a dash)?
  if (/^[A-Z]{2,4}-?\d{1,5}$/.test(compact) && compact.replace(/-/g, "").length <= 9) {
    return { input: trimmed, result: parseLlpin(compact) };
  }
  // Otherwise treat it as a CIN attempt.
  return { input: trimmed, result: parseCin(cleanCin(trimmed)) };
}

/* ===================== Rendering ===================== */

const $ = (sel) => document.querySelector(sel);
const input = $("#input");
const results = $("#results");
const lineCount = $("#line-count");
const clearBtn = $("#clear");

function esc(str) {
  return String(str).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const SEG_META = [
  ["list", "seg-list"], ["ind", "seg-ind"], ["state", "seg-state"],
  ["year", "seg-year"], ["type", "seg-type"], ["reg", "seg-reg"],
];

function cinDisplay(seg) {
  return SEG_META
    .map(([k, cls]) => `<span class="seg ${cls}">${esc(seg[k])}</span>`)
    .join("");
}

function fieldRow(label, value) {
  const muted = /not (applicable|encoded)/i.test(value);
  return `<div class="field"><div class="label">${esc(label)}</div>` +
    `<div class="value${muted ? " muted" : ""}">${esc(value)}</div></div>`;
}

function renderCard({ input, result }) {
  if (result.valid) {
    const head = result.kind === "CIN"
      ? `<div class="cin-display">${cinDisplay(result.seg)}</div>`
      : `<div class="cin-display cin-raw">${esc(result.display)}</div>`;
    const fields = Object.entries(result.data).map(([k, v]) => fieldRow(k, v)).join("");
    return `<article class="card valid">
      <div class="card-top">
        <span class="badge badge-ok">✓ Valid</span>
        <span class="kind-tag">${result.kind}</span>
      </div>
      ${head}
      <div class="fields">${fields}</div>
    </article>`;
  }
  return `<article class="card invalid">
    <div class="card-top">
      <span class="badge badge-bad">✕ Not valid</span>
    </div>
    <div class="cin-display cin-raw">${esc(input)}</div>
    <div class="reason">${result.reason}</div>
  </article>`;
}

function emptyState() {
  results.innerHTML = `<div class="state">
    <h3>Nothing to check yet</h3>
    <p>Paste one or more numbers above, or tap <strong>Try an example</strong>.</p>
  </div>`;
}

function run() {
  const lines = input.value.split("\n").map((l) => l.trim()).filter((l) => l !== "");
  clearBtn.hidden = input.value.trim() === "";

  if (lines.length === 0) { emptyState(); return; }

  let notice = "";
  let toCheck = lines;
  if (lines.length > MAX_LINES) {
    toCheck = lines.slice(0, MAX_LINES);
    notice = `<div class="notice">That's a long list — showing the first ${MAX_LINES} of ${lines.length} lines so the page stays responsive.</div>`;
  }

  const parsed = toCheck.map(classify);
  const okCount = parsed.filter((p) => p.result.valid).length;
  const badCount = parsed.length - okCount;

  const summary = `<div class="summary">
    <span class="chip chip-total"><b>${parsed.length}</b>&nbsp;checked</span>
    <span class="chip chip-ok"><b>${okCount}</b>&nbsp;valid</span>
    <span class="chip chip-bad"><b>${badCount}</b>&nbsp;not valid</span>
  </div>`;

  results.innerHTML = notice + summary + parsed.map(renderCard).join("");
}

function updateCount() {
  const n = input.value.split("\n").map((l) => l.trim()).filter(Boolean).length;
  lineCount.textContent = n === 0 ? "" : `${n} line${n === 1 ? "" : "s"}`;
  clearBtn.hidden = input.value.trim() === "";
}

/* ===================== Legend (how it reads a CIN) ===================== */

function buildLegend() {
  const parts = [
    ["seg-list", "L", "Listed or unlisted"],
    ["seg-ind", "17110", "Industry code"],
    ["seg-state", "MH", "State"],
    ["seg-year", "1973", "Year"],
    ["seg-type", "PLC", "Company type"],
    ["seg-reg", "019786", "Registration no."],
  ];
  $("#legend").innerHTML = parts.map(([cls, code, desc]) =>
    `<div class="lg" style="border-top-color: var(--${cls.replace('seg-', 'seg-')})">
      <div class="code ${cls}">${code}</div>
      <div class="desc">${desc}</div>
    </div>`).join("");
}

/* ===================== Wire-up ===================== */

$("#check").addEventListener("click", run);
$("#sample").addEventListener("click", () => { input.value = SAMPLE; updateCount(); run(); input.focus(); });
clearBtn.addEventListener("click", () => { input.value = ""; updateCount(); emptyState(); input.focus(); });
input.addEventListener("input", updateCount);
input.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(); }
});

emptyState();
updateCount();
buildLegend();
