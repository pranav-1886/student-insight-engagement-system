# Student Insight & Engagement System (SIES)

A mobile-friendly, frontend-only college dashboard built with React, TypeScript, Vite, Tailwind CSS, and Recharts.

SIES helps **faculty** understand why students may be struggling academically and helps **faculty and seniors** understand why students hesitate to interact or take part in campus activities—using transparent, **rule-based insights** rather than black-box scoring.

## Setup & Deployment

### Local development

```bash
npm install
npm run dev
```

### Type-check & production build

```bash
npm run lint
npm run build
npm run preview
```

### Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Keep the default Vite settings:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. No environment variables or backend services are required.

## Demo Roles ("View as" switch)

The **View as** switch in the sidebar (desktop) or top bar (mobile) lets you preview three perspectives. It is a **demo UI switch, not authentication or security**:

- **Faculty:** Dashboard, Academic Analysis, Student Detail, Engagement totals, and Rule-based Insights (academic and engagement).
- **Senior:** Engagement totals and Rule-based Insights (engagement only—never academic records or individual feedback text).
- **Student:** Anonymous feedback form with no name, email, or student ID fields.

## Fictional Seeded Dataset

Generated deterministically with a fixed Mulberry32 PRNG seed so data is identical on every load:

- **100 fictional students** across 4 departments (`Computer Science`, `Electronics`, `Mechanical`, `Civil`) and semesters `1`, `3`, `5`, and `7`.
  - 6 months of attendance percentages (`Jul`–`Dec`)
  - Assignments submitted (%)
  - Two internal assessment scores (`Internal 1`, `Internal 2`)
  - Previous semester final exam score (`Not yet held` for Semester 1)
- **60 fictional anonymous feedback entries** distributed across 7 engagement topics, 6 months, 4 departments, and 4 semesters.
  - Seeded counts ensure `Other` starts at 3 entries (below the 5-entry privacy threshold) to demonstrate suppression immediately.

## Attention Rules (Rule-Based Analysis)

Every student is evaluated against four explicit rules:

| Flag | Condition |
| :--- | :--- |
| **A** | Latest attendance below **75%**, **or** attendance fell by **10 points or more** over the 6-month window (`Jul` to `Dec`). |
| **B** | Assignments submitted below **70%**. |
| **C** | Internal assessment average below **50%**. |
| **D** | Previous final exam at least **15 points below** the internal average (skipped for Semester 1). |

**Attention Levels** (always shown with both color and text label):

- **High:** 2 or more triggered flags
- **Moderate:** 1 triggered flag
- **Low:** 0 triggered flags

Each triggered flag displays its exact figures (for example, `Attendance fell from 84% to 66% (down 18 pts, below 75%)`).

## Insight & Feedback Categorisation Rules

- **Three-part insight cards:** Every insight card presents **Observed** (exact numbers), **Possible explanation** (cautiously worded with *"may"*), and **Suggested action** (practical, respectful next steps).
- **Feedback categorisation:** New anonymous student feedback is filed under the student's **chosen category** first. If the student chooses **Other** and enters an optional message, simple keyword matching attempts to refine the entry into one of the six specific engagement topics (and shows which keyword matched on the confirmation screen).
- **Browser-only persistence:** Newly submitted student feedback is stored in `localStorage` (`sies_anonymous_feedback_v1`) and updates charts and insights immediately. It stays only in the current browser and can be cleared from the Student feedback screen.

## Privacy Safeguards

- Individual feedback messages are **never displayed** to Faculty or Seniors—only aggregate topic counts and trends are rendered.
- Any engagement topic or filtered feedback group with **fewer than 5 entries** is hidden from charts, lists, and insights.
- Suggested next steps never speculate on a student's personal, financial, or health circumstances.
- Student feedback forms contain no name, email, or ID inputs.

## Limitations

- **Frontend-only demo:** There is no login, backend, database, or cross-device sync. Do not enter real student information.
- **Role switch is not security:** Anyone using the browser can switch between Faculty, Senior, and Student views.
- **Local storage only:** New feedback submitted on one browser or device will not appear on another, and clearing browser data removes it.
- **Simple keyword matching:** Automatic categorisation for `"Other"` responses uses a small fixed keyword list and does not understand sarcasm, context, or non-English phrases.
- **Static cohort snapshot:** The 100 student records and 60 seeded feedback entries are fixed fictional demo data and cannot be edited or exported from the UI.
- **Academic-only correlation:** The rule engine flags quantitative patterns without context such as approved medical leave, lab cancellations, or exam difficulty curves.
