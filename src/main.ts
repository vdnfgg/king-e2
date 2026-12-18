import "./style.css";
import "@fontsource/jetbrains-mono/400.css";
import type { OpeningTree } from "./types";

const form = document.querySelector<HTMLFormElement>("#move-form")!;
const input = document.querySelector<HTMLInputElement>("#move-input")!;

const gameState = document.querySelector<HTMLParagraphElement>("#game-state")!;
const move_display = document.querySelector<HTMLOListElement>("#move-display")!;

let moves: string[] = [];

const res = await fetch(`${import.meta.env.BASE_URL}openings.json`);
if (!res.ok) {
  throw new Error(`HTTP ${res.status} dla ${res.url}`);
}
let currentNode = await res.json();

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

function get_random_move(node: OpeningTree): string | undefined {
  const keys = Object.keys(node);
  if (keys.length === 0) {
    return undefined;
  }

  return keys[Math.floor(Math.random() * keys.length)];
}

function progress(node: OpeningTree, move: string): OpeningTree | undefined {
  if (Object.hasOwn(node, move)) {
    return node[move];
  }
  return undefined;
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
  // Doesn't reload the page on form submit
  event.preventDefault();

  const move = input.value.trim();
  let nextNode = progress(currentNode, move);

  if (nextNode) {
    currentNode = nextNode;
    moves.push(move);
  } else {
    gameState.textContent = "Wrong, try again.";
    return;
  }

  const move_ai = get_random_move(currentNode);
  if (move_ai) {
    moves.push(move_ai);
  } else {
    // If there are not moves the one played by the prpgram
    gameState.textContent = "U won gj";
    moves.push(move_ai);
    return;
  }

  nextNode = progress(currentNode, move_ai);
  if (nextNode) {
    currentNode = nextNode;
  } else {
    // If program cannot play more moves / line ends
    gameState.textContent = "U won gj"
    return;
  }

  move_display.innerHTML += `<li>${move} ${move_ai}</li>`;

  input.value = "";
  input.focus();
});
