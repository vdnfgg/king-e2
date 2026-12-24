import "./style.css";
import "@fontsource/jetbrains-mono/400.css";
import type { OpeningTree } from "./types";

const form = document.querySelector<HTMLFormElement>("#move-form")!;
const input = document.querySelector<HTMLInputElement>("#move-input")!;
const gameState = document.querySelector<HTMLParagraphElement>("#game-state")!;
const moveDisplay = document.querySelector<HTMLOListElement>("#move-display")!;


// @ts-expect-error kept for reference
// This is for a short, one answer quiz maybe...
function _generate_line(node: OpeningTree, path: string[] = []): string[] {
  const keys = Object.keys(node);

  if (keys.length === 0) {
    return path;
  }

  const move = keys[Math.floor(Math.random() * keys.length)];

  return _generate_line(node[move], [...path, move]);
}

// Returns a random move as a string or undefined if no moves are possible
function getRandomMove(node: OpeningTree): string | undefined {
  const keys = Object.keys(node);
  if (keys.length === 0) return undefined;

  return keys[Math.floor(Math.random() * keys.length)];
}

// Add move to the displayed list of moves
function appendMove(playerMove: string, aiMove?: string): void {
  const li = document.createElement("li");
  li.textContent = aiMove ? `${playerMove} ${aiMove}` : playerMove;
  moveDisplay.appendChild(li);
}

// Clean
// Progress the tree / move deeper on a branch
function progress(node: OpeningTree, move: string): OpeningTree | undefined {
  return Object.hasOwn(node, move) ? node[move] : undefined;
}


// Actual game below


let currentNode: OpeningTree = {};
let gameFinished = false;


function finishGame(message: string): void {
  gameState.textContent = message;
  input.value = "";
  input.disabled = true;
  gameFinished = true;
}


// Load openings with error handling
try {
  const res = await fetch(`${import.meta.env.BASE_URL}openings.json`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${res.url}`);
  }
  currentNode = (await res.json()) as OpeningTree;
} catch (error) {
  console.error(error);
  finishGame("Failed to load openings.");
}


// @ts-expect-error kept for reference
function _display_moves(moves: string[]):string {
  let result: string[] = [];
  for (let i = 0; i < moves.length; i++) {
    if (i % 2 === 0) {
      let num = (i / 2) + 1;
      result.push(num + ". " + moves[i])
    } else {
      result.push(" " + moves[i])
    }
  }
  return result.join(" ");
}


form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (gameFinished) return;

  const move = input.value.trim();
  if (!move) return;

  const afterPlayer = progress(currentNode, move);
  if (!afterPlayer) {
    gameState.textContent = "Wrong, try again.";
    input.select();
    return;
  }

  gameState.textContent = "";
  currentNode = afterPlayer;

  const aiMove = getRandomMove(currentNode);
  if (!aiMove) {
    appendMove(move);
    finishGame("U won gj");
    return;
  }

  const afterAi = progress(currentNode, aiMove);
  appendMove(move, aiMove);
  input.value = "";

  if (!afterAi || Object.keys(afterAi).length === 0) {
    finishGame("U won gj");
    return;
  }

  currentNode = afterAi;
  input.focus();
});
