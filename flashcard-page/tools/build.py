#!/usr/bin/env python3
"""Генерира data/cards.js от файловете в flashcards/. Пуска се след всяка промяна на картите."""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
decks = []
for n in (1, 2):
    topics, section = {}, ""
    for line in (root / f"flashcards/sadarzhanie-fizika-{n}.txt").read_text(encoding="utf-8").splitlines():
        m = re.match(r"(\d+)\.\s+(.*)", line)
        if m:
            topics[int(m[1])] = {"title": m[2], "section": section}
        elif line.endswith(":") and line != "Съдържание:":
            section = line[:-1]
    cards = []
    for line in (root / f"flashcards/fizika-{n}.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("#") or not line:
            continue
        _, q, a, tag = line.split("\t")
        topic = int(re.match(r"L(\d+)", tag)[1])
        assert topic in topics, tag
        cards.append({"t": topic, "q": q, "a": a})
    cards.sort(key=lambda c: c["t"])
    decks.append({"id": f"f{n}", "name": f"Физика {n}", "file": f"flashcards/fizika-{n}.txt",
                  "topics": topics, "cards": cards})
    print(f"Физика {n}: {len(cards)} карти")

(root / "data/cards.js").write_text(
    "window.DECKS = " + json.dumps(decks, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8")
