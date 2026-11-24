// DFA format: { states:["q0","q1"], sigma:["a","b"], start:"q0",
//               accept:["q1"], delta:{ q0:{a:"q1", b:"q0"}, ... } }

function cloneDFA(d) { return JSON.parse(JSON.stringify(d)); }

// Missing transitions ke liye dead state add karta hai
function complete(d, log = []) {
  const r = cloneDFA(d);
  let needDead = false;
  for (const s of r.states) {
    for (const c of r.sigma) {
      if (!(r.delta[s] && r.delta[s][c])) {
        needDead = true;
        log.push(`${s} pe '${c}' ki transition missing, dead state se jodi`);
        r.delta[s] = r.delta[s] || {};
        r.delta[s][c] = "dead";
      }
    }
  }
  if (needDead) {
    r.states.push("dead");
    r.delta["dead"] = {};
    for (const c of r.sigma) r.delta["dead"][c] = "dead";
  }
  return r;
}

// Accepting aur non-accepting states flip
function complement(d, log = []) {
  const r = complete(d, log);
  r.accept = r.states.filter(s => !r.accept.includes(s));
  log.push(`Accepting states flip karke ban gaye: {${r.accept.join(", ")}}`);
  return r;
}

// Product construction. op = "union" ya "intersection"
function product(A0, B0, op, log = []) {
  const A = complete(A0, log), B = complete(B0, log);
  const sigma = A.sigma;
  const name = (p, q) => `(${p},${q})`;

  const R = { states: [], sigma, start: name(A.start, B.start), accept: [], delta: {} };
  const queue = [[A.start, B.start]];
  const seen = new Set([R.start]);
  log.push(`Start pair = ${R.start}`);

  while (queue.length) {                       // BFS
    const [p, q] = queue.shift();
    const cur = name(p, q);
    R.states.push(cur);
    R.delta[cur] = {};

    const a = A.accept.includes(p), b = B.accept.includes(q);
    if (op === "union" ? (a || b) : (a && b)) R.accept.push(cur);

    for (const c of sigma) {
      const np = A.delta[p][c], nq = B.delta[q][c];
      const nxt = name(np, nq);
      R.delta[cur][c] = nxt;
      const isNew = !seen.has(nxt);
      if (isNew) { seen.add(nxt); queue.push([np, nq]); }
      log.push(`${cur} on '${c}' → ${nxt} ${isNew ? "[NEW]" : "[already]"}`);
    }
  }
  return R;
}

// Difference: A − B = A ∩ complement(B)
function difference(A, B, log = []) {
  const Bc = complement(B, log);
  return product(A, Bc, "intersection", log);
}

// String chalao, poora path return karta hai (highlighting ke kaam aayega)
function run(d, s) {
  let cur = d.start;
  const path = [cur];
  for (const c of s) {
    if (!(d.delta[cur] && d.delta[cur][c])) return { ok: false, path };
    cur = d.delta[cur][c];
    path.push(cur);
  }
  return { ok: d.accept.includes(cur), path };
}

if (typeof module !== "undefined")
  module.exports = { complete, complement, product, difference, run };