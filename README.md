# SnapLink

Day 01 of 30 • Keerthivasan A

A personal URL shortener built with React, Node.js and SQLite. Create a random code or pick a case-sensitive alias, search destinations, copy links and delete old shortcuts.

## Run on Windows

Install Node.js 24. Open a terminal in the extracted SnapLink folder and run

```sh
# The ready-to-run frontend is included.
npm start
```

Open http://127.0.0.1:3000 and keep the terminal running. Press Ctrl+C to stop. Run `npm test` for the in-memory API test.

## Try it

Enter https://github.com/keerthivasan-art and choose the alias portfolio. Open http://127.0.0.1:3000/s/portfolio and return to SnapLink to refresh the click count. Every redirect request counts, including repeat visits.

## Storage and limits

The server listens on loopback. Short links work only on this computer while the server runs. The local links.db file contains destinations and counts. Keep it private. Deleting a shortcut frees its alias for reuse.

This single-user app has no sign-in. Before public deployment add owner authentication, access controls, abuse protection, a configured public host and HTTPS.
To modify the interface, run npm ci, edit template.html or app.js, then run npm run build. The server serves the compiled index.html.
