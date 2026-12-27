# frontend: what the user sees (runs in the browser)

| Path | What it is |
|---|---|
| `components/Header.tsx` | Top bar: links, signed-in email, log out |
| `components/Emblems.tsx` | Original SVG emblems: one for each of the 7 roles, the scales, the wax seals |
| `components/Book.tsx` | The book that Read more opens: one part of an answer per page |
| `components/Cast.tsx` | Who takes part: the 4 lawyers and 3 judges with their emblems |
| `components/Scene.tsx` | The night scene on the home and login pages |
| `components/Backdrop.tsx` | Falling snow and embers behind every page |
| `forms/LoginForm.tsx` | Log in and create account |
| `forms/ChargeSheetForm.tsx` | The charge sheet (pre-filled) and the two start buttons, version 1 and version 2 |
| `views/RunView.tsx` | One trial: live progress, 3 verdicts side by side, 4 arguments |
| `views/TrialLoading.tsx` | The loading screen while a trial runs: real progress of the 7 calls |
| `views/WhatNext.tsx` | After a trial: try the other version, or compare both |
| `views/RunList.tsx` | "My trials": past runs, newest first |
| `startRun.ts` | Asks the API to start a run; used by the home page and `WhatNext` |
| `runSummary.ts` | The shape of one run in `GET /api/runs` |
| `supabaseBrowser.ts` | Supabase client for the browser (login and logout only, public key) |

Rules: no secret keys here, and no imports from `@/backend` (lint enforces this). Data comes only from the API.
