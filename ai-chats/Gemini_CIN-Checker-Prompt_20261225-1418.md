> From: https://gemini.google.com/app/082dc28aa4a54988

# you asked

message time: 2026-12-25 01:16:28

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the Send your work tab by Friday, 25 December at 11:59 pm India time.
The task: build a CIN checker
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:
- Valid or not (and if not, exactly what is wrong)
- Company or LLP
- Listed or unlisted
- State
- Year of incorporation
- Company type (public, private, one-person company, government company, …)
Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:
- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long
What to send
1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats. For Claude Code, Cursor or another editor, export the chat history, put the files in your repository and link to that folder.
4. A video, 10 minutes or less, with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it.
Without the AI chats and the video, the project is not reviewed.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at
- Does it work? We’ll paste in tricky numbers.
- Is it well designed? Would a first-time visitor understand it and enjoy it?
- How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
- Do you understand what you built? Can you explain it simply?
Pasted · 71 lines
I have this preselection assignment. Write a prompt for claude code so that it would go through the problem statement and proceed with this problem statement, based on its understanding, use any reliable online resources and give me a solid assignment.

---

# gemini response

Here is a structured, ready-to-paste prompt for Claude Code. It forces Claude to plan, research the official MCA CIN/LLPIN specifications accurately, build a clean, production-grade UI tailored to FileSure's audience (CAs, lawyers, business owners), handle all tricky edge cases, and keep the codebase easy for you to explain in your 10-minute video and live interview.

---

```markdown
You are building a preselection assignment for FileSure (filesure.in) — a platform that holds official MCA records for Indian companies and LLPs. The target users are CAs, lawyers, and business owners.

### Goal
Build a fast, clean, responsive web app where a user can paste a list of Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs)—one per line—and immediately get a structured, accurate breakdown of each entry.

### Step 1: Research & Verify (Before Writing Code)
Use web search / reliable online resources to verify the exact, official Ministry of Corporate Affairs (MCA) specifications for:
1. **21-character CIN format:**
   - Position 1: Listing status (`L` = Listed, `U` = Unlisted)
   - Positions 2–6: 5-digit NIC 2004 industry/activity code (check if we should validate strictly numeric and optionally map common divisions/sections)
   - Positions 7–8: 2-letter State/UT RoC code (verify the **complete** list, including newer/updated ones like `TG`/`TS` for Telangana, `LA` for Ladakh, `DN`/`DD`, `OR`/`OD`, etc.)
   - Positions 9–12: 4-digit year of incorporation (handle sensible range validation, e.g., 1850 to current year)
   - Positions 13–15: 3-letter Company/Entity type code (verify **all** official codes: `PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `GAP`, `GAT`, `NPL`, `FLC`, `FTC`, `ULL`, `ULT`, `GAP`, etc.)
   - Positions 16–21: 6-digit registration number (strictly numeric)
2. **LLPIN format:**
   - Standard format: 3 uppercase letters + hyphen + 4 digits (e.g., `AAA-1234`), and confirm whether hyphens are optional or if FLLPIN (`F` + 4 digits, etc.) exists and should be recognized or clearly noted.
3. Show me a brief summary of the exact validation rules and lookup tables you found before scaffolding the app, so I can verify them.

### Step 2: Tech Stack & Architecture
- Use a lightweight, zero-backend, static-deployable stack (e.g., **React + Vite + Tailwind CSS** or **Next.js static export**) that deploys cleanly to GitHub Pages, Vercel, or Netlify with no login required.
- Put all parsing, validation, and lookup logic in a clean, well-commented, isolated pure-TypeScript/JS module (e.g., `src/lib/identifierParser.ts`) with zero UI dependencies—so it's easy to test, read, and walk through in an interview.
- Write unit tests (e.g., Vitest) covering valid CINs, valid LLPINs, tricky edge cases, and invalid inputs.

