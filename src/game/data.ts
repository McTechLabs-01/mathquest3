import type { Diff } from "./questions";

export type GameDef = { id: string; icon: string; label: string; desc: string; diffs: Diff[]; arcade?: "grandprix" | "meteor" | "bubbles"; visual?: boolean };

const ALL: Diff[] = ["easy", "medium", "hard"];
export const GAMES: GameDef[] = [
  { id: "addition", icon: "⚡", label: "Speed Math", desc: "Race the clock on arithmetic", diffs: ALL },
  { id: "multiplication", icon: "✖️", label: "Times Tables", desc: "Master multiplication fast", diffs: ALL },
  { id: "division", icon: "➗", label: "Division Dash", desc: "Divide and conquer!", diffs: ALL },
  { id: "algebra", icon: "🔤", label: "Algebra Intro", desc: "Solve for the unknown", diffs: ALL },
  { id: "decimals", icon: "🔢", label: "Decimal Master", desc: "Work with decimals", diffs: ALL },
  { id: "percent", icon: "💯", label: "Percent Power", desc: "Percentages made easy", diffs: ALL },
  { id: "negative", icon: "➖", label: "Negative Numbers", desc: "Navigate below zero", diffs: ALL },
  { id: "prime", icon: "🔑", label: "Prime Hunter", desc: "Find the primes", diffs: ["easy", "medium"] },
  { id: "money", icon: "💰", label: "Money Math", desc: "Count coins and change", diffs: ALL },
  { id: "time", icon: "⏰", label: "Clock Challenge", desc: "Calculate durations", diffs: ALL },
  { id: "area", icon: "📐", label: "Area & Perimeter", desc: "Shapes and spaces", diffs: ALL },
  { id: "angles", icon: "📏", label: "Angle Finder", desc: "Measure angles", diffs: ALL },
  { id: "ratio", icon: "⚖️", label: "Ratio Rush", desc: "Balance proportions", diffs: ALL },
  { id: "squares", icon: "🟣", label: "Squares & Roots", desc: "Squares and roots", diffs: ALL },
  { id: "rounding", icon: "🎯", label: "Rounding Ranger", desc: "Round like a pro", diffs: ALL },
  { id: "factors", icon: "🔗", label: "Factor Finder", desc: "Factors and multiples", diffs: ALL },
  { id: "exponents", icon: "🚀", label: "Power Up!", desc: "Exponents and powers", diffs: ALL },
  { id: "measurement", icon: "📏", label: "Measurement Mix", desc: "Units of length & weight", diffs: ALL },
  { id: "probability", icon: "🎲", label: "Probability Pick", desc: "Chances and likelihood", diffs: ["easy", "medium"] },
  { id: "estimation", icon: "🔭", label: "Estimation Station", desc: "Closest answer fast", diffs: ALL },
  { id: "mental", icon: "🧠", label: "Mental Math Sprint", desc: "Pure brain speed", diffs: ALL },
  { id: "coordinates", icon: "🗺️", label: "Coordinate Moves", desc: "Navigate the x-y grid", diffs: ["easy", "medium"] },
  { id: "sequence", icon: "🔁", label: "Number Sense", desc: "Patterns & sequences", diffs: ["easy", "medium"] },
  { id: "fractions", icon: "🍕", label: "Fractions Fun", desc: "Compare fractions", diffs: ALL, visual: true },
  { id: "geometry", icon: "🔷", label: "Geometry Quest", desc: "Shapes & areas", diffs: ["medium", "hard"] },
  { id: "word", icon: "🧩", label: "Word Problems", desc: "Real-world puzzles", diffs: ["easy", "hard"] },
  { id: "orderops", icon: "🔣", label: "Order of Operations", desc: "PEMDAS challenges", diffs: ALL },
  { id: "clockface", icon: "🕰️", label: "Clock Faces", desc: "Read the enchanted clock", diffs: ALL, visual: true },
  { id: "gridplot", icon: "💎", label: "Gem Grid", desc: "Find the gem's coordinates", diffs: ALL, visual: true },
  { id: "fractionslice", icon: "🥧", label: "Fraction Slices", desc: "Name the shaded slices", diffs: ALL, visual: true },
  { id: "doubling", icon: "🪞", label: "Double Trouble", desc: "Doubles and halves", diffs: ALL },
  { id: "placevalue", icon: "🏛️", label: "Place Value Palace", desc: "What's each digit worth?", diffs: ALL },
  { id: "lcm", icon: "🧬", label: "GCF & LCM Lab", desc: "Shared factors & multiples", diffs: ALL },
  { id: "average", icon: "📊", label: "Average Arena", desc: "Find the mean", diffs: ALL },
  { id: "roman", icon: "🏺", label: "Roman Ruins", desc: "Decode Roman numerals", diffs: ALL },
  { id: "speed", icon: "🐉", label: "Dragon Flight", desc: "Speed, distance & time", diffs: ALL },
  { id: "inequality", icon: "🐊", label: "Greater Gator", desc: "Compare with < > =", diffs: ALL },
  { id: "volume", icon: "📦", label: "Volume Vault", desc: "Volume of boxes", diffs: ALL },
  { id: "missing", icon: "🕵️", label: "Missing Number Mystery", desc: "Find the hidden number", diffs: ALL },
  { id: "evenodd", icon: "⚖️", label: "Even or Odd Isle", desc: "Is it even or odd?", diffs: ALL },
  { id: "divisible", icon: "🔑", label: "Divisibility Dungeon", desc: "Which number divides it?", diffs: ALL },
  { id: "change", icon: "🪙", label: "Change Cashier", desc: "Count back the change", diffs: ALL },
  { id: "triangle", icon: "🔺", label: "Triangle Temple", desc: "Missing angles & triangle area", diffs: ALL },
  { id: "unitprice", icon: "🛍️", label: "Bargain Bazaar", desc: "Find the best price per item", diffs: ALL },
  { id: "grandprix", icon: "🏎️", label: "Grand Prix", desc: "Answer to accelerate!", diffs: ALL, arcade: "grandprix" },
  { id: "meteor", icon: "☄️", label: "Meteor Shower", desc: "Blast the right meteor", diffs: ALL, arcade: "meteor" },
  { id: "bubbles", icon: "🫧", label: "Bubble Pop", desc: "Pop the right bubble", diffs: ALL, arcade: "bubbles" },
  { id: "comet", icon: "🌠", label: "Comet Catch", desc: "Arcade doubles & halves", diffs: ALL, arcade: "meteor" },
  { id: "balloons", icon: "🎈", label: "Balloon Burst", desc: "Arcade comparisons", diffs: ALL, arcade: "bubbles" },
  { id: "kart", icon: "🛞", label: "Times Kart", desc: "Race on times tables", diffs: ALL, arcade: "grandprix" },
];
export const ARCADE_MATH: Record<string, string> = { grandprix: "addition", meteor: "multiplication", bubbles: "mental", comet: "doubling", balloons: "inequality", kart: "multiplication" };

