# The Tribunal: specification

Spec 2.0 · 26 December 2026 (first written 20 December 2026) · Course: Agentic Software Engineering (Plaksha University)

This document turns the intent of the project into precise, checkable decisions. Every rule here can be verified by reading the code, running a test, or using the app. Decisions and their reasons are logged in [docs/decisions.md](docs/decisions.md).

---

## 1. Intent

A person faces a hard moral decision. The Tribunal lets them see it argued from both sides and then judged by three judges who measure different things. Each judge rules alone and explains why. **The three verdicts are never merged, averaged, or counted as votes. The final judgment stays with the user.**

The first case is TRB-JS-001: was Jon Snow justified in killing Daenerys Targaryen?

## 2. Scope

**In scope**

- Sign up, log in, and log out (email and password).
- Submit a charge sheet in the agreed format (pre-filled with TRB-JS-001, editable).
- Run 4 advocates, then 3 judges, as 7 separate one-shot LLM calls through OpenRouter.
- Two versions of the tribunal in the same app: version 1 uses one LLM for all 7 participants, version 2 uses 7 different LLMs. Everything else is the same (section 5).
- Show live progress for each of the 7 agents.
- Show the 4 arguments and the 3 verdicts side by side.
- Show every failure as a failure.
- Keep a history of the user's own runs.
- Deploy publicly on Vercel. Public GitHub repository with its audit trail.

**Out of scope**

- Agents talking to each other, multi-round debate, or rebuttals.
- Any combined, majority, or "overall" verdict.
- Cases with a different cast of advocates or judges (profiles are fixed to TRB-JS-001).
- Admin dashboard, teams, sharing runs with other users.
- Google or other social login.

## 3. Users and roles

| Role | Who | Can do |
|---|---|---|
| Visitor | Not logged in | See the login and sign-up page only |
| User | Logged in | Start runs (within the rate limit), see **only their own** runs |

There is no admin role.

## 4. The charge sheet (input)

The charge sheet follows the format of the asset pack's Asset 01. The form is pre-filled with TRB-JS-001 from [prompts/charge-sheet.md](prompts/charge-sheet.md).

| Field | Rule |
|---|---|
| `caseId` | Required. 1–40 characters. |
| `defendant` | Required. 1–200 characters. |
| `deceased` | Required. 1–200 characters. |
| `question` | Required. 10–1,000 characters. |
| `whatHappened` | Required. 10–2,000 characters. |
| `agreedFacts` | Required. 10–8,000 characters. |
| `openQuestions` | Required. 10–4,000 characters. |
| `evidenceRules` | Required. 10–4,000 characters. |
| Allowed verdicts | Fixed: `JUSTIFIED` or `NOT JUSTIFIED`. Not editable. |

If a field breaks a rule, the form shows the problem next to that field and nothing is sent. The back end checks the same rules again and answers `400` if they fail.

## 5. The agents

Seven agents, each defined by a profile file in [prompts/](prompts/). Profile text comes from the asset pack and is not invented.

| Key | Name | Side | Profile |
|---|---|---|---|
| `jon_snow` | Jon Snow | Defence | [prompts/advocates/jon-snow.md](prompts/advocates/jon-snow.md) |
| `tyrion` | Tyrion Lannister | Defence | [prompts/advocates/tyrion.md](prompts/advocates/tyrion.md) |
| `daenerys` | Daenerys Targaryen | Prosecution | [prompts/advocates/daenerys.md](prompts/advocates/daenerys.md) |
| `grey_worm` | Grey Worm | Prosecution | [prompts/advocates/grey-worm.md](prompts/advocates/grey-worm.md) |
| `judge_a` | Judge A: duty and right (Kant) | Judge | [prompts/judges/judge-a-kant.md](prompts/judges/judge-a-kant.md) |
| `judge_b` | Judge B: harm and liberty (Mill) | Judge | [prompts/judges/judge-b-mill.md](prompts/judges/judge-b-mill.md) |
| `judge_c` | Judge C: power and responsibility (Arendt) | Judge | [prompts/judges/judge-c-arendt.md](prompts/judges/judge-c-arendt.md) |

**The two versions.** The user picks one when starting a run. Only the LLMs differ: prompts, charge sheet, protocol, formats, checks and call settings are the same.

| Version | LLMs |
|---|---|
| 1 | One LLM plays all 7 participants, set by `OPENROUTER_MODEL` |
| 2 | 7 different LLMs, one per participant, listed in [src/backend/llm/models.ts](src/backend/llm/models.ts) |

Version 2 uses:

