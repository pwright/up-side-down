"use strict";
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const EXTS = new Set([".html", ".css", ".js"]);
// Allow localhost and W3C/IANA namespace URIs (not resource-loading URLs)
const CDN_RE = /https?:\/\/(?!localhost)(?!www\.w3\.org\/)/;
const EXCLUDE_DIRS = new Set(["node_modules", "dist", ".git", "vendor"]);

function walk(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, results);
    else if (EXTS.has(path.extname(entry.name))) results.push(full);
  }
  return results;
}

const files = walk(ROOT);
const violations = [];

for (const file of files) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (CDN_RE.test(lines[i])) {
      violations.push(`${path.relative(ROOT, file)}:${i + 1}: ${lines[i].trim()}`);
    }
  }
}

if (violations.length > 0) {
  console.error("Lint: CDN URLs found:");
  for (const v of violations) console.error(" ", v);
  process.exit(1);
}

console.log("Lint: OK");