export type HeroClass = { id: string; name: string; icon: string; color: string; desc: string; ability: string; abilityDesc: string; ultimate: string; ultDesc: string; atk: number; hp: number };
export const CLASSES: HeroClass[] = [
  { id: "mage", name: "Alge-Mage", icon: "🧙", color: "var(--magic)", desc: "Master of arcane equations.", ability: "Variable Surge", abilityDesc: "+25% damage on every hit", ultimate: "Solve for X-plosion", ultDesc: "Deals 3× damage and freezes the boss for a turn", atk: 24, hp: 90 },
  { id: "knight", name: "Geo-Knight", icon: "🛡️", color: "var(--steel)", desc: "Armored in perfect angles.", ability: "Right-Angle Guard", abilityDesc: "Takes 30% less damage", ultimate: "Pythagorean Bulwark", ultDesc: "Heals 40 HP and blocks the next 2 attacks", atk: 18, hp: 130 },
  { id: "rogue", name: "Speed Rogue", icon: "🗡️", color: "var(--venom)", desc: "Strikes faster than a stopwatch.", ability: "Quick Calc", abilityDesc: "Fast answers (<4s) always crit", ultimate: "Shadow Flurry", ultDesc: "Five rapid strikes, each can crit", atk: 20, hp: 100 },
];
export const ULT_STREAK = 5;

