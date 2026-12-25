import json
import re
from io import TextIOWrapper
from pathlib import Path

import chess

ROOT = Path(__file__).resolve().parent.parent


def first_conv(file: TextIOWrapper) -> dict[str, str]:
    main_line, output_json = "", {}
    for raw_line in file:
        line = raw_line.strip()

        if line.startswith("1."):
            main_line = line
            full_line = main_line

        elif re.match(r"\d+\.", line):
            full_line = f"{main_line} {line}"

        else:
            continue

        # Deletes stuff like '1.', '2.' from the file and splits it
        moves: list[str] = re.sub(r"\d+\.(?:\.\.)?", " ", full_line).split()

        # Validate moves
        board = chess.Board()
        try:
            for move in moves:
                board.push_san(move)
        except ValueError as e:
            print(f"Invalid notation: {e}")
            print(f"Wrong line: {full_line}")
            continue

        current = output_json
        for move in moves:
            current = current.setdefault(move, {})

    return output_json


if __name__ == "__main__":
    with open(ROOT / "public/data.txt", "r") as f:
        openings = first_conv(f)

    with open(ROOT / "public/openings.json", "w") as f:
        json.dump(openings, f)
