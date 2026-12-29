# Afterlight · Release desk

A responsive, self-contained studio dashboard for planning film and music releases. It includes a sample release calendar, date-based upcoming/past views, combined search and filters, status counts, ascending/descending date ordering, a release editor, deletion confirmation and CSV export. All changes stay in browser local storage. No backend, account, API key, dependencies, real studio data or proprietary media are needed.

## Run locally

Open `index.html` in a modern browser, or serve the folder:
```sh
python -m http.server 8080
```
Then visit http://localhost:8080. For a public static deployment, use a GitHub Pages branch rooted at this folder.

## Test

```sh
node --test test.cjs
```

The app is designed for desktop and mobile. Use New release, save a title and date, search for it, edit its status, and reload to check persistence. Export produces a CSV of the full release list. The upcoming/past tabs use the device's local calendar day, independently of production status.

## Limits

The included release titles, creators, dates, notes and abstract covers are fictional demonstration content. Local storage is device-specific: this is a single-user prototype without authentication, collaboration, shared storage or a real studio integration. Browser data removal resets it to the sample dataset. AI assistance was used for the initial implementation and tests; the applicant should independently review the code, run the tests, and explain their own UI/UX decisions before submitting the challenge.
