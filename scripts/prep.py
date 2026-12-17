import json
import re
from io import TextIOWrapper


def first_conv(file: TextIOWrapper) -> dict[str, str]:
    main_line, output_json = "", {}
    for line in file:
        if line[0] == "1":
            main_line = line.strip()

        elif line[0] == "5":
            # Full opening (notation from the source file)
            full_line = main_line + " " + line.strip()

            # Deletes stuff like '1.', '2.' from the file and splits it
            moves: list[str] = re.sub(r"\d+\.(?:\.\.)?", " ", full_line).split()

            current = output_json
            for move in moves:
                current = current.setdefault(move, {})

    return output_json


if __name__ == "__main__":
    with open("../public/data.txt", "r") as f:
        openings = first_conv(f)

    with open("../public/openings.json", "w") as f:
        json.dump(openings, f)