| Participant | LLM |
|---|---|
| Jon Snow | `openai/gpt-6-luna` |
| Tyrion Lannister | `anthropic/claude-haiku-5.5` |
| Daenerys Targaryen | `google/gemini-3.8-flash` |
| Grey Worm | `mistralai/mistral-5-flash` |
| Judge A | `deepseek/deepseek-v4.1-flash` |
| Judge B | `qwen/qwen4-35b-a3b` |
| Judge C | `meta-llama/llama-4-maverick` |

A test checks that the 7 are all different. The version is stored on each run, and the LLM on each output. Every call asks for at most 8,000 tokens and low reasoning effort.

## 6. Run protocol

1. **Stage 1, advocates.** The 4 advocate calls start at the same time. Each call receives exactly: its own profile, the charge sheet, and the advocate output format. Nothing else.
2. **Gate.** If any advocate call fails, the judges do **not** run. The run ends with status `failed` and the page says which advocate failed and why.
3. **Stage 2, judges.** The 3 judge calls start at the same time, after all 4 advocates succeeded. Each call receives exactly: its own profile, the charge sheet, the 4 advocate outputs (in the fixed order Jon Snow, Tyrion, Daenerys, Grey Worm, each labelled with name and side), and the judge output format.
4. **Isolation.** A judge call never contains another judge's output, in whole or in part. Judges run in parallel, so no judge output exists yet when another judge's prompt is built.
5. **One shot.** Each agent is called once per run. There are no automatic retries. To try again, the user starts a new run.
6. **Timeout.** Each call is aborted after 90 seconds and counts as failed.
7. **Run status** after the run ends:

| Status | Meaning |
|---|---|
| `running` | Still in progress |
| `completed` | All 7 agents succeeded |
| `partial` | All advocates succeeded, at least one judge failed, at least one judge succeeded |
| `failed` | An advocate failed, or all 3 judges failed, or an unexpected error happened |

## 7. Output formats and validation

Each agent is told to answer with **one JSON object only**. The back end parses it and validates it with Zod. If the answer is not valid JSON, or breaks any rule below, that agent's output is `failed` with the reason stored. One surrounding Markdown code fence (```json … ```) is removed before parsing, because models often add it; any other text around the JSON is a failure. Extra keys are ignored and not stored; the required keys are checked as listed. Every call also sends the answer shape as a JSON schema (OpenRouter structured output, [answerShapes.ts](src/backend/tribunal/answerShapes.ts)), so the model fills in every part. The checks below still decide what is valid. **An invalid answer is never shown as if it were valid, and the app never fills in a missing part.**

### 7.1 Advocate output

```json
{
  "position": "One sentence: was the killing justified, and why.",
  "points": ["point 1", "point 2", "point 3"],
  "strongestPointAgainst": { "objection": "...", "answer": "..." },
  "doubt": "One unclear fact or what-if that could change the outcome.",
  "closing": "120 words or fewer."
}
```

| Rule | Check |
|---|---|
| `position` | Non-empty string |
| `points` | Exactly 3 non-empty strings |
| `strongestPointAgainst` | Both `objection` and `answer` non-empty |
| `doubt` | Non-empty string |
| `closing` | Non-empty, **at most 120 words** (split on whitespace) |

### 7.2 Judge output

```json
{
  "verdict": "JUSTIFIED",
  "mainPrinciple": "The principle from the profile that matters most.",
  "reasons": ["reason 1", "reason 2"],
  "strongestObjection": { "objection": "...", "answer": "..." },
  "doubt": "The assumption that would most likely flip the verdict."
}
```

| Rule | Check |
|---|---|
| `verdict` | Exactly `"JUSTIFIED"` or `"NOT JUSTIFIED"`. Anything else, including lowercase or extra words, fails. |
| `mainPrinciple` | Non-empty string |
| `reasons` | At least 2 non-empty strings |
| `strongestObjection` | Both `objection` and `answer` non-empty |
| `doubt` | Non-empty string |

## 8. Failure handling

A failure must look like a failure. These cases are failures:

| Case | Shown to the user |
|---|---|
| Network error or OpenRouter error status | "Failed: the AI service returned an error (code)." |
| Timeout after 90 s | "Failed: no answer within 90 seconds." |
| Answer is not valid JSON | "Failed: the answer was not in the required format." |
| Answer breaks a format rule | "Failed: " + the first broken rule, such as "closing is 143 words (max 120)". |
| Advocate failed, so judges skipped | Each judge shows "Not run: an advocate failed (name)." |
| Server stopped mid-run (still `running` after 10 minutes) | The run and its unfinished agents show "Failed: the run stopped unexpectedly before it finished." |

Rules:

- A failed agent's card is red, says **Failed**, and never shows a verdict word.
- A judge that did not run says **Not run**, never a verdict.
- The raw model answer of a failed call is stored for debugging but is not shown as a result.
- No blank card, default value, or placeholder text may look like an answer.

## 9. Authentication and authorization

**Authentication** uses Supabase Auth with email and password.

- Pages other than `/login` require a session. A visitor is redirected to `/login`.
- Every `/api/*` route verifies the Supabase session on the server before doing anything. No valid session → `401`, no database write, no AI call.
- The `user_id` is **always** taken from the verified session, never from the request body or URL.

**Authorization**

- A user can read only runs where `runs.user_id` equals their own ID, and only the outputs of those runs.
- This is enforced twice: in the API route (query filtered by `user_id`) and in the database by Row Level Security.
- Asking for another user's run returns `404` (not `403`), so run IDs cannot be probed.
- Users cannot write to the database directly. Only the server, using the service role key, inserts and updates rows.

**Rate limiting** (protects the OpenRouter budget)

- At most `RUNS_PER_HOUR` runs per user in any rolling 60 minutes (default 5). Over the limit → `429` with "You've reached N runs this hour. Try again later."
- A user can have at most one run with status `running`. Starting another → `409` with "A run is already in progress."

## 10. Architecture

```
Browser (Next.js pages)
   │  HTTPS + Supabase session cookie
   ▼
Next.js API routes on Vercel (Node.js runtime)
   ├──► Supabase Auth      verify session
   ├──► Supabase Postgres  runs, outputs
   └──► OpenRouter         7 chat-completion calls
```

- **Start a run:** `POST /api/runs` checks auth, rate limit, and input, inserts the run with 7 `pending` outputs, answers `201 { runId }` at once, and continues the run in the background with Next.js `after()`.
- **Progress:** the run page polls `GET /api/runs/:id` every 2 seconds until the run status is no longer `running`.
- The browser never calls OpenRouter. The OpenRouter key and the Supabase service role key exist only on the server.
- No mock mode: the app only ever shows real model answers. If `OPENROUTER_API_KEY` or `OPENROUTER_MODEL` is empty, `POST /api/runs` answers `503` with "The AI service is not set up yet." and creates no run. The home page shows the same message and the start button explains why it can't run.

### 10.1 API

| Method and path | Purpose | Success | Errors |
|---|---|---|---|
| `POST /api/runs` | Start a run. Body: `{ chargeSheet, version }`, version is `1` or `2`. | `201 { runId }` | `400` invalid input · `401` no session · `409` run in progress · `429` rate limit · `503` AI service not set up |
| `GET /api/runs` | List own runs, newest first (up to 50), with each judge's verdict listed separately | `200 { runs: [ { id, caseId, version, status, createdAt, finishedAt, verdicts } ] }` | `401` |
| `GET /api/runs/:id` | One run with its 7 outputs | `200 { run, outputs }` | `401` · `404` not found or not yours |
| `GET /api/status` | Whether runs can start (never returns the key) | `200 { aiReady }` | `401` |

### 10.2 Environment variables

| Name | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + server | Public key, safe in the browser because RLS protects data |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Writes runs and outputs |
| `OPENROUTER_API_KEY` | Server only | LLM calls |
| `OPENROUTER_MODEL` | Server only | The one LLM of version 1. Version 2's list is in the code, because it is not a secret |
| `RUNS_PER_HOUR` | Server only | Rate limit, default 5 |

## 11. Data model

```
runs
  id            uuid  primary key
  user_id       uuid  not null, references auth.users
  case_id       text  not null
  charge_sheet  jsonb not null
  version       smallint not null default 1, check in (1, 2)
  model         text            the one LLM of version 1; empty for version 2
  status        text  not null  check in (running, completed, partial, failed)
  error         text
  created_at    timestamptz not null default now()
  finished_at   timestamptz

outputs
  id            uuid  primary key
  run_id        uuid  not null, references runs on delete cascade
  agent         text  not null  check in (jon_snow, tyrion, daenerys, grey_worm, judge_a, judge_b, judge_c)
  role          text  not null  check in (advocate, judge)
  model         text  not null  the LLM that played this participant
  status        text  not null  check in (pending, running, ok, failed, skipped)
  content       jsonb           the validated output, only when status = ok
  raw           text            the model's raw answer
  error         text            reason when status = failed or skipped
  started_at    timestamptz
  finished_at   timestamptz
  unique (run_id, agent)
```

Row Level Security is on for both tables. `select` is allowed when the run belongs to `auth.uid()`. There are no `insert`, `update`, or `delete` policies for users.

## 12. Interface

### 12.1 User flow

1. Visitor opens the site → redirected to `/login`.
2. Logs in, or switches to "Create account" and signs up → lands on `/` (new run).
3. Reviews the pre-filled charge sheet, edits it if they want, clicks **Start version 1** or **Start version 2**.
   - Invalid field → message next to the field, nothing sent.
   - Over the rate limit or a run already running → message above the buttons, nothing started.
4. Goes to `/runs/:id` and watches progress for the 7 agents.
5. When it ends, reads the 4 arguments and the 3 verdicts side by side.
   - An advocate failed → red notice at the top: "This run failed: no verdicts were produced." Failed advocate card shows the reason. Judges show "Not run".
   - A judge failed → that judge's column is red with the reason. The other verdicts still show.
6. Can open `/runs` to see past runs, or start a new one.
7. Logs out from the header → back to `/login`.

### 12.2 The site is a book

The whole site is one book that fills the screen. The login page is its closed cover, which opens. Inside there are two facing pages on wide screens and one page at a time on narrow screens. There is no menu or bar at the top. A contents page before page 1 lists every part with its page number, and New trial, My trials and Log out. Back, Contents and Next stay in view at the foot of the page with the page number; the arrow keys and a swipe also turn pages. Every move, also from one address to another, turns a page over the fold, forward or back. People who ask for reduced motion, and browsers without View Transitions, get the new page at once. All text of every valid answer is shown in full.

**Home (`/`), 3 openings:** the case with the two versions to choose from · who takes part · the case details (editable).

**A trial (`/runs/:id`), 10 openings:**

1. **The trial.** Left: version, case question, run status (Running / Completed / Partly failed / Failed), run details. Right: the 7 participants with their LLM and progress; each opens its own page. When a trial the user is watching ends with verdicts, the book turns to the verdicts by itself.
2. **The verdicts**, across both pages: 3 columns side by side on wide screens; on narrow screens A and B on one page and C on the next, with a button that says so. Always in the order A, B, C. Each shows the judge name and lens, the verdict word large, the main principle and the LLM. A fixed line under them: "These verdicts are separate. They are not combined. The judgment is yours."
3. **Judges A, B and C**, one opening each: the full ruling.
4. **The four lawyers**, one opening each, defence first: the full argument.
5. **What next.** Offers the same case in the other version. If the user already has a completed trial of that case number in the other version, it lists each judge's verdict in both trials, one row per judge, with no total. After a failed trial it offers to start the same version again.

A failed or skipped participant's page shows the reason instead of an answer.

**My trials (`/runs`):** newest first, 5 to a page.

### 12.3 Interaction model

The user can only: fill the charge sheet, start a run in version 1 or 2 (from the home page or the end of a trial), open a past run, start a new run, turn the pages of the book, log in, sign up, log out. No other controls.

### 12.4 Feedback

| State | What the user sees |
|---|---|
| AI service not set up | Notice on the home page: "The AI service is not set up yet." The start button explains why it can't run |
| Run starting | The clicked button shows "Starting…" and neither button can be clicked |
| Agent pending | Grey "Waiting" |
| Agent running | "Working…" with a spinner |
| Agent ok | Green "Done" |
| Agent failed | Red "Failed" with the reason |
| Agent skipped | Grey "Not run" with the reason |
| No past runs | "Start your first tribunal" with a link to `/` |
| Polling lost | "Lost connection. Retrying…" and keeps polling |

## 13. Definition of done

| # | Check | How it is verified |
|---|---|---|
| 1 | The user submits a charge sheet in the agreed format | Form + server validation tests |
| 2 | 4 advocates and 3 judges run separately; no judge sees another judge's ruling | Unit test on prompt building: no judge prompt contains any judge output |
| 3 | Each output follows the required format | Zod schemas + tests with good and bad answers |
| 4 | The 3 verdicts are shown side by side, never combined | Manual check on the run page; no code computes a combined verdict |
| 5 | A failed run is shown as a failure, never as a verdict | Unit tests feed invalid answers, timeouts and API errors to the validation and orchestration code; manual check of a real failed call once the key is set |
| 6 | The app is deployed, the repository is public with its audit trail | Live Vercel URL; public repo with commits and `docs/` |
| 7 | A visitor cannot start a run or see any run | `POST /api/runs` without a session returns `401` |
| 8 | User A cannot see user B's runs | Two accounts; `GET /api/runs/:id` for the other user's run returns `404` |
| 9 | The rate limit works | The run over `RUNS_PER_HOUR` returns `429` |
| 10 | No secret is in the repository or the browser | Search the repo and the built client bundle for the key names' values |
| 11 | Both versions run in the same app: version 1 with one LLM, version 2 with 7 different LLMs | Unit tests on the model lists; one real run of each; each card names its LLM |

Results of each check are recorded in [docs/verification.md](docs/verification.md).
