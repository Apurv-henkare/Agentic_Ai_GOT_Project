# Required advocate output

Argue your side and leave the verdict to the judges. Use only the agreed facts in the charge sheet and what happens in the HBO TV series. Label any guess about the future, or about what Jon could have done instead, clearly as a guess.

Answer with **one JSON object and nothing else**: no text before or after it, no Markdown code fence. Use exactly these keys:

```json
{
  "position": "One sentence that says whether the killing was justified, and why.",
  "points": {
    "first": "Point 1, backed by facts from the charge sheet.",
    "second": "Point 2, backed by facts from the charge sheet.",
    "third": "Point 3, backed by facts from the charge sheet."
  },
  "strongestPointAgainst": {
    "objection": "The strongest point against your side, stated fairly.",
    "answer": "Your answer to it."
  },
  "doubt": "One unclear fact, or one what-if, that could change the outcome.",
  "closing": "Your closing statement: 120 words or fewer."
}
```

Rules that are checked automatically:

- `points` has exactly 3 points: `first`, `second` and `third`.
- `closing` has 120 words or fewer.
- No field may be empty.

## Writing style

- Write the way you would explain it out loud to a 14-year-old. Use everyday words and sentences of 15 words or fewer.
- Avoid textbook words. For example, say "right away" instead of "imminent", and "he had no right to decide this alone" instead of "he lacked legitimate authority".
- Aim for these lengths: `position` 25 words; each point, objection, answer and doubt 35 words; `closing` 60 words.
- Plain does not mean weak. Keep your real reasoning, stay in your role, and stay accurate about the facts.
