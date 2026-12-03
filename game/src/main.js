// Ghost Letters: find the letters nobody pronounces. This module boots the
// game, wires the buttons, and keeps the board, the heads-up display, and the
// feedback line in step after every tap.

import { createRun, tapLetter, giveUpWord, advanceWord, currentWord } from "./game-state.js";
import {
  renderTiles,
  renderHud,
  renderProgressDots,
  renderAlphabetStrip,
  renderClue,
  renderExampleWord,
} from "./render-board.js";
import { showStartScreen, showPlayScreen, showEndScreen, feedbackForEvent, showFeedback } from "./screens.js";
import { playSceneRun, endSceneRun, hardSceneRun } from "./shot-scenes.js";

let run = null;
let advanceTimer = null;

function refreshBoard() {
  renderTiles(run, handleTap);
  renderHud(run);
  renderProgressDots(run);
  renderAlphabetStrip(run);
  renderClue(run);
}

function handleTap(index) {
  tapLetter(run, index);
  refreshBoard();
  showFeedback(feedbackForEvent(run, currentWord(run)), run.lastEvent?.kind);
  if (run.runFinished) {
    advanceTimer = setTimeout(() => showEndScreen(run), 1400);
  } else if (run.wordFinished) {
    advanceTimer = setTimeout(nextWord, 1300);
  }
}

function handleGiveUp() {
  giveUpWord(run);
  refreshBoard();
  showFeedback(feedbackForEvent(run, currentWord(run)), "gave-up");
  advanceTimer = setTimeout(nextWord, 1600);
}

function nextWord() {
  advanceWord(run);
  if (run.runFinished) {
    showEndScreen(run);
    return;
  }
  refreshBoard();
  showFeedback("Tap a letter you think nobody pronounces.", "plain");
}

function startRun() {
  clearTimeout(advanceTimer);
  run = createRun();
  showPlayScreen();
  refreshBoard();
  showFeedback("Tap a letter you think nobody pronounces.", "plain");
}

function bootGame() {
  renderExampleWord();
  document.getElementById("btn-play").addEventListener("click", startRun);
  document.getElementById("btn-again").addEventListener("click", startRun);
  document.getElementById("btn-give-up").addEventListener("click", handleGiveUp);
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "play") {
    run = playSceneRun();
    showPlayScreen();
    refreshBoard();
    showFeedback(feedbackForEvent(run, currentWord(run)), "ghost");
  } else if (shot === "hard") {
    run = hardSceneRun();
    showPlayScreen();
    refreshBoard();
    showFeedback(feedbackForEvent(run, currentWord(run)), "ghost");
  } else if (shot === "end") {
    run = endSceneRun();
    showEndScreen(run);
  } else {
    showStartScreen();
  }
}

bootGame();
