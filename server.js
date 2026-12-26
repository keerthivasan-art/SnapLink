import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function app(file = "links.db") {
  const db = new DatabaseSync(file);
  db.exec(
    "CREATE TABLE IF NOT EXISTS links(code TEXT PRIMARY KEY,url TEXT,hits INTEGER DEFAULT 0)",
  );
  const files = new Map([
    ["/", "index.html"],
    ["/app.js", "app.js"],
    ...["react", "react-dom"].map((x) => [
      "/" + x + ".js",
      "node_modules/" + x + "/umd/" + x + ".production.min.js",
    ]),
  ]);
  const server = createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    const send = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    res.setHeader("Cache-Control", "no-store");
    try {
      if (
        req.headers.host !== "127.0.0.1:" + server.address().port &&
        req.headers.host !== "localhost:" + server.address().port
      )
        return send(403, "Invalid host");
      if (req.method === "GET") {
        if (files.has(path)) {
          res.setHeader(
            "Content-Type",
            path === "/" ? "text/html; charset=utf-8" : "text/javascript",
          );
          return res.end(
            readFileSync(new URL(files.get(path), import.meta.url)),
          );
        }
        if (path === "/api")
          return send(
            200,
            db.prepare("SELECT * FROM links ORDER BY rowid DESC").all(),
          );
        if (path.startsWith("/s/")) {
          const row = db
            .prepare("UPDATE links SET hits=hits+1 WHERE code=? RETURNING url")
            .get(path.slice(3));
          if (row) {
            res.writeHead(302, { Location: row.url });
            return res.end();
          }
        }
      }
      if (req.headers["x-snap"] !== "1") return send(404, "Link unavailable");
      if (req.method === "DELETE" && path.startsWith("/api/")) {
        db.prepare("DELETE FROM links WHERE code=?").run(path.slice(5));
        return send(200, true);
      }
      if (req.method === "POST" && path === "/api") {
        let body = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 8192) return send(413, "URL too long");
        }
        const { url, alias } = JSON.parse(body);
        const dest = new URL(url);
        if (
          !["https:", "http:"].includes(dest.protocol) ||
          dest.username ||
          dest.password
        )
          return send(400, "Use an HTTP or HTTPS link without credentials.");
        const code = alias || randomBytes(5).toString("base64url");
        if (typeof code !== "string" || !/^[a-zA-Z0-9_-]{1,40}$/.test(code))
          return send(400, "Use 1–40 letters, digits, underscores or hyphens.");
        if (
          !db
            .prepare("INSERT OR IGNORE INTO links(code,url) VALUES(?,?)")
            .run(code, dest.href).changes
        )
          return send(409, "Alias already taken.");
        return send(201, code);
      }
      send(404, "Unknown route");
    } catch {
      send(400, "Check your URL and try again.");
    }
  });
  return server.on("close", () => db.close());
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  app().listen(3000, "127.0.0.1", () => console.log("http://127.0.0.1:3000"));
