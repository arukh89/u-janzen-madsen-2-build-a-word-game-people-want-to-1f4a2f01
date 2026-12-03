// The three screens a player sees: start (rules, controls, and the twist in the
// wordplay), play, and the end-of-run report. Feedback lines live here too, so
// every tap answers in plain words what just happened and why.

import { accuracyPercent, gradeForRun, WORDS_PER_RUN } from "./game-state.js";
import { spokenFormOf } from "./word-bank.js";

const SCREEN_IDS = ["screen-start", "screen-play", "screen-end"];

export function showScreen(id) {
  for (const screenId of SCREEN_IDS) {
    document.getElementById(screenId).hidden = screenId !== id;
  }
}

export function showStartScreen() {
  showScreen("screen-start");
}

export function showPlayScreen() {
  showScreen("screen-play");
}

export function showEndScreen(run) {
  const grade = gradeForRun(run);
  document.getElementById("end-grade").textContent = grade.title;
  document.getElementById("end-line").textContent = grade.line;
  document.getElementById("end-score").textContent = String(run.score);
  document.getElementById("end-words").textContent =
    `${run.wordsCleared}/${WORDS_PER_RUN}`;
  document.getElementById("end-accuracy").textContent = `${accuracyPercent(run)}%`;
  document.getElementById("end-streak").textContent = `×${run.bestStreak}`;
  document.getElementById("end-letters").textContent =
    `${run.banishedLetters.size} of 26 ghost letters banished`;
  const list = document.getElementById("end-word-list");
  list.replaceChildren();
  for (const entry of run.words.slice(0, run.wordIndex + (run.runFinished ? 1 : 0))) {
    const item = document.createElement("li");
    item.textContent = `${entry.word} — said ${spokenFormOf(entry)}`;
    list.append(item);
  }
  showScreen("screen-end");
}

export function feedbackForEvent(run, entry) {
  const event = run.lastEvent;
  if (!event) return "Tap a letter you think nobody pronounces.";
  switch (event.kind) {
    case "ghost":
      return `Banished! The ${event.letter} in ${event.word} is silent. +${event.points}`;
    case "word-cleared":
      return `Word cleared: ${event.word} is said ${spokenFormOf(entry)}. Bonus +${event.bonus}`;
    case "alive":
      return `That ${event.letter} is alive: you can hear it in ${event.word}. One heart lost.`;
    case "gave-up":
      return `The ghosts were hiding here: ${event.word} is said ${spokenFormOf(entry)}.`;
    case "out-of-hearts":
      return `Out of hearts. The ${event.letter} in ${event.word} was pronounced after all.`;
    default:
      return "Tap a letter you think nobody pronounces.";
  }
}

export function showFeedback(text, kind) {
  const line = document.getElementById("feedback");
  line.textContent = text;
  line.className = `feedback feedback-${kind ?? "plain"}`;
}