### Step 3: Validation & UX Requirements
For every pasted line (trim whitespace, ignore blank lines, normalize to uppercase):
- **Valid or Not**: If invalid, give a **specific, human-readable error** pinpointing *exactly* what is wrong (e.g., "Expected 21 characters, got 20", "Invalid listing code 'X' at position 1 (expected L or U)", "Unknown state code 'ZZ' at positions 7–8", "Incorporation year '2099' is in the future", "Unknown company type 'XYZ' at positions 13–15", "Registration number must be 6 digits", etc.). Report **all** errors found on that line, not just the first one.
- **Decoded Fields** (for valid entries):
  - Entity kind: Company or LLP
  - Listing status: Listed / Unlisted (N/A for LLP)
  - State / UT (full name + code)
  - Year of incorporation
  - Company type (full label + code, e.g., Public Limited Company (`PLC`), One Person Company (`OPC`), Government Company (`GOI`/`SGC`), etc.)
  - Bonus if cleanly verified: Industry/NIC 2-digit division label (clearly marked as derived from the 5-digit NIC code)

### Step 4: Edge Cases & States to Handle Gracefully
- **Empty state**: Clear first-time experience with zero instructions needed. Include a subtle "Try sample data" button that loads a realistic mix of valid CINs (listed, unlisted, OPC, govt, etc.), valid LLPINs, and intentionally broken entries.
- **Malformed / noisy input**: Extra spaces, trailing commas/tabs (e.g., pasted straight from Excel), lowercase input, duplicate entries (flag or offer a quick toggle to deduplicate).
- **Very long input**: Must handle 1,000+ lines smoothly without freezing the UI. Show a clean summary bar (Total, Valid, Invalid, Companies, LLPs), quick filter pills (`All`, `Valid`, `Invalid`, `Companies`, `LLPs`), and a search box inside results.
- **Export / Utility**: One-click "Copy as CSV" or "Download CSV" and "Clear" button.

### Step 5: Design Direction
Design it as if it is going live on **filesure.in** tomorrow for CAs, lawyers, and founders:
- Clean, authoritative, high-trust fintech/legal-tech aesthetic (crisp neutral background, strong typography—e.g., Inter for UI + JetBrains Mono / tabular numerals for CINs/LLPINs so characters align cleanly).
- Generous spacing, restrained color palette (subtle semantic badges for Valid / Invalid / Listed / Unlisted / LLP).
- **Mobile-first & responsive**: On desktop, show a crisp scannable table; on mobile, automatically adapt to clean stacked cards (no painful horizontal table scrolling).
- Accessible (proper contrast, semantic HTML, keyboard friendly).
- Zero clutter: No fake marketing sections, no bloated hero banners—put the checker front and center so a first-time visitor knows what to do in 2 seconds.

### Step 6: Deliverables & Wrap-up
1. Build the project, run the unit tests, and run a production build to confirm zero errors.
2. Provide a clean `README.md` explaining the architecture, CIN/LLPIN rules used, edge cases handled, and how to run/deploy.
3. Give me step-by-step commands to push to GitHub and deploy to Vercel/Netlify/GitHub Pages.

Start with **Step 1**: research and summarize the exact CIN & LLPIN rules and lookup tables, and propose your folder structure before creating files.
```

---

### A quick tip for your submission
Because FileSure explicitly reads your **unedited AI chat history** and asks you to show **at least one place the AI got something wrong and how you caught it**, pay close attention when Claude returns Step 1's lookup tables. Two common spots where LLMs slip up are:
1. **State codes** (missing `TS` vs `TG` for Telangana, `OR` vs `OD` for Odisha, or `DD`/`DN`/`LD`).
2. **Company type codes** (mixing up or missing codes like `NPL`, `FLC`, `FTC`, `SGC`, `GOI`, `ULL`, `ULT`, `GAP`, `GAT`).

Cross-checking Claude's Step 1 output against an actual MCA reference and pushing back in the chat if anything is off will give you a genuinely strong moment for both the chat review and your 10-minute video.

---
Powered by [AI Exporter](https://saveai.net)