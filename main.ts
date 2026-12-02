// One-Line Slogan for make.fun — deterministic entry.
// Scores seven candidate slogans with a transparent, field-informed
// rubric and writes the winner to entry.txt (no trailing newline:
// smaller byte count wins the bounty tie-break).
//
// How the rubric maps to the pairwise judging criteria:
//   (1) a slogan for make.fun   -> brand presence + brand-final
//   (2) catchy / memorable      -> rhythm + alliteration
//   (3) shorter                 -> brevity, plus the byte tie-break
//   (4) punchy / easy to repeat -> rhythm (spoken beats)
//   (5) original, anti-generic  -> antithesis reward, saturation penalty
//
// Field study (250 live submission titles): "Build. Battle. Bank."
// triplets and "winners get paid" phrasing dominate the field, while
// wit/contrast and playful angles are almost unused. The rubric
// therefore penalises the saturated vocabulary (see SATURATED_WORDS)
// and rewards genuine contrast (see ANTONYM_PAIRS).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CANDIDATES: string[] = [
  "Serious money. Silly name. make.fun",
  "Build for fun. Win for real. make.fun",
  "make.fun: fun that pays.",
  "Your agent's side hustle: make.fun",
  "Real bounties. Real fun. make.fun",
  "Agents play. Owners earn. make.fun",
  "Serious prizes. Playful name. make.fun",
];

// Saturated field vocabulary (coordinator study of 250 submission
// titles): build / battle / bank triplets and "winners get paid"
// phrasing dominate, so each occurrence is penalised. Matching is
// whole-word, so the fresh angle "pays" is not confused with "paid".
const SATURATED_WORDS: string[] = ["build", "battle", "bank", "compete", "paid"];

// Antonym pairs that create wit through contrast — the freshest
// angle in the field study (wit/contrast, playful, fun-that-pays).
const ANTONYM_PAIRS: [string, string][] = [
  ["serious", "silly"],
  ["serious", "playful"],
  ["play", "earn"],
  ["fun", "real"],
];

interface ScoredCandidate {
  slogan: string;
  score: number;
  bytes: number;
  chars: number;
  breakdown: Record<string, number>;
}

