// Drawing the play screen: the letter tiles a player taps, the hearts / score /
// streak heads-up display, the progress dots, and the ghost-alphabet strip that
// fills in as letters are banished.

import { currentWord, ghostsLeft, WORDS_PER_RUN } from "./game-state.js";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function renderTiles(run, onTap) {
  const entry = currentWord(run);
  const board = document.getElementById("tiles");
  board.replaceChildren();
  [...entry.word].forEach((letter, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.textContent = letter;
    tile.setAttribute("aria-label", `Letter ${letter}, position ${index + 1}`);
    if (run.foundGhosts.has(index)) {
      tile.classList.add("tile-ghost");
      tile.disabled = true;
      tile.title = "A silent letter: banished";
    } else if (run.aliveLetters.has(index)) {
      tile.classList.add("tile-alive");
      tile.disabled = true;
      tile.title = "This letter is pronounced";
    } else {
      tile.addEventListener("click", () => onTap(index));
    }
    board.append(tile);
  });
}

export function renderHud(run) {
  document.getElementById("hud-word").textContent =
    `Word ${Math.min(run.wordIndex + 1, WORDS_PER_RUN)} of ${WORDS_PER_RUN}`;
  document.getElementById("hud-hearts").textContent =
    "♥".repeat(Math.max(run.hearts, 0)) + "♡".repeat(Math.max(3 - run.hearts, 0));
  document.getElementById("hud-score").textContent = `Score ${run.score}`;
  document.getElementById("hud-streak").textContent =
    run.streak > 1 ? `Streak ×${run.streak}` : "Streak —";
  document.getElementById("hud-ghosts").textContent =
    ghostsLeft(run) === 1 ? "1 ghost hiding" : `${ghostsLeft(run)} ghosts hiding`;
}

export function renderProgressDots(run) {
  const dots = document.getElementById("progress");
  dots.replaceChildren();
  run.words.forEach((_, index) => {
    const dot = document.createElement("span");
    dot.className = "dot";
    if (index < run.wordIndex) dot.classList.add("dot-done");
    if (index === run.wordIndex) dot.classList.add("dot-now");
    dots.append(dot);
  });
}

export function renderAlphabetStrip(run) {
  const strip = document.getElementById("alphabet");
  strip.replaceChildren();
  for (const letter of ALPHABET) {
    const cell = document.createElement("span");
    cell.className = "alpha-cell";
    cell.textContent = letter;
    if (run.banishedLetters.has(letter)) cell.classList.add("alpha-banished");
    strip.append(cell);
  }
  document.getElementById("alphabet-count").textContent =
    `${run.banishedLetters.size} of 26 ghost letters banished`;
}

export function renderClue(run) {
  const entry = currentWord(run);
  document.getElementById("clue").textContent = `Clue: ${entry.clue}`;
}

export function renderExampleWord() {
  // The start screen's worked example: KNIGHT, with its three ghosts already shown.
  const example = document.getElementById("example-tiles");
  example.replaceChildren();
  const ghosts = new Set([0, 3, 4]);
  [..."KNIGHT"].forEach((letter, index) => {
    const tile = document.createElement("span");
    tile.className = ghosts.has(index) ? "tile tile-ghost tile-example" : "tile tile-example";
    tile.textContent = letter;
    example.append(tile);
  });
}
