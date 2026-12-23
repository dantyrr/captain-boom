/* Packs the whole game into one file, dist/captain-boom.html. Run: node tools/pack.js */
const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8");
const css = read("css/style.css").replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, f)).toString("base64")})`);
const html = read("index.html").replace(/<link rel="stylesheet"[^>]+>/, () => `<style>\n${css}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${read(f)}</script>`);
fs.mkdirSync(path.join(root, "dist"), { recursive: true }); fs.writeFileSync(path.join(root, "dist/captain-boom.html"), html); console.log("dist/captain-boom.html", (html.length / 1024).toFixed(0) + " KB");
