const { complement, product, difference, run } = require("./logic");

// A: even number of 'a'.  B: ends with 'b' (B incomplete rakha hai, jaanbujh ke)
const A = { states:["e","o"], sigma:["a","b"], start:"e", accept:["e"],
  delta:{ e:{a:"o",b:"e"}, o:{a:"e",b:"o"} } };
const B = { states:["x","y"], sigma:["a","b"], start:"x", accept:["y"],
  delta:{ x:{a:"x",b:"y"}, y:{a:"x",b:"y"} } };

const U = product(A, B, "union");
const I = product(A, B, "intersection");
const C = complement(A);
const D = difference(A, B);

let bad = 0;
for (let i = 0; i < 200; i++) {
  let s = ""; const n = Math.floor(Math.random() * 8);
  for (let k = 0; k < n; k++) s += "ab"[Math.floor(Math.random() * 2)];
  const a = run(A, s).ok, b = run(B, s).ok;
  if (run(U, s).ok !== (a || b))  { console.log("UNION FAIL", s); bad++; }
  if (run(I, s).ok !== (a && b))  { console.log("INTER FAIL", s); bad++; }
  if (run(C, s).ok !== !a)        { console.log("COMP FAIL", s);  bad++; }
  if (run(D, s).ok !== (a && !b)) { console.log("DIFF FAIL", s);  bad++; }
}
console.log(bad === 0 ? "Sab tests pass ✅" : bad + " tests fail ❌");