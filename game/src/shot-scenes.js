// Deterministic scenes for the entry's screenshots (?shot=start|play|end), so
// the pictures show real states of the game's own code: the start screen, a
// word mid-hunt with ghosts already banished, and a finished run's report.

import { createRun, tapLetter, giveUpWord, advanceWord } from "./game-state.js";
import { WORD_BANK } from "./word-bank.js";

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function playSceneRun() {
  const run = createRun(seededRandom(7));
  // Clear the first word cleanly, then stand mid-hunt on a later word that
  // hides at least two ghosts: one banished, one alive mistake, one to find.
  for (const index of [...run.words[0].silent]) tapLetter(run, index);
  advanceWord(run);
  const target = run.words.findIndex((entry, i) => i > 0 && entry.silent.length >= 2);
  while (run.wordIndex < target) {
    for (const index of [...run.words[run.wordIndex].silent]) tapLetter(run, index);
    advanceWord(run);
  }
  const entry = run.words[run.wordIndex];
  const aliveIndex = [...entry.word].findIndex((_, i) => !entry.silent.includes(i));
  tapLetter(run, aliveIndex);
  tapLetter(run, entry.silent[0]);
  return run;
}

export function hardSceneRun() {
  // A tier-3 word mid-hunt: the P of PTERODACTYL already banished.
  const run = createRun(seededRandom(3));
  const pterodactyl = WORD_BANK.find((entry) => entry.word === "PTERODACTYL");
  run.wordIndex = 8;
  run.words[run.wordIndex] = pterodactyl;
  run.score = 5400;
  run.streak = 4;
  run.bestStreak = 4;
  for (const letter of ["K", "G", "H", "W", "B", "L"]) run.banishedLetters.add(letter);
  tapLetter(run, 0);
  return run;
}

export function endSceneRun() {
  const run = createRun(seededRandom(11));
  let guard = 0;
  while (!run.runFinished && guard < 40) {
    guard += 1;
    const entry = run.words[run.wordIndex];
    if (run.wordIndex === 5) {
      giveUpWord(run);
    } else {
      for (const index of [...entry.silent]) tapLetter(run, index);
    }
    advanceWord(run);
  }
  return run;
}