export type Item = { id: string; name: string; icon: string; slot: "weapon" | "shield" | "hat" | "pet"; price: number; desc: string; atk?: number; def?: number; hp?: number; gold?: number; crit?: number; hint?: boolean };
export const ITEMS: Item[] = [
  { id: "w_stick", name: "Pencil Wand", icon: "✏️", slot: "weapon", price: 40, desc: "+4 attack", atk: 4 },
  { id: "w_ruler", name: "Ruler Blade", icon: "📏", slot: "weapon", price: 120, desc: "+9 attack", atk: 9 },
  { id: "w_pi", name: "Staff of Pi", icon: "🔱", slot: "weapon", price: 300, desc: "+15 attack, +10% crit", atk: 15, crit: 0.1 },
  { id: "s_book", name: "Textbook Buckler", icon: "📘", slot: "shield", price: 50, desc: "Blocks 3 damage", def: 3 },
  { id: "s_proto", name: "Protractor Shield", icon: "🛡️", slot: "shield", price: 150, desc: "Blocks 6 damage", def: 6 },
  { id: "s_hex", name: "Hexagon Aegis", icon: "⬡", slot: "shield", price: 320, desc: "Blocks 10 damage, +20 HP", def: 10, hp: 20 },
  { id: "h_cone", name: "Thinking Cap", icon: "🎓", slot: "hat", price: 60, desc: "+15 max HP", hp: 15 },
  { id: "h_wiz", name: "Starry Wizard Hat", icon: "🎩", slot: "hat", price: 180, desc: "+30 HP, +5% crit", hp: 30, crit: 0.05 },
  { id: "h_crown", name: "Crown of Infinity", icon: "👑", slot: "hat", price: 400, desc: "+40 HP, +10% gold", hp: 40, gold: 0.1 },
  { id: "p_owl", name: "Owl Tutor", icon: "🦉", slot: "pet", price: 100, desc: "Hints cost nothing", hint: true },
  { id: "p_cat", name: "Lucky Calc-Cat", icon: "🐱", slot: "pet", price: 200, desc: "+25% gold earned", gold: 0.25 },
  { id: "p_dragon", name: "Baby Dragon", icon: "🐲", slot: "pet", price: 350, desc: "+6 attack, +10% crit", atk: 6, crit: 0.1 },
];

export type Boss = { id: number; name: string; emoji: string; hp: number; diff: Diff; math: string; reward: number; atk: number; hue: number };
export const BOSSES: Boss[] = [
  { id: 1, name: "Slime King", emoji: "👾", hp: 60, diff: "easy", math: "addition", reward: 30, atk: 10, hue: 140 },
  { id: 2, name: "Ghost Ghoul", emoji: "👻", hp: 75, diff: "easy", math: "multiplication", reward: 40, atk: 12, hue: 280 },
  { id: 3, name: "Fire Drake", emoji: "🐲", hp: 90, diff: "medium", math: "addition", reward: 55, atk: 14, hue: 25 },
  { id: 4, name: "Ice Troll", emoji: "🧊", hp: 100, diff: "medium", math: "fractionslice", reward: 65, atk: 15, hue: 200 },
  { id: 5, name: "Clockwork Owl", emoji: "🦉", hp: 110, diff: "medium", math: "clockface", reward: 75, atk: 16, hue: 50 },
  { id: 6, name: "Sand Serpent", emoji: "🐍", hp: 120, diff: "hard", math: "geometry", reward: 90, atk: 17, hue: 35 },
  { id: 7, name: "Lava Golem", emoji: "🌋", hp: 135, diff: "hard", math: "algebra", reward: 105, atk: 18, hue: 5 },
  { id: 8, name: "Storm Witch", emoji: "🧙‍♀️", hp: 150, diff: "hard", math: "percent", reward: 120, atk: 19, hue: 300 },
  { id: 9, name: "Shadow Dragon", emoji: "🐉", hp: 170, diff: "hard", math: "gridplot", reward: 150, atk: 20, hue: 240 },
  { id: 10, name: "MathZilla", emoji: "👹", hp: 200, diff: "hard", math: "orderops", reward: 250, atk: 22, hue: 330 },
];
/** Rage phases by remaining HP fraction. */
export function bossPhase(hp: number, max: number) {
  const f = hp / max;
  if (f <= 0.25) return { phase: 3, label: "BERSERK", mult: 1.8 };
  if (f <= 0.6) return { phase: 2, label: "ENRAGED", mult: 1.35 };
  return { phase: 1, label: "", mult: 1 };
}

export function goldForGame(correct: number, total: number, goldBonus: number) {
  return Math.round((correct * 3 + (correct === total ? 10 : 0)) * (1 + goldBonus));
}
export function starsFor(acc: number) { return acc >= 90 ? 3 : acc >= 60 ? 2 : acc > 0 ? 1 : 0; }
