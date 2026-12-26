# SnapLink

**Day 01 of 30** · GitHub Project Challenge · [Keerthivasan A](https://github.com/keerthivasan-art)

SnapLink is a personal URL shortener built with React, Node.js and SQLite. Turn a long URL into a memorable shortcut like `/s/portfolio`, then track how often you use it.

> **Local use only.** Short links work on the computer running SnapLink while the server is active. Saved links and click counts persist after you restart it.

## Quick start

Install [Node.js 24](https://nodejs.org/). The repository includes the built interface, so you can start the app without installing dependencies.

```powershell
git clone https://github.com/keerthivasan-art/SnapLink.git
Set-Location SnapLink
npm start
```

Open [SnapLink](http://127.0.0.1:3000) in your browser. Keep the terminal open while you use the app. Press **Ctrl+C** to stop it.

**Downloaded the ZIP on Windows?** Extract it and open PowerShell in the folder containing `package.json` and `server.js`. Run `npm start` there. If npm reports that it cannot find `package.json`, check for another SnapLink folder inside the extracted folder.

## Create your first shortcut

1. Paste `https://github.com/keerthivasan-art` into the URL field.
2. Enter `portfolio` as the custom alias and select **Shorten**.
3. Open [127.0.0.1:3000/s/portfolio](http://127.0.0.1:3000/s/portfolio) to visit the GitHub profile.
4. Return to **My links** to see the updated click count. Each redirect counts, including repeat visits.

## Features

- **Custom aliases** — Choose a case-sensitive name or leave the field blank to generate a random code.
- **Link management** — Search by alias or destination, copy a short URL, or delete a shortcut to free its alias.
- **Click tracking** — See the redirect count beside each saved link.
- **Display options** — Switch between light and dark modes on a responsive dashboard.

## Development

Run `npm ci` once to install the frontend dependencies. Edit `app.js` for React components or `template.html` for layout and styling.

| Command | Purpose |
| --- | --- |
| `npm run build` | Rebuild the bundled `index.html` after frontend changes |
| `npm start` | Start the Node.js server on port 3000 |
| `npm test` | Run API tests using an in-memory SQLite database |

Refresh the browser after rebuilding. Edit the source files directly because each build overwrites `index.html`.

## Data and privacy

SnapLink stores destinations, aliases and click counts in `links.db`. Keep this file private and out of Git. To back up your links, stop the server and copy the database to a separate location.

The server listens on the loopback address and has no sign-in. Before making it publicly accessible, add authentication, access controls, abuse prevention, a public hostname and HTTPS.
