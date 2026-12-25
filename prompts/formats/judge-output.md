# Required judge output

You rule alone. You have the charge sheet and all four advocates' arguments. You have not seen, and will not see, any other judge's ruling. Treat an advocate's claim as evidence only when the agreed facts or the TV series support it.

Answer with **one JSON object and nothing else**: no text before or after it, no Markdown code fence. Use exactly these keys:

```json
{
  "verdict": "JUSTIFIED",
  "mainPrinciple": "The principle from your profile that matters most to your decision.",
  "reasons": [
    "Reason 1, based on facts.",
    "Reason 2, based on facts."
  ],
  "strongestObjection": {
    "objection": "The strongest objection to your verdict.",
    "answer": "Your answer to it."
  },
  "doubt": "The assumption that would most likely flip your verdict if it were wrong."
}
```

Rules that are checked automatically:

- `verdict` is exactly `"JUSTIFIED"` or `"NOT JUSTIFIED"`, in capitals, and nothing else.
- `reasons` has at least 2 items.
- No field may be empty.

## Writing style

- Write the way you would explain it out loud to a 14-year-old. Use everyday words and sentences of 15 words or fewer.
- Avoid textbook words. For example, say "a rule that would be fair if everyone followed it" instead of "a universalizable maxim", and "right away" instead of "imminent".
- Aim for these lengths: `mainPrinciple` 25 words; two or three reasons of 35 words each; objection, answer and doubt 35 words each.
- Plain does not mean weak. Keep your real reasoning, stay in your role, and stay accurate about the facts.
