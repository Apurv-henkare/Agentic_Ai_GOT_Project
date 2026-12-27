# Decisions log

Each entry records what was decided, why, and when. Newest last.

---

### D1 · 20 Dec 2026 · Build the project in one day

**Decision:** Build, test locally, and deploy the whole app on 20 December, ahead of the course checkpoint (22 Dec) and final deadline (24 Dec).
**Why:** Leaves buffer time for fixes before the deadlines.

### D2 · 20 Dec 2026 · Stack: Next.js + Supabase + Vercel + OpenRouter

**Decision:** Next.js (TypeScript) for both front end and back end (API routes on Node.js), Tailwind for styling, Zod for validation, Supabase for Postgres and Auth, Vercel for hosting, OpenRouter for LLM calls.
**Why:** One language and one project for front end and back end; Supabase gives database and login in one service; Vercel deploys Next.js from GitHub with no setup; OpenRouter was named in the course.
**Rejected:** Spring Boot or Express as a separate back end (two projects, more setup, harder free hosting). Cloudflare hosting (needs an adapter, and reading prompt files from disk is harder there).

### D3 · 20 Dec 2026 · Authentication and authorization are required

**Decision:** Users must log in (Supabase Auth, email and password). Each user sees only their own runs, enforced in API routes and by Row Level Security. Rate limit of 5 runs per user per hour, one running run at a time.
**Why:** Required for the project. The rate limit also protects the OpenRouter budget, since one run costs 7 LLM calls.
**Rejected for v1:** Google login (needs extra OAuth setup), admin role.

### D4 · 20 Dec 2026 · Course materials are not published

**Decision:** The professor's slide deck and asset pack are kept locally and listed in `.gitignore`. They are not part of the repository or its history. Agent profiles needed by the app are kept as text in `prompts/`.
**Why:** Course materials are not ours to publish in a public repository.

### D5 · 20 Dec 2026 · One-shot agents, no retries

**Decision:** Each of the 7 agents is called exactly once per run. No automatic retry. Each call times out after 90 seconds.
**Why:** Matches the course protocol (each agent alone, one output). Keeps the audit simple: every stored output is the one answer the agent gave. A user who wants another try starts a new run.

### D6 · 20 Dec 2026 · Agents answer in JSON, validated with Zod

**Decision:** Each agent is told to answer with one JSON object in the required format. The server parses and validates it; anything invalid is a failure with a stated reason.
**Why:** The required formats (position, 3 points, closing ≤ 120 words; verdict, principle, ≥ 2 reasons) become checkable in code, which makes "a failure looks like a failure" enforceable.

### D7 · 20 Dec 2026 · If an advocate fails, judges do not run

**Decision:** Judges run only when all 4 advocates succeeded. Otherwise the run is `failed` and judges are marked `skipped`.
**Why:** The protocol gives every judge all four arguments. A judge ruling on three arguments would be a different, unfair trial.

### D8 · 20 Dec 2026 · Background run with polling

**Decision:** `POST /api/runs` answers at once with a run id and continues the run with Next.js `after()`. The run page polls `GET /api/runs/:id` every 2 seconds.
**Why:** A run takes about 30–90 seconds. Polling lets the page show live progress for each agent instead of a blank wait.

### D9 · 20 Dec 2026 · No mock mode; missing key is a clear error

**Decision:** The app has no mock or fake answers. While `OPENROUTER_API_KEY` is empty, everything else works (login, charge sheet, history), and starting a run returns `503` "The AI service is not set up yet." without creating a run. The key will be added when it arrives.
**Why:** The app must only ever show real model answers. A missing key is a failure and must look like one.
**Testing:** Validation and failure handling are checked by unit tests with sample answers kept in `tests/`. The full flow is tested end to end once the key is set.
**Replaces:** An earlier draft with a `MOCK_AI` switch, dropped the same day.

### D10 · 20 Dec 2026 · Email confirmation turned off

**Decision:** In Supabase (Authentication → Sign In / Providers), "Confirm email" is off. A new user is signed in right after sign-up.
**Why:** The free plan's built-in email sender allows only a few emails per hour, which would block testing sign-up with several accounts.
**Revisit:** Turn it back on, with a custom email sender, if the app is used beyond the course.

### D11 · 20 Dec 2026 · Tolerate one code fence and extra keys in model answers

**Decision:** Before parsing, one surrounding ```json code fence is removed. Extra keys in an answer are ignored and dropped. Any other text around the JSON, a missing key, or a broken rule is still a failure.
**Why:** Many models wrap JSON in a code fence or add a harmless field even when told not to. Failing on that would hide good answers without making the result more honest. The verdict words, point count, word limit and required keys stay strict.

### D12 · 20 Dec 2026 · Courtroom look, original emblems

**Decision:** A dark "court record" design: iron black, parchment text, steel blue for the defence, blood red for the prosecution, dull gold for the bench. Cinzel for headings and EB Garamond for text, loaded with `next/font` (no new npm dependency). Emblems (scales, sword, broken crown, wax seals) are simple SVGs drawn for this project.
**Why:** The user asked for a look that feels made by a person and fits the story. No show artwork, logos or house sigils are used, to stay clear of copyright.

### D13 · 20 Dec 2026 · `GET /api/status` and stale runs

**Decision:** Added `GET /api/status` (signed-in only) so the home page can say "The AI service is not set up yet" before the user presses start. A run still `running` 10 minutes after it began is ended as `failed` when it is next read, and does not block new runs.
**Why:** `after()` work can be cut off if the server stops. Without this, a run could look like it is working forever and block the user.

### D14 · 20 Dec 2026 · Charge sheet is entered as text, no file upload

**Decision:** The user submits the charge sheet through the text boxes on the home page, pre-filled with the official sheet from the asset pack. Editing is optional. There is no file upload.
**Why:** The definition of done asks that "the user submits a charge sheet in the agreed format" and does not say how. Fixed text boxes keep the format agreed (the same 8 sections, checked field by field) and avoid file-type and layout errors.

### D15 · 20 Dec 2026 · Folders split into front end, back end and shared

**Decision:** Code is grouped by part of the app, matching the course deck's "web application in one picture" (slide 9): `src/frontend/` (browser), `src/backend/` (server only: tribunal, llm, database, auth), `src/shared/` (types and validation used by both). `src/app/` keeps only Next.js routing and stays thin. Each folder has a README. A lint rule stops the front end from importing the back end.
**Why:** Asked for by the user so that anyone opening the repository can see at once which code runs where. Next.js keeps front and back end in one project, so the split is made by folders rather than by two separate apps.
**Replaces:** The default `src/lib`, `src/components`, `src/types` layout from the first build.

### D16 · 21 Dec 2026 · Coding agent: Claude Code

**Decision:** The project is built with Claude Code as the coding agent, with the course instructor's permission. The context file is `CLAUDE.md`.
**Why:** The course rules name OpenCode as the coding agent. A rebuild with OpenCode was tried and stopped because its free models reached their usage limit, and the instructor allowed Claude Code instead.

### D17 · 21 Dec 2026 · One context file: CLAUDE.md

**Decision:** `AGENTS.md` is removed. `CLAUDE.md` is the only context file. `next.config.ts` sets `agentRules: false` and `experimental.agentUpgrade: false`, so `next dev` no longer writes its own `AGENTS.md`. The one useful note from that file (this Next.js version has breaking changes; read `node_modules/next/dist/docs/`) is already in `CLAUDE.md`.
**Why:** Claude Code reads `CLAUDE.md`. A second file that only pointed to the first one made it less clear which file is the context file.

### D18 · 25 Dec 2026 · Animated look with original art

**Decision:** The pages get a drawn night scene, falling snow and embers, torchlight on titles, an emblem for each of the 7 roles, a glow on the card of an agent that is working, and a wax-seal stamp when a verdict arrives. Everything is CSS and small inline SVG, with no new package and no image files. The layout is tuned for phone, tablet and laptop. Movement is off for people whose device asks for reduced motion.
**Why:** The user asked for a stronger Game of Thrones feeling, and for the app to stay fast and responsive.
**Rejected:** Character pictures from the internet. Photos and artwork from the show are copyrighted, and the app and repository are public (see D12).

### D19 · 25 Dec 2026 · Agents answer in short, plain English

**Decision:** Both format files in `prompts/formats/` end with a "Writing style" section: everyday words, short sentences, and a target length in words for each field. It goes to all 4 advocates and all 3 judges. The profiles, the charge sheet and the required keys and rules are unchanged. The length is a request to the model, not a check: a longer answer is still valid.
**Why:** The first real run worked, but the 7 answers added up to about 4,100 words in heavy language, which was too much to read and compare.

### D20 · 25 Dec 2026 · Long parts of each answer open with Read more

**Decision:** A judge's card shows the verdict and main rule; a lawyer's card shows the position. The rest opens with **Read more** on that card. Nothing is shortened or removed, and a failure reason is never folded away. SPEC 12.2 and 12.3 are updated.
**Why:** The user found the page too long. Folding lets a reader compare the 3 verdicts and 4 positions first, then open what they want.

### D21 · 25 Dec 2026 · Read more opens a book

**Decision:** **Read more** opens the answer as a book with one short part per page (each reason or point, the best argument against with its reply, the doubt, and the closing). Pages turn with Back and Next, the arrow keys or a swipe. It is a native `<dialog>` with no new package. All the text is still there.
**Why:** The user found the opened card unpleasant to read, because the whole answer appeared at once in a narrow column.
**Replaces:** The fold-out part of D20. What each card shows first is unchanged.

### D22 · 26 Dec 2026 · Two versions: one LLM, or 7 different LLMs

**Decision:** The app offers version 1 (one LLM plays all 7) and version 2 (7 different LLMs, from 7 companies). The user picks with one of two start buttons. The version is stored on the run and the LLM on each output, and every card names its LLM. Migration `002_versions.sql` adds the columns; older runs become version 1. Hard rule 11 ("same model for all 7 calls") is replaced.
**Why:** The instructor asked for both versions in the same repository and the same deployed app, with everything else the same.
**How the 7 were picked:** Each was tried with the real Tyrion prompt. With the first settings, `mistral-5-flash` and `glm-5.3-flash` spent all 8,000 tokens on reasoning and returned an empty answer. With low reasoning effort Mistral gave valid answers; GLM broke the "exactly 3 points" rule twice, so `llama-4-maverick` took its place.
**Changed for both versions:** The answer limit goes from 2,500 to 8,000 tokens, and every call asks for low reasoning effort, so the settings stay equal. Two of the 7 needed more than 2,500 tokens in the first test.

### D23 · 26 Dec 2026 · Send the answer shape with every call

**Decision:** Each call sends its answer shape as a JSON schema (structured output), the same way in both versions. There are still no retries, and the Zod checks are unchanged: they decide whether an answer is valid.
**Why:** A version 1 trial failed in the app. `claude-haiku-5.5`, as Grey Worm, closed its answer after 3 points and left out the last three parts. An earlier test run failed on the same LLM. With the shape sent, the same prompt gave 30 valid answers out of 30.

### D24 · 27 Dec 2026 · A normal website, with a suggestion to try the other version

**Decision:** The site stays a normal website with cards. **Read more** opens in place again, and the pop-up book is gone. When a trial ends, a box under the verdicts offers the same case in the other version, or lists both sets of verdicts, one row per judge and never totalled.
**Why:** The user tried the whole site as an open book, on the branch `feature/book-site`, and decided the idea was bad. That branch is kept as a record and is not merged; its own D24 to D26 apply only there. They had also noticed that nothing told a reader to try the other version.
**Replaces:** D21. Read more works as in D20.

### D25 · 27 Dec 2026 · No hourly limit on runs

**Decision:** The limit of 5 runs per user per hour (D3) is removed, with its setting `RUNS_PER_HOUR`. A user can still have only one run in progress.
**Why:** The user hit the limit while testing, and expects almost nobody else to use the site. The course does not ask for a limit.
**Risk accepted:** Anyone who creates an account can use the AI budget. The OpenRouter key stops at $5 in total.

### D26 · 27 Dec 2026 · Three named points instead of a list

**Decision:** An advocate's 3 points are asked for as `first`, `second` and `third`, not as a list. The rule is still exactly 3 points: a missing or an extra one fails the answer and is never dropped or filled in. The app stores and shows them as before. Both versions use it.
**Why:** A version 1 trial failed because Grey Worm (`claude-haiku-5.5`) wrote a good answer with 4 points. The answer shape said "a list" and could not say how long. Named places leave no room for a fourth.
**Rejected:** Keeping the first 3 of 4 points (that changes what the advocate said), and retrying (D5: each agent is called once).

### D27 · 27 Dec 2026 · Read more opens the small book again

**Decision:** **Read more** opens the pop-up book of D21 again. The rest of D24 stays: a normal website, with the box that suggests the other version.
**Why:** D24 removed two things, but the user only meant the website as a book. Opened in place, an answer became one long narrow column, which is what the small book was made to avoid.

### D28 · 27 Dec 2026 · A loading screen while a trial runs

**Decision:** While a run is in progress, the page shows only a loading screen. When the run ends, the whole page fades in. Before, each answer appeared in its card as it arrived.
**Why:** The user wanted to see that the trial is working, and to get the results in one go instead of a page that keeps changing.
**Kept honest:** The progress is the stored state of the 7 calls, not a timer. A failed run ends the loading screen too and shows its reason.
