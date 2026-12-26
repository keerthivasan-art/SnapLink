const { createElement: h, useState, useEffect } = React;
function App() {
  const [rows, set] = useState([]),
    [query, search] = useState(""),
    [msg, say] = useState("");
  async function request(path = "/api", method = "GET", body) {
    try {
      const r = await fetch(path, { method, body, headers: { "X-Snap": "1" } });
      const result = await r.json();
      if (!r.ok) return say(result);
      if (method === "GET") return set(result);
      say(method === "POST" ? "Created /s/" + result : "Link deleted");
      search("");
      await request();
      return true;
    } catch {
      say("Cannot reach SnapLink. Check the server.");
    }
  }
  useEffect(() => {
    const refresh = () => request();
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);
  async function create(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (
      await request(
        "/api",
        "POST",
        JSON.stringify(Object.fromEntries(new FormData(form))),
      )
    )
      form.reset();
  }
  const visible = rows.filter((x) =>
    (x.code + " " + x.url).toLowerCase().includes(query.toLowerCase()),
  );
  const [dark, toggle] = useState(() => {try {return localStorage.theme === "dark"} catch {return false}});
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    try {localStorage.theme = dark ? "dark" : "light"} catch {/* Storage disabled. Keep theme in memory. */}
  }, [dark]);
  useEffect(() => {
    const id = setTimeout(() => say(""), 4000);
    return () => clearTimeout(id);
  }, [msg]);
  const icons = {
    link: "M10 13a5 5 0 0 0 7 .5l4-4a5 5 0 0 0-7-7L12 5 M14 11a5 5 0 0 0-7-.5l-4 4a5 5 0 0 0 7 7L12 19",
    moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z",
    sun: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    alias: "M4 9h16M4 15h16M10 3 7 21M17 3l-3 18",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    copy: "M9 9h12v12H9zM5 15H3V3h12v2",
    trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    chart: "M5 20v-6M12 20V4M19 20V9",
    monitor: "M2 4h20v13H2zM12 17v4M8 21h8",
    folder:
      "M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z",
  };
  const i = (name) =>
    h(
      "svg",
      {
        width: 19,
        height: 19,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.9,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      h("path", { d: icons[name] }),
    );
  const field = (icon, placeholder, props) =>
    h(
      "label",
      null,
      i(icon),
      h("input", { placeholder, "aria-label": placeholder, ...props }),
    );
  const action = (icon, title, onClick) =>
    h("button", { title, "aria-label": title, onClick }, i(icon));
  return h(
    React.Fragment,
    null,
    h(
      "header",
      null,
      h("b", null, h("em", null, i("link")), "Snap", h("span", null, "Link")),
      h("small", null, i("monitor"), "Local workspace"),
      action(dark ? "sun" : "moon", dark ? "Light mode" : "Dark mode", () =>
        toggle(!dark),
      ),
    ),
    h(
      "aside",
      null,
      h(
        "div",
        { className: "art", "aria-hidden": true },
        h("u"),
        h("u"),
        h("u"),
      ),
      h("h1", null, "Shorten a ", h("span", null, "link.")),
      h("p", null, "Paste a URL and give it a custom alias if you like."),
      h(
        "form",
        { onSubmit: create },
        field("link", "Paste your long URL", {
          type: "url",
          name: "url",
          required: true,
        }),
        field("alias", "Custom alias", { name: "alias", maxLength: 40 }),
        h("button", null, "Shorten", i("arrow")),
      ),
    ),
    h(
      "section",
      null,
      h("h2", null, "My links", h("span", null, rows.length)),
      field("search", "Search links", {
        type: "search",
        value: query,
        onChange: (e) => search(e.target.value),
      }),
    ),
    h(
      "div",
      { className: "list" },
      !visible.length &&
        h(
          "center",
          null,
          h("em", null, i(rows.length ? "search" : "folder")),
          h("h3", null, rows.length ? "No matching links" : "No links yet"),
          rows.length
            ? "Try another search."
            : "Your shortened links will appear here.",
        ),
      visible.map(({ url, code, hits }) => {
        const short = location.origin + "/s/" + code;
        return h(
          "article",
          { key: code },
          h("em", null, i("link")),
          h(
            "div",
            null,
            h("a", { href: short, target: "_blank", rel: "noopener" }, short),
            h("small", { title: url }, url),
          ),
          h("small", null, i("chart"), hits + " clicks"),
          action("copy", "Copy link", async () => {
            try {
              await navigator.clipboard.writeText(short);
              say("Link copied");
            } catch {
              prompt("Copy link", short);
            }
          }),
          action(
            "trash",
            "Delete link",
            () =>
              confirm("Delete /s/" + code + "?") &&
              request("/api/" + code, "DELETE"),
          ),
        );
      }),
    ),
    h("output", null, msg),
  );
}
ReactDOM.createRoot(document.querySelector("main")).render(h(App));
