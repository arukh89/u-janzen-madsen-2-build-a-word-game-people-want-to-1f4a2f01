// The rules of a run: twelve words (four per tier), three hearts, and a streak
// that rewards finding ghosts without a mistake. Pure logic, no rendering, so
// the same functions drive the live game and the screenshot scenes.

import { wordsForTier } from "./word-bank.js";

export const WORDS_PER_RUN = 12;
export const HEARTS_PER_RUN = 3;
export const POINTS_PER_GHOST = 100;
export const POINTS_PER_WORD = 250;
export const POINTS_PER_STREAK_STEP = 50;

export function shuffledCopy(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function dealRunWords(random = Math.random) {
  const perTier = WORDS_PER_RUN / 3;
  return [1, 2, 3].flatMap((tier) => shuffledCopy(wordsForTier(tier), random).slice(0, perTier));
}

export function createRun(random = Math.random) {
  return {
    words: dealRunWords(random),
    wordIndex: 0,
    hearts: HEARTS_PER_RUN,
    score: 0,
    streak: 0,
    bestStreak: 0,
    taps: 0,
    ghostTaps: 0,
    wordsCleared: 0,
    banishedLetters: new Set(),
    foundGhosts: new Set(),
    aliveLetters: new Set(),
    wordFinished: false,
    runFinished: false,
    lastEvent: null,
  };
}

export function currentWord(run) {
  return run.words[run.wordIndex];
}

export function ghostsLeft(run) {
  return currentWord(run).silent.filter((index) => !run.foundGhosts.has(index)).length;
}

export function tapLetter(run, index) {
  if (run.wordFinished || run.runFinished) return run.lastEvent;
  if (run.foundGhosts.has(index) || run.aliveLetters.has(index)) return run.lastEvent;
  const entry = currentWord(run);
  const letter = entry.word[index];
  run.taps += 1;
  if (entry.silent.includes(index)) {
    run.foundGhosts.add(index);
    run.banishedLetters.add(letter);
    run.ghostTaps += 1;
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const points = POINTS_PER_GHOST + POINTS_PER_STREAK_STEP * (run.streak - 1);
    run.score += points;
    run.lastEvent = { kind: "ghost", letter, index, points, word: entry.word };
    if (ghostsLeft(run) === 0) finishWord(run, true);
  } else {
    run.aliveLetters.add(index);
    run.hearts -= 1;
    run.streak = 0;
    run.lastEvent = { kind: "alive", letter, index, points: 0, word: entry.word };
    if (run.hearts <= 0) {
      run.runFinished = true;
      run.lastEvent = { kind: "out-of-hearts", letter, index, points: 0, word: entry.word };
    }
  }
  return run.lastEvent;
}

export function giveUpWord(run) {
  if (run.wordFinished || run.runFinished) return run.lastEvent;
  const entry = currentWord(run);
  for (const index of entry.silent) {
    run.foundGhosts.add(index);
    run.banishedLetters.add(entry.word[index]);
  }
  run.streak = 0;
  run.lastEvent = { kind: "gave-up", word: entry.word, points: 0 };
  finishWord(run, false);
  return run.lastEvent;
}

function finishWord(run, clearedByPlayer) {
  run.wordFinished = true;
  if (clearedByPlayer) {
    run.wordsCleared += 1;
    const bonus = POINTS_PER_WORD + POINTS_PER_STREAK_STEP * run.streak;
    run.score += bonus;
    run.lastEvent = { ...run.lastEvent, kind: "word-cleared", bonus };
  }
}

export function advanceWord(run) {
  if (run.runFinished) return run;
  run.wordIndex += 1;
  run.foundGhosts = new Set();
  run.aliveLetters = new Set();
  run.wordFinished = false;
  if (run.wordIndex >= run.words.length) run.runFinished = true;
  return run;
}

export function accuracyPercent(run) {
  if (run.taps === 0) return 100;
  return Math.round((run.ghostTaps / run.taps) * 100);
}

export function gradeForRun(run) {
  if (run.wordsCleared === WORDS_PER_RUN && run.hearts === HEARTS_PER_RUN) {
    return { title: "Master Ghost Hunter", line: "Every ghost banished, not a heart lost." };
  }
  if (run.wordsCleared >= 10) {
    return { title: "Ghost Hunter", line: "The haunted dictionary fears you." };
  }
  if (run.wordsCleared >= 7) {
    return { title: "Ghost Spotter", line: "Most ghosts cannot hide from you." };
  }
  if (run.wordsCleared >= 4) {
    return { title: "Ghost Apprentice", line: "You hear more than most spellers." };
  }
  return { title: "Ghost Tourist", line: "The ghosts are still giggling. One more run?" };
}
