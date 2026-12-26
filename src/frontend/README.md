# frontend: what the user sees (runs in the browser)

| Path | What it is |
|---|---|
| `components/SiteLinks.tsx` | The site links on the contents page: New trial, My trials, Log out |
| `components/Emblems.tsx` | Original SVG emblems: one for each of the 7 roles, the scales, the wax seals |
| `components/OpenBook.tsx` | The open book every page is written in: two facing pages (one at a time on a phone), contents page, Back and Next, arrow keys, swipe |
| `components/Cast.tsx` | A group of participants with their emblems |
| `components/Scene.tsx` | The night scene on the home and login pages |
| `components/Backdrop.tsx` | Falling snow and embers behind every page |
| `forms/LoginForm.tsx` | Log in and create account |
| `forms/ChargeSheetForm.tsx` | The home book: the case, the two start buttons, who takes part, the case details (pre-filled) |
| `views/LoginBook.tsx` | The login page as a book |
| `views/RunView.tsx` | One trial as a book: live progress, 3 verdicts side by side, then a full opening for each judge and lawyer |
| `views/LastPage.tsx` | The last page of a trial: try the other version, or compare both |
| `views/RunList.tsx` | "My trials": past runs, newest first |
| `turnPage.tsx` | Turns the page: inside a book, and from one address to another |
| `startRun.ts` | Asks the API to start a run; used by the home page and the last page |
| `runSummary.ts` | The shape of one run in `GET /api/runs` |
| `supabaseBrowser.ts` | Supabase client for the browser (login and logout only, public key) |

Rules: no secret keys here, and no imports from `@/backend` (lint enforces this). Data comes only from the API.
