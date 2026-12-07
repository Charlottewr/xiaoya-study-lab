import http from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { tutor } from "./docs/tutor-service.js";

const directory = new URL("./docs/", import.meta.url);
const files = new Set(await readdir(directory));
const mime = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", webp: "image/webp" };
http.createServer(async (req, res) => {
  try {
    const origin = process.env.SITE_ORIGIN || "http://" + req.headers.host;
    const url = new URL(req.url, origin);
    if (url.pathname.startsWith("/api/tutor/")) {
      const init = {method: req.method, headers: req.headers};
      if (req.method !== "GET" && req.method !== "HEAD") Object.assign(init, {body: req, duplex: "half"});
      const result = await tutor(new Request(url, init), process.env, url.pathname);
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
      return;
    }
    const name = url.pathname.slice(1) || "index.html";
    if (!["HEAD", "GET"].includes(req.method)) { res.writeHead(405); res.end(); return; }
    if (!files.has(name) || name.startsWith(".")) { res.writeHead(404); res.end(); return; }
    let body = await readFile(new URL(name, directory));
    if (name === "index.html") body = body.toString().replace('data-tutor-host="pages"', 'data-tutor-host="server"');
    res.writeHead(200, {"Content-Type": mime[name.split(".").pop()] || "application/octet-stream", "X-Content-Type-Options": "nosniff"});
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(Number(process.env.PORT || 3000), "0.0.0.0");
