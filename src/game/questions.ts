// @ts-nocheck -- array indexing in generators is bounded by r(); strict index checks add noise here
// Question generators ported from MathQuest 2, plus visual challenges and step hints.
export type Diff = "easy" | "medium" | "hard";
export type Visual =
  | { kind: "clock"; h: number; m: number }
  | { kind: "grid"; x: number; y: number }
  | { kind: "fraction"; parts: { n: number; d: number }[] };
export type Question = {
  q: string;
  cat: string;
  correct: string;
  opts: string[];
  visual?: Visual;
  hints: string[];
};

const r = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const pad = (n: number) => n.toString().padStart(2, "0");

export function mkQ(q: string, cat: string, ans: number, hints: string[] = []): Question {
  const isDec = !Number.isInteger(ans);
  const spread = Math.max(5, Math.floor(Math.abs(ans) * 0.4));
  const wrongs = new Set<number>();
  let guard = 0;
  while (wrongs.size < 3 && guard++ < 200) {
    let w = isDec ? Math.round((ans + r(-spread * 10, spread * 10) / 10) * 100) / 100 : ans + r(-spread, spread);
    if (ans >= 0 && w < 0) w = Math.abs(w);
    if (w !== ans) wrongs.add(w);
  }
  for (let i = 1; wrongs.size < 3; i++) wrongs.add(ans + i * 7);
  return { q, cat, correct: String(ans), opts: shuffle([ans, ...wrongs]).map(String), hints };
}

