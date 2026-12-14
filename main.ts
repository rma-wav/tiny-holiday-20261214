// tiny-holiday-20261214 — one tiny invented holiday for today, <= 140 chars.
//
// Method (written before the final line was chosen):
//   1. Draft 24 candidates across 5 idea families, so the winner is not just
//      the first cute idea that showed up:
//        A. household objects given a small ceremony
//        B. body / daily habits noticed on purpose
//        C. light, weather and windows
//        D. tiny kindnesses toward things and rooms
//        E. time, pockets and leftovers of the day
//   2. Score every candidate on the five published judge axes, in order:
//        format      — a name plus a one-line way to celebrate it
//        charm       — reading it makes you smile and want to do it
//        originality — not a familiar holiday rerun or greeting-card line
//        nameDoable  — crisp memorable name, celebration doable today
//        lands       — lands at once, no filler, no explaining the joke
//      Charm and originality carry the most weight, so they count triple;
//      format and nameDoable count double; lands counts once.
//   3. Rank by weighted score, then run a pairwise tournament among the
//      top five: each pair is compared axis by axis in judge order, and
//      the first axis that differs decides unless a later one differs by
//      much more (a gap of 2+). Most pairwise wins takes the day.
//   4. Compress the winner in three passes toward 90-130 characters:
//      keep one recognisable scene, one concrete anchor (a number or an
//      object), and save the deadpan twist for the last clause.
//   5. Self-check the gate (1-140 chars, name + celebration, one line)
//      before writing entry.txt. Same output on every run: no randomness,
//      no clock, no network.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  format: number;
  charm: number;
  originality: number;
  nameDoable: number;
  lands: number;
};

type Candidate = {
  family: "A" | "B" | "C" | "D" | "E";
  text: string;
  scores: Scores;
};

const WEIGHTS: Scores = {
  format: 2,
  charm: 3,
  originality: 3,
  nameDoable: 2,
  lands: 1,
};

const AXES: (keyof Scores)[] = [
  "format",
  "charm",
  "originality",
  "nameDoable",
  "lands",
];

