import "./style.css";
import "@fontsource/jetbrains-mono/400.css";
import type { OpeningTree } from "./types";

const form = document.querySelector<HTMLFormElement>("#move-form")!;
const input = document.querySelector<HTMLInputElement>("#move-input")!;

const gameState = document.querySelector<HTMLParagraphElement>("#game-state")!;
gameState.textContent = "Pending...";

const infoP = document.querySelector<HTMLParagraphElement>("#live-info")!;

// @ts-expect-error kept for reference
async function fetch_data(): Promise<OpeningTree> {
  const response = await fetch("/openings.json");
  return await response.json();
}

const res = await fetch(`${import.meta.env.BASE_URL}openings.json`);
if (!res.ok) {
  throw new Error(`HTTP ${res.status} dla ${res.url}`);
}
let currentNode = await res.json();


// let currentNode: OpeningTree = await fetch_data();

// @ts-expect-error kept for reference
// This is for a short, one answer quiz maybe...
function generate_line(node: OpeningTree, path: string[] = []): string[] {
  const keys = Object.keys(node);

  if (keys.length == 0) {
    return path;
  }

  let move = keys[Math.floor(Math.random() * keys.length)];

  return generate_line(node[move], [...path, move]);
}

function get_random_move(node: OpeningTree): string | undefined {
  const keys = Object.keys(node);
  if (keys.length == 0) {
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

form.addEventListener("submit", (event) => {
  // Doesn't reload the page on form submit
  event.preventDefault();

  let move = input.value.trim();
  let nextNode = progress(currentNode, move);

  if (!nextNode) {
    gameState.textContent = "Wrong, try again.";
    return;
  }
  currentNode = nextNode;

  let move_ai = get_random_move(currentNode);
  if (!move_ai) {
    gameState.textContent = "U won gj";
    infoP.textContent += move;
    return;
  }
  nextNode = progress(currentNode, move_ai);

  if (!nextNode) {
    gameState.textContent = "U won gj";
    infoP.textContent += move + " " + move_ai;
    return;
  }
  currentNode = nextNode;

  infoP.textContent += move + " " + move_ai + " | ";

  input.value = "";
  input.focus();
});