export function makeQuestion(type: string, diff: Diff): Question {
  switch (type) {
    case "addition": {
      const max = diff === "easy" ? 20 : diff === "medium" ? 100 : 500;
      let a = r(1, max), b = r(1, max);
      const op = Math.random() < 0.5 ? "+" : "-";
      if (op === "-" && b > a) [a, b] = [b, a];
      const ans = op === "+" ? a + b : a - b;
      return mkQ(`${a} ${op} ${b} = ?`, "ARITHMETIC", ans, op === "+"
        ? [`Split into tens and ones.`, `${a} + ${Math.floor(b / 10) * 10} = ${a + Math.floor(b / 10) * 10}`, `Then add ${b % 10} more.`]
        : [`Count back from ${a}.`, `${a} − ${Math.floor(b / 10) * 10} = ${a - Math.floor(b / 10) * 10}`, `Then take away ${b % 10} more.`]);
    }
    case "multiplication": {
      const max = diff === "easy" ? 5 : diff === "medium" ? 9 : 12;
      const a = r(2, max), b = r(2, max);
      return mkQ(`${a} × ${b} = ?`, "MULTIPLICATION", a * b, [`${a} × ${b} means ${b} groups of ${a}.`, `Skip count: ${Array.from({ length: Math.min(b, 4) }, (_, i) => a * (i + 1)).join(", ")}…`]);
    }
    case "division": {
      const max = diff === "easy" ? 5 : diff === "medium" ? 9 : 12;
      const b = r(2, max), ans = r(2, max);
      return mkQ(`${b * ans} ÷ ${b} = ?`, "DIVISION", ans, [`Think: ${b} × ? = ${b * ans}`, `Count up by ${b}s until you hit ${b * ans}.`]);
    }
    case "algebra": {
      if (diff === "easy") { const ans = r(1, 20), b = r(1, 10); return mkQ(`x + ${b} = ${ans + b}\nx = ?`, "ALGEBRA", ans, [`Undo the + ${b}.`, `Subtract ${b} from both sides: ${ans + b} − ${b}`]); }
      if (diff === "medium") { const ans = r(2, 15), m = r(2, 6); return mkQ(`${m}x = ${m * ans}\nx = ?`, "ALGEBRA", ans, [`${m}x means ${m} × x.`, `Divide both sides by ${m}: ${m * ans} ÷ ${m}`]); }
      const ans = r(1, 10), m = r(2, 5), b = r(1, 10);
      return mkQ(`${m}x + ${b} = ${m * ans + b}\nx = ?`, "ALGEBRA", ans, [`First subtract ${b}: ${m}x = ${m * ans}`, `Then divide by ${m}.`]);
    }
    case "decimals": {
      const a = r(1, 20) / 10, b = r(1, 20) / 10;
      return mkQ(`${a.toFixed(1)} + ${b.toFixed(1)} = ?`, "DECIMALS", Math.round((a + b) * 10) / 10, [`Line up the decimal points.`, `Add tenths: ${Math.round(a * 10)} + ${Math.round(b * 10)} tenths.`]);
    }
    case "percent": {
      const p = [10, 20, 25, 50, 75][r(0, 4)];
      const base = (diff === "easy" ? r(2, 10) : diff === "medium" ? r(5, 20) : r(10, 40)) * 10;
      return mkQ(`${p}% of ${base} = ?`, "PERCENTAGES", Math.round((base * p) / 100), [`10% of ${base} is ${base / 10}.`, `${p}% is ${p / 10} × that.`]);
    }
    case "negative": {
      const a = r(-10, 10), b = r(-10, 10), op = Math.random() < 0.5 ? "+" : "-";
      return mkQ(`${a} ${op} ${b < 0 ? `(${b})` : b} = ?`, "INTEGERS", op === "+" ? a + b : a - b, [`Picture a number line at ${a}.`, op === "-" && b < 0 ? `Minus a negative = plus: ${a} + ${-b}` : `Move ${op === "+" ? (b >= 0 ? "right" : "left") : b >= 0 ? "left" : "right"} ${Math.abs(b)} steps.`]);
    }
    case "prime": {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
      const notPrime = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25];
      const pool = Math.random() < 0.5 ? primes : notPrime;
      const n = pool[r(0, diff === "easy" ? 7 : pool.length - 1)];
      const isP = primes.includes(n);
      return { q: `Is ${n} a prime number?`, cat: "PRIME NUMBERS", correct: isP ? "Yes" : "No", opts: ["Yes", "No"], hints: [`A prime has exactly 2 factors: 1 and itself.`, `Try dividing ${n} by 2, 3, 5…`] };
    }
    case "money": {
      const a = r(1, 50) / 2, b = r(1, 50) / 2;
      return mkQ(`$${a.toFixed(2)} + $${b.toFixed(2)} = ?`, "MONEY", Math.round((a + b) * 100) / 100, [`Add the dollars first: ${Math.floor(a)} + ${Math.floor(b)}.`, `Then add the cents.`]);
    }
    case "time": {
      const hours = r(1, 11), m = [0, 15, 30, 45][r(0, 3)];
      const add = diff === "easy" ? [15, 30, 45, 60][r(0, 3)] : diff === "medium" ? r(1, 6) * 15 : r(5, 100);
      const tot = hours * 60 + m + add, nh = Math.floor(tot / 60) % 12 || 12, nm = tot % 60;
      const ans = `${nh}:${pad(nm)}`;
      return { q: `${hours}:${pad(m)} + ${add} min = ?`, cat: "TIME", correct: ans, opts: timeOpts(ans, nh, nm), hints: [`60 minutes = 1 hour.`, `${add} min = ${Math.floor(add / 60)} h ${add % 60} min.`] };
    }
    case "area": {
      if (diff === "hard") { const rr = r(2, 8); return mkQ(`Circle area (r=${rr}):\nπ × ${rr}² ≈ ?`, "GEOMETRY", Math.round(Math.PI * rr * rr), [`${rr}² = ${rr * rr}`, `Multiply by π ≈ 3.14.`]); }
      const l = r(2, 12), w = r(2, 12), shape = Math.random() < 0.5 ? "Area" : "Perimeter";
      return mkQ(`${shape} of ${l}×${w} rectangle = ?`, "GEOMETRY", shape === "Area" ? l * w : 2 * (l + w), shape === "Area" ? [`Area = length × width.`] : [`Perimeter = add all 4 sides.`, `${l} + ${w} + ${l} + ${w}`]);
    }
    case "angles": {
      const a = r(10, 80) * 2, b = diff === "easy" ? 90 : diff === "medium" ? 180 : 360;
      return mkQ(`${a}° + ? = ${b}°`, "ANGLES", b - a, [`Missing piece = total − known.`, `${b} − ${a}`]);
    }
    case "ratio": {
      const a = r(1, 6), b = r(1, 6), k = r(2, 5);
      return mkQ(`${a}:${b} = ?:${b * k}`, "RATIOS", a * k, [`${b} became ${b * k}: that's × ${k}.`, `Do the same to ${a}.`]);
    }
    case "squares": {
      if (diff === "hard") { const n = r(2, 4), base = r(2, 5); return mkQ(`${base}^${n} = ?`, "POWERS & ROOTS", base ** n, [`Multiply ${base} by itself ${n} times.`]); }
      const sq = [4, 9, 16, 25, 36, 49, 64, 81, 100][r(0, 8)];
      return mkQ(`√${sq} = ?`, "POWERS & ROOTS", Math.sqrt(sq), [`Which number times itself = ${sq}?`]);
    }
    case "rounding": {
      const n = r(11, 999), place = diff === "easy" ? 10 : diff === "medium" ? 100 : 1000;
      return mkQ(`Round ${n} to nearest ${place} = ?`, "ROUNDING", Math.round(n / place) * place, [`Look at the digit right of the ${place}s place.`, `5 or more → round up.`]);
    }
    case "factors": {
      const n = diff === "easy" ? r(2, 6) * r(2, 6) : diff === "medium" ? r(2, 8) * r(2, 8) : r(2, 12) * r(2, 12);
      const a = r(2, Math.max(2, Math.floor(Math.sqrt(n))));
      if (n % a === 0) return mkQ(`GCF of ${n} and ${a * 2} = ?`, "FACTORS", gcd(n, a * 2), [`List factors of both numbers.`, `Pick the biggest shared one.`]);
      return mkQ(`${n * 2} ÷ ? = ${n}`, "FACTORS", 2, [`What divides ${n * 2} to give half?`]);
    }
    case "exponents": {
      const base = r(2, diff === "easy" ? 4 : diff === "medium" ? 6 : 8), e = r(2, diff === "easy" ? 3 : 4);
      return mkQ(`${base}^${e} = ?`, "EXPONENTS", base ** e, [`${Array(e).fill(base).join(" × ")}`]);
    }
    case "measurement": {
      const c = [
        { q: "feet", a: "inches", m: 12, f: r(1, 10) }, { q: "yards", a: "feet", m: 3, f: r(1, 10) },
        { q: "km", a: "m", m: 1000, f: r(1, 10) }, { q: "kg", a: "g", m: 1000, f: r(1, 5) },
        { q: "minutes", a: "seconds", m: 60, f: r(1, 10) }, { q: "hours", a: "minutes", m: 60, f: r(1, 6) },
      ][r(0, 5)];
      return mkQ(`${c.f} ${c.q} = ? ${c.a}`, "MEASUREMENT", c.f * c.m, [`1 ${c.q.replace(/s$/, "")} = ${c.m} ${c.a}.`, `${c.f} × ${c.m}`]);
    }
    case "probability": {
      const total = r(4, 10), fav = r(1, total - 1), ans = `${fav}/${total}`;
      const alts = [...new Set([`${fav + 1}/${total}`, `${Math.max(1, fav - 1) === fav ? fav + 2 : fav - 1}/${total}`, `${fav}/${total + 1}`])];
      return { q: `P(event) with ${fav} out of ${total} outcomes = ?`, cat: "PROBABILITY", correct: ans, opts: shuffle([ans, ...alts.filter((x) => x !== ans)].slice(0, 4)), hints: [`Probability = favorable ÷ total.`] };
    }
    case "estimation": {
      const t = r(2, 20) * 50, a = r(t - 30, t + 30), b = r(t - 30, t + 30), real = a + b;
      const o = new Set([real]); while (o.size < 4) o.add(Math.max(0, real + r(-90, 90)));
      return { q: `${a} + ${b} ≈ ?`, cat: "ESTIMATION", correct: String(real), opts: shuffle([...o].map(String)), hints: [`Round: ${Math.round(a / 10) * 10} + ${Math.round(b / 10) * 10}`] };
    }
    case "mental": {
      const max = diff === "easy" ? 50 : diff === "medium" ? 200 : 500;
      let a = r(10, max), b = r(10, max); const op = Math.random() < 0.5 ? "+" : "-";
      if (op === "-" && b > a) [a, b] = [b, a];
      return mkQ(`${a} ${op} ${b} = ?`, "MENTAL MATH", op === "+" ? a + b : a - b, [`Break ${b} into hundreds, tens and ones.`]);
    }
    case "coordinates": {
      const x = r(-5, 2), y = r(-5, 2), dx = r(1, 3), dy = r(1, 3), ans = `(${x + dx},${y + dy})`;
      return { q: `Move from (${x},${y})\n+${dx} right, +${dy} up = ?`, cat: "COORDINATES", correct: ans, opts: shuffle([...new Set([ans, `(${x + dy},${y + dx})`, `(${x - dx},${y + dy})`, `(${x + dx},${y - dy})`])]), hints: [`Right changes x, up changes y.`, `x: ${x} + ${dx}, y: ${y} + ${dy}`] };
    }
    case "sequence": {
      const s = r(1, 10), st = r(1, 10);
      return mkQ(`${[0, 1, 2, 3].map((i) => s + i * st).join(", ")}, ?`, "SEQUENCES", s + 4 * st, [`Find the gap between numbers.`, `Each step adds ${st}.`]);
    }
    case "fractions": {
      const sets: Record<Diff, number[][]> = { easy: [[1, 2], [1, 4], [3, 4], [1, 3]], medium: [[2, 3], [3, 5], [5, 8], [7, 10]], hard: [[5, 7], [3, 8], [7, 9], [11, 15]] };
      const f = sets[diff]; let f1 = f[r(0, 3)], f2 = f[r(0, 3)];
      while (f1 === f2) f2 = f[r(0, 3)];
      const big = f1[0] / f1[1] >= f2[0] / f2[1] ? f1 : f2;
      return { q: `Which is bigger?\n${f1[0]}/${f1[1]}  or  ${f2[0]}/${f2[1]}`, cat: "FRACTIONS", correct: `${big[0]}/${big[1]}`, opts: [`${f1[0]}/${f1[1]}`, `${f2[0]}/${f2[1]}`], visual: { kind: "fraction", parts: [{ n: f1[0], d: f1[1] }, { n: f2[0], d: f2[1] }] }, hints: [`Compare the shaded slices.`, `Or cross-multiply: ${f1[0]}×${f2[1]} vs ${f2[0]}×${f1[1]}`] };
    }
    case "geometry": {
      const l = r(2, 12), w = r(2, 12);
      return mkQ(`Rectangle area:\n${l} × ${w} = ?`, "GEOMETRY", l * w, [`Area = length × width.`]);
    }
    case "word": {
      const items = r(3, 15), price = r(1, 10);
      return mkQ(`${items} apples at $${price} each.\nTotal cost?`, "WORD PROBLEMS", items * price, [`Each apple costs $${price}.`, `${items} × ${price}`]);
    }
    case "orderops": {
      if (diff === "easy") { const a = r(1, 10), b = r(1, 10), c = r(1, 10); return mkQ(`${a} + ${b} × ${c} = ?`, "ORDER OF OPERATIONS", a + b * c, [`Multiply before adding.`, `${b} × ${c} = ${b * c}`]); }
      if (diff === "medium") { const a = r(1, 8), b = r(1, 6), c = r(1, 8), d = r(1, 6); return mkQ(`${a} × ${b} + ${c} × ${d} = ?`, "ORDER OF OPERATIONS", a * b + c * d, [`Do both multiplications first.`, `${a * b} + ${c * d}`]); }
      const a = r(2, 6), b = r(2, 5), d = r(1, 4), e = r(1, 4), c = r(1, Math.min(8, a * b - 1));
      return mkQ(`${a} × ${b} − ${c} + ${d} × ${e} = ?`, "ORDER OF OPERATIONS", a * b - c + d * e, [`Multiply first: ${a * b} and ${d * e}.`, `Then left to right: ${a * b} − ${c} + ${d * e}`]);
    }
    // ── New visual challenges ──
    case "clockface": {
      const h = r(1, 12), m = diff === "easy" ? [0, 30][r(0, 1)] : diff === "medium" ? r(0, 3) * 15 : r(0, 11) * 5;
      const ans = `${h}:${pad(m)}`;
      return { q: `What time does the clock show?`, cat: "CLOCK FACE", correct: ans, opts: timeOpts(ans, h, m), visual: { kind: "clock", h, m }, hints: [`The short hand points to the hour.`, `Long hand: each number = 5 minutes.`] };
    }
    case "gridplot": {
      const lim = diff === "easy" ? 4 : 5;
      const x = r(diff === "easy" ? 0 : -lim, lim), y = r(diff === "easy" ? 0 : -lim, lim), ans = `(${x},${y})`;
      const o = new Set([ans, `(${y},${x})`, `(${-x},${y})`, `(${x},${-y})`, `(${x + 1},${y})`]);
      return { q: `Where is the glowing gem?`, cat: "COORDINATE GRID", correct: ans, opts: shuffle([ans, ...[...o].filter((v) => v !== ans).slice(0, 3)]), visual: { kind: "grid", x, y }, hints: [`Start at the center (0,0).`, `Count across for x first, then up/down for y.`] };
    }
    case "fractionslice": {
      const d = diff === "easy" ? [2, 3, 4][r(0, 2)] : diff === "medium" ? [4, 5, 6, 8][r(0, 3)] : [6, 8, 10, 12][r(0, 3)];
      const n = r(1, d - 1), ans = `${n}/${d}`;
      const o = new Set([ans, `${d - n}/${d}`, `${n}/${d + 1}`, `${Math.min(d, n + 1)}/${d}`]);
      return { q: `What fraction of the pizza is shaded?`, cat: "FRACTION SLICES", correct: ans, opts: shuffle([ans, ...[...o].filter((v) => v !== ans).slice(0, 3)]), visual: { kind: "fraction", parts: [{ n, d }] }, hints: [`Count all the slices: that's the bottom number.`, `Count the shaded slices: that's the top.`] };
    }
    case "doubling": {
      const max = diff === "easy" ? 25 : diff === "medium" ? 150 : 999;
      const a = r(2, max), half = a % 2 === 0 && Math.random() < 0.5;
      return half ? mkQ(`Half of ${a} = ?`, "DOUBLES & HALVES", a / 2, [`Split ${a} into two equal parts.`]) : mkQ(`Double ${a} = ?`, "DOUBLES & HALVES", a * 2, [`${a} + ${a}`]);
    }
    case "placevalue": {
      const n = r(diff === "easy" ? 100 : 1000, diff === "easy" ? 999 : diff === "medium" ? 9999 : 99999);
      const places = ["ones", "tens", "hundreds", "thousands", "ten-thousands"].slice(0, String(n).length);
      const k = r(0, places.length - 1), digit = Math.floor(n / 10 ** k) % 10;
      return mkQ(`What is the value of the ${places[k]} digit in ${n.toLocaleString()}?`, "PLACE VALUE", digit * 10 ** k, [`The ${places[k]} digit is ${digit}.`, `Multiply it by ${10 ** k}.`]);
    }
    case "lcm": {
      const max = diff === "easy" ? 6 : diff === "medium" ? 12 : 20;
      const a = r(2, max), b = r(2, max);
      if (Math.random() < 0.5) return mkQ(`GCF of ${a * 2} and ${b * 2} = ?`, "GCF & LCM", gcd(a * 2, b * 2), [`List the factors of each number.`, `Pick the biggest one they share.`]);
      return mkQ(`LCM of ${a} and ${b} = ?`, "GCF & LCM", (a * b) / gcd(a, b), [`List multiples of ${a}: ${a}, ${a * 2}, ${a * 3}…`, `Find the first one ${b} also divides.`]);
    }
    case "average": {
      const n = diff === "easy" ? 3 : diff === "medium" ? 4 : 5, avg = r(2, diff === "hard" ? 60 : 20);
      const nums = Array.from({ length: n - 1 }, () => r(1, avg * 2));
      const last = avg * n - nums.reduce((a, b) => a + b, 0);
      if (last < 0) return makeQuestion("average", diff);
      const all = shuffle([...nums, last]);
      return mkQ(`Mean of ${all.join(", ")} = ?`, "AVERAGES", avg, [`Add them: ${all.reduce((a, b) => a + b, 0)}.`, `Divide by ${n}.`]);
    }
    case "roman": {
      const n = r(1, diff === "easy" ? 20 : diff === "medium" ? 100 : 2000);
      const map: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
      let x = n, out = ""; for (const [v, sym] of map) while (x >= v) { out += sym; x -= v; }
      return mkQ(`${out} = ?`, "ROMAN NUMERALS", n, [`I=1, V=5, X=10, L=50, C=100, D=500, M=1000`, `A smaller symbol before a bigger one subtracts.`]);
    }
    case "speed": {
      const sp = r(2, diff === "easy" ? 10 : 60), t = r(2, diff === "hard" ? 9 : 5);
      const k = r(0, 2);
      if (k === 0) return mkQ(`A dragon flies ${sp} km/h for ${t} h. Distance (km)?`, "SPEED & DISTANCE", sp * t, [`Distance = speed × time.`]);
      if (k === 1) return mkQ(`${sp * t} km in ${t} h. Speed (km/h)?`, "SPEED & DISTANCE", sp, [`Speed = distance ÷ time.`]);
      return mkQ(`${sp * t} km at ${sp} km/h. Time (h)?`, "SPEED & DISTANCE", t, [`Time = distance ÷ speed.`]);
    }
    case "inequality": {
      const max = diff === "easy" ? 20 : diff === "medium" ? 100 : 1000;
      const a = r(1, max), b = r(1, max), c = r(1, max), d = Math.random() < 0.3 ? a + b - c : r(1, max);
      const L = a + b, R = c + d, ans = L > R ? ">" : L < R ? "<" : "=";
      return { q: `${a} + ${b}  ?  ${c} + ${d}`, cat: "COMPARE", correct: ans, opts: [">", "<", "="], hints: [`Left side = ${L}.`, `Right side = ${R}.`] };
    }
    case "volume": {
      const m = diff === "easy" ? 5 : diff === "medium" ? 10 : 15;
      const l = r(1, m), w = r(1, m), h = r(1, m);
      return mkQ(`Box ${l}×${w}×${h}. Volume?`, "VOLUME", l * w * h, [`Volume = length × width × height.`, `${l} × ${w} = ${l * w}`]);
    }
    case "missing": {
      const max = diff === "easy" ? 20 : diff === "medium" ? 100 : 12;
      if (diff === "hard") { const a = r(2, 12), b = r(2, max); return mkQ(`${a} × ? = ${a * b}`, "MISSING NUMBER", b, [`Divide: ${a * b} ÷ ${a}`]); }
      const a = r(1, max), b = r(1, max);
      return mkQ(`${a} + ? = ${a + b}`, "MISSING NUMBER", b, [`Subtract: ${a + b} − ${a}`]);
    }
    case "evenodd": {
      const n = r(1, diff === "easy" ? 50 : diff === "medium" ? 999 : 99999);
      return { q: `Is ${n.toLocaleString()} even or odd?`, cat: "EVEN & ODD", correct: n % 2 ? "Odd" : "Even", opts: ["Even", "Odd"], hints: [`Look only at the last digit.`, `Even numbers end in 0, 2, 4, 6 or 8.`] };
    }
    case "divisible": {
      const ds = diff === "easy" ? [2, 5, 10] : diff === "medium" ? [2, 3, 5, 9] : [3, 4, 6, 7, 8, 9];
      const d = ds[r(0, ds.length - 1)], n = d * r(3, diff === "hard" ? 40 : 20);
      const others = [2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => n % x !== 0);
      const opts = shuffle([d, ...shuffle(others).slice(0, 3)]).map(String);
      return { q: `Which number divides ${n} evenly?`, cat: "DIVISIBILITY", correct: String(d), opts, hints: [`Try dividing ${n} by each option.`, `Even → divisible by 2. Ends in 0/5 → by 5. Digit sum divisible by 3 → by 3.`] };
    }
    case "change": {
      const paid = diff === "easy" ? 10 : diff === "medium" ? 20 : 50;
      const cost = r(10, paid * 100 - 10) / 100;
      return mkQ(`Item costs $${cost.toFixed(2)}.\nYou pay $${paid}. Change?`, "MONEY", Math.round((paid - cost) * 100) / 100, [`Change = paid − cost.`, `Count up from $${cost.toFixed(2)} to $${paid}.`]);
    }
    case "triangle": {
      if (diff === "hard" || Math.random() < 0.4) { const b = r(2, 12) * 2, h = r(2, 12); return mkQ(`Triangle base ${b}, height ${h}.\nArea = ?`, "TRIANGLES", (b * h) / 2, [`Area = ½ × base × height.`, `${b} × ${h} = ${b * h}, then halve it.`]); }
      const a = r(20, 80), b = r(20, 160 - a);
      return mkQ(`Triangle angles: ${a}°, ${b}°, ?`, "TRIANGLES", 180 - a - b, [`Triangle angles add to 180°.`, `180 − ${a} − ${b}`]);
    }
    case "unitprice": {
      const n = r(2, diff === "easy" ? 5 : 10), each = r(1, diff === "hard" ? 25 : 10);
      return mkQ(`${n} potions cost $${n * each}.\nPrice of one?`, "UNIT PRICE", each, [`Share the total equally.`, `${n * each} ÷ ${n}`]);
    }
  }
  const a = r(1, 50), b = r(1, 50);
  return mkQ(`${a} + ${b} = ?`, "ARITHMETIC", a + b);
}

function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : a; }

function timeOpts(correct: string, h: number, m: number) {
  const o = [correct];
  for (const [ah, am] of [[h, m + 15], [h + 1, m], [h, m + 30], [h - 1, m]]) {
    const s = `${((ah - 1 + 12) % 12) + 1}:${pad(((am % 60) + 60) % 60)}`;
    if (!o.includes(s)) o.push(s);
  }
  return shuffle(o.slice(0, 4));
}

export function buildQuestions(type: string, diff: Diff, n: number) {
  return Array.from({ length: n }, () => makeQuestion(type, diff));
}