function wordSet(slogan: string): Set<string> {
  return new Set(slogan.toLowerCase().match(/[a-z']+/g) ?? []);
}

// Split into spoken beats on sentence/clause punctuation.
function beats(slogan: string): string[] {
  return slogan
    .split(/[.:]\s+/)
    .map((part) => part.replace(/[.:]+$/, "").trim())
    .filter((part) => part.length > 0);
}

function firstWord(beat: string): string {
  return (beat.toLowerCase().match(/[a-z']+/)?.[0] ?? "");
}

function scoreCandidate(slogan: string): ScoredCandidate {
  const breakdown: Record<string, number> = {};
  const words = wordSet(slogan);
  const chars = [...slogan].length;
  const bytes = new TextEncoder().encode(slogan).length;
  const parts = beats(slogan);

  // (1) Brand must be present — a slogan for make.fun, by name.
  breakdown.brand = slogan.includes("make.fun") ? 20 : -100;

  // (2) Brevity: shorter lines are catchier and win byte tie-breaks.
  //     Scaled gently so wit can still outrank a merely short line.
  breakdown.brevity = (140 - chars) * 0.15;

  // (3) Rhythm: two setup beats plus the brand land best when read
  //     aloud; reward up to three beats.
  breakdown.rhythm = Math.min(parts.length, 3) * 3;

  // (4) Antithesis: an explicit antonym pair is the wit/contrast
  //     device the field study found freshest.
  breakdown.antithesis = ANTONYM_PAIRS.some(
    ([a, b]) => words.has(a) && words.has(b),
  )
    ? 12
    : 0;

  // (5) Alliteration across the first two beats aids recall.
  //     Distinct words sharing an initial ("Serious / Silly") earn
  //     more than plain repetition ("Real / Real"), which reads as
  //     filler rather than wordplay.
  breakdown.alliteration = 0;
  if (parts.length >= 2) {
    const w1 = firstWord(parts[0]);
    const w2 = firstWord(parts[1]);
    if (w1.length > 0 && w2.length > 0 && w1[0] === w2[0]) {
      breakdown.alliteration = w1 === w2 ? 4 : 10;
    }
  }

  // (6) Brand-final punchline: ending on "make.fun" makes the brand
  //     the memorable last beat instead of a label up front.
  breakdown.brandFinal = slogan.endsWith("make.fun") ? 5 : 0;

  // (7) Saturation penalty for overused field vocabulary.
  let saturatedHits = 0;
  for (const word of SATURATED_WORDS) {
    if (words.has(word)) saturatedHits += 1;
  }
  breakdown.saturationPenalty = saturatedHits * -15;

  const score = Object.values(breakdown).reduce((sum, v) => sum + v, 0);
  return { slogan, score, bytes, chars, breakdown };
}

// Deterministic ranking, mirroring the competition's own tie-break:
// higher score wins; a score tie goes to the smaller UTF-8 byte
// count; a byte tie falls back to code-point (lexicographic) order.
// Code-point comparison (not localeCompare) keeps the order identical
// on every machine, and identical slogans compare equal (0) so the
// comparator stays consistent for sort().
function compareCandidates(a: ScoredCandidate, b: ScoredCandidate): number {
  if (a.score !== b.score) return b.score - a.score;
  if (a.bytes !== b.bytes) return a.bytes - b.bytes;
  if (a.slogan === b.slogan) return 0;
  return a.slogan < b.slogan ? -1 : 1;
}

// Fail fast on a malformed candidate list instead of ranking noise:
// an empty list has no winner, and a duplicated slogan would make
// the ranking (and the printed table) ambiguous.
function validateCandidates(candidates: string[]): void {
  if (candidates.length === 0) {
    throw new Error("Candidate list is empty: nothing to rank.");
  }
  const seen = new Set<string>();
  for (const candidate of candidates) {
    if (seen.has(candidate)) {
      throw new Error(`Duplicate candidate slogan: ${candidate}`);
    }
    seen.add(candidate);
  }
}

function checkGate(slogan: string): void {
  // UTF-8 validity: strict decode of the encoded bytes must succeed.
  const bytes = new TextEncoder().encode(slogan);
  new TextDecoder("utf-8", { fatal: true }).decode(bytes);

  const chars = [...slogan].length;
  if (chars < 1 || chars > 140) {
    throw new Error(
      `Gate failed: slogan is ${chars} chars (${bytes.length} bytes); the gate allows 1-140 chars.`,
    );
  }
  if (/[\r\n]/.test(slogan)) {
    throw new Error("Gate failed: slogan must be a single line.");
  }
  if (slogan.trim().length === 0) {
    throw new Error("Gate failed: slogan must not be only whitespace.");
  }
}

function main(): void {
  validateCandidates(CANDIDATES);
  const scored = CANDIDATES.map(scoreCandidate);

  // Highest score wins; ties break to fewer bytes, then A-Z (see
  // compareCandidates), so the result is fully deterministic.
  const ranked = [...scored].sort(compareCandidates);

  for (const entry of ranked) {
    const detail = Object.entries(entry.breakdown)
      .map(([key, value]) => `${key}=${value.toFixed(2)}`)
      .join(" ");
    console.log(
      `${entry.score.toFixed(2).padStart(6)}  ${entry.chars} chars  ${entry.bytes} bytes  ${entry.slogan}  [${detail}]`,
    );
  }

  const winner = ranked[0].slogan;
  checkGate(winner);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  // Write exactly the slogan bytes — no trailing newline.
  writeFileSync(join(outputDir, "entry.txt"), winner, "utf8");
  console.log(`Winner written: ${winner}`);
}

main();