const CANDIDATES: Candidate[] = [
  // A. Household objects given a small ceremony
  {
    family: "A",
    text: "Fridge Light Appreciation Day: bow to the little light that works nights, take one snack, and close the door gently.",
    scores: { format: 5, charm: 5, originality: 5, nameDoable: 4, lands: 3 },
  },
  {
    family: "A",
    text: "Spoon Orchestra Day: tap three spoons, pick the one with main-character energy, and eat lunch with it.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "A",
    text: "Name Your Mug Day: give today's mug a grand title, use it once out loud, then retire it at washing-up.",
    scores: { format: 5, charm: 4, originality: 3, nameDoable: 5, lands: 4 },
  },
  {
    family: "A",
    text: "Forgotten Drawer Day: open the junk drawer, rescue one useful thing, and formally pardon the rest.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "A",
    text: "Sock Amnesty Day: wear the odd pair hiding in your drawer and let them finally meet in public.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 5, lands: 4 },
  },
  // B. Body / daily habits noticed on purpose
  {
    family: "B",
    text: "Mirror Wave Day: wave at yourself once, not to fix anything, just to say you noticed you showed up.",
    scores: { format: 5, charm: 4, originality: 3, nameDoable: 5, lands: 5 },
  },
  {
    family: "B",
    text: "Left-Hand Toast Day: raise your cup with your clumsy hand and toast the version of you still learning.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "B",
    text: "Barefoot Minute Day: stand barefoot for 60 seconds and let the floor tell you what season it thinks it is.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "B",
    text: "Shoelace Truce Day: retie both shoes slowly and forgive yesterday's trip over absolutely nothing.",
    scores: { format: 5, charm: 3, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "B",
    text: "Unfinished Song Day: hum the tune stuck in your head all the way to its invented ending.",
    scores: { format: 5, charm: 4, originality: 3, nameDoable: 5, lands: 4 },
  },
  // C. Light, weather and windows
  {
    family: "C",
    text: "Window Weather Report Day: open a window, announce the sky like breaking news, then close it with authority.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 5 },
  },
  {
    family: "C",
    text: "Borrowed Sunbeam Day: stand in the brightest patch at home for 60 seconds and do nothing efficiently.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 3, lands: 4 },
  },
  {
    family: "C",
    text: "Tea Steam Day: watch the steam curl for 30 seconds before drinking, like tiny weather made just for you.",
    scores: { format: 5, charm: 4, originality: 3, nameDoable: 4, lands: 4 },
  },
  {
    family: "C",
    text: "Umbrella Rehearsal Day: open an umbrella indoors for three seconds to practise being ready for luck.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 3, lands: 4 },
  },
  // D. Tiny kindnesses toward things and rooms
  {
    family: "D",
    text: "Hallway Parade Day: march past your furniture once, waving like it all came out just to see you.",
    scores: { format: 5, charm: 5, originality: 4, nameDoable: 5, lands: 5 },
  },
  {
    family: "D",
    text: "Plant Gossip Day: tell a houseplant one harmless secret, then water it for keeping quiet.",
    scores: { format: 5, charm: 5, originality: 5, nameDoable: 3, lands: 5 },
  },
  {
    family: "D",
    text: "Compliment the Chair Day: thank the chair that held you all week and give it the good cushion today.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "D",
    text: "Elevator Bow Day: bow slightly to the next door that opens for you, automatic or not.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 3, lands: 5 },
  },
  {
    family: "D",
    text: "Second-Chair Day: pull out the spare chair, put a snack on it, and eat facing your luckiest empty seat.",
    scores: { format: 5, charm: 3, originality: 4, nameDoable: 3, lands: 3 },
  },
  // E. Time, pockets and leftovers of the day
  {
    family: "E",
    text: "Pocket Treasure Day: empty one pocket, thank the lint, and keep only what still earns its ride.",
    scores: { format: 5, charm: 4, originality: 4, nameDoable: 4, lands: 4 },
  },
  {
    family: "E",
    text: "Lost-and-Found Day: reunite one stray lid, cable, or sock with its long-lost partner before noon.",
    scores: { format: 5, charm: 3, originality: 3, nameDoable: 4, lands: 4 },
  },
  {
    family: "E",
    text: "Almost-Famous Day: sign your name extra fancy on one ordinary note and bow to nobody.",
    scores: { format: 5, charm: 4, originality: 3, nameDoable: 4, lands: 4 },
  },
  {
    family: "E",
    text: "Second-Chance Song Day: replay the song you skipped yesterday and give it the full chorus.",
    scores: { format: 5, charm: 3, originality: 3, nameDoable: 5, lands: 4 },
  },
  {
    family: "E",
    text: "Crumb Amnesty Day: eat the last bite over the sink like royalty and forgive the crumbs their escape.",
    scores: { format: 5, charm: 4, originality: 3, nameDoable: 4, lands: 4 },
  },
];

function weightedScore(candidate: Candidate): number {
  return AXES.reduce(
    (sum, axis) => sum + candidate.scores[axis] * WEIGHTS[axis],
    0,
  );
}

// Pairwise comparison in published judge order: the first axis where the
// two holidays differ decides, unless a later axis differs by much more
// (a gap of 2 or more the other way), which then takes the pair instead.
function beats(a: Candidate, b: Candidate): boolean {
  for (let i = 0; i < AXES.length; i++) {
    const axis = AXES[i];
    const diff = a.scores[axis] - b.scores[axis];
    if (diff === 0) continue;
    const provisional = diff > 0;
    for (let j = i + 1; j < AXES.length; j++) {
      const later = a.scores[AXES[j]] - b.scores[AXES[j]];
      if (provisional && later <= -2) return false;
      if (!provisional && later >= 2) return true;
    }
    return provisional;
  }
  // Identical on every axis: the shorter text lands with less filler.
  return a.text.length < b.text.length;
}

function rankCandidates(candidates: Candidate[]): Candidate[] {
  return [...candidates].sort((a, b) => {
    const byScore = weightedScore(b) - weightedScore(a);
    if (byScore !== 0) return byScore;
    return a.text.length - b.text.length;
  });
}

function tournamentWinner(finalists: Candidate[]): Candidate {
  let best = finalists[0];
  let bestWins = -1;
  for (const candidate of finalists) {
    const wins = finalists.filter(
      (other) => other !== candidate && beats(candidate, other),
    ).length;
    if (
      wins > bestWins ||
      (wins === bestWins && weightedScore(candidate) > weightedScore(best))
    ) {
      best = candidate;
      bestWins = wins;
    }
  }
  return best;
}

// Three compression passes over the tournament winner. The scene stays
// the same — one march, one wave, furniture as the crowd — while filler
// ("down your hallway", "pass by") is cut. The final pick is the shortest
// version still inside the 90-130 character target band, because the
// brief rewards landing at once with no filler, not length for its sake.
const COMPRESSIONS: string[] = [
  "Hallway Parade Day: march down your hallway once, waving at all the furniture like it came out just to see you pass by.",
  "Hallway Parade Day: march past your furniture once, waving like it all came out just to see you.",
  "Hallway Parade Day: march past the furniture, waving like it came out to see you.",
];

function pickFinal(versions: string[]): string {
  const inBand = versions.filter((v) => v.length >= 90 && v.length <= 130);
  const pool = inBand.length > 0 ? inBand : versions;
  return [...pool].sort((a, b) => a.length - b.length)[0];
}

function selfCheck(entry: string): void {
  const problems: string[] = [];
  if (entry.length < 1 || entry.length > 140) {
    problems.push(`length ${entry.length} outside gate 1-140`);
  }
  if (entry.trim().length === 0) problems.push("entry is only white space");
  if (entry.includes("\n")) problems.push("entry is not one line");
  const [name, celebration] = entry.split(": ");
  if (!name || !name.endsWith("Day")) problems.push("missing holiday name");
  if (!celebration || celebration.split(" ").length < 5) {
    problems.push("missing one-line way to celebrate");
  }
  if (problems.length > 0) {
    throw new Error(`self-check failed: ${problems.join("; ")}`);
  }
}

function main(): void {
  const ranked = rankCandidates(CANDIDATES);
  const finalists = ranked.slice(0, 5);
  const winner = tournamentWinner(finalists);

  // The compression passes were written for the tournament winner; if a
  // future edit changes the scores so another holiday wins, fail loudly
  // instead of silently shipping a line the tournament did not choose.
  if (!COMPRESSIONS.some((version) => version === winner.text)) {
    throw new Error(`tournament winner has no compression pass: ${winner.text}`);
  }

  const entry = pickFinal(COMPRESSIONS);
  selfCheck(entry);

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), entry, "utf8");
  console.log(entry);
  console.log(`chars=${entry.length} words=${entry.split(" ").length}`);
}

main();
