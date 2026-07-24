import { mkdir, readFile, writeFile } from "node:fs/promises";

const [html, css, javascript] = await Promise.all([
  readFile("index.html", "utf8"),
  readFile("styles.css", "utf8"),
  readFile("app.js", "utf8"),
]);

const page = html
  .replace(/\s*<link rel="stylesheet" href="styles\.css" \/>/, "")
  .replace("</head>", `    <style>${css}</style>\n  </head>`)
  .replace('<script src="app.js"></script>', `<script>${javascript}</script>`);

const worker = `const page = ${JSON.stringify(page)};

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/health") {
      return new Response("ok", { headers: { "content-type": "text/plain" } });
    }
    return new Response(page, {
      headers: {
        "content-type": "text/html; charset=UTF-8",
        "cache-control": "no-store"
      }
    });
  }
};
`;

await mkdir("dist/server", { recursive: true });
await writeFile("dist/server/index.js", worker, "utf8");
