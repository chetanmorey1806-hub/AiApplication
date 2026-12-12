# DataMind AI web app

A learning and practice platform for AI and data analytics, with student, trainer and admin panels.
React 19, Vite, JavaScript, Tailwind CSS and Material UI. It runs entirely in the browser: there is no server and no database.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in dist/
```

Demo accounts:

| Role | Email | Password |
|---|---|---|
| Student | aarav@datamind.ai | Student@123 |
| Trainer | rahul@datamind.ai | Trainer@123 |
| Admin | admin@datamind.ai | Admin@123 |

## What is real and what is simulated

Every result has a label in the app.

| Label | Meaning | Used in |
|---|---|---|
| Real execution | The code runs in the browser | SQL (sql.js), Python (Pyodide), JavaScript, HTML |
| Rule-based | Calculated with fixed rules | Data analysis, prompt scores, skill levels, question generator |
| Simulated | Built from templates and lesson text | AI Tutor, prompt tests, interview feedback, notes |

No AI model is connected. Connecting one needs a server, because an API key must never be stored in a browser app.
Python needs an internet connection the first time, to download Pyodide.

## Data

- LocalStorage (keys start with `dm_`): accounts, progress and content.
- IndexedDB: datasets saved in the Data Analytics Lab.
- Data stays in one browser. Each student account has its own progress record.
- Trainer content goes to the admin for approval before students see it (`src/services/sharedContent.js`).

## Folders

```
src/pages/       one file per screen, by role
src/modules/     features: tutor, prompts, data lab, coding, assessment, content
src/components/  layout, charts and shared parts
src/services/    storage, sign-in, shared content, page-visit counts
src/context/     student, trainer, admin and theme state
src/routes/      all routes
```
