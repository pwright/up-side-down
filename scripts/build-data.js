"use strict";
const fs = require("node:fs");
const path = require("node:path");

const REPO_ROOT = path.join(__dirname, "..");
const AEM_DITA = path.join(REPO_ROOT, "..", "aem-dita");
const EXCLUDED_MD = path.join(AEM_DITA, "excluded-downstream.md");
const TODO_MD = path.join(AEM_DITA, "todo.md");
const EXAMPLES_JSON = path.join(REPO_ROOT, "data", "examples.json");
const OUT_FILE = path.join(REPO_ROOT, "data", "generated", "topic-relations.js");

// --- parsers ---

function parseExcludedDownstream(src) {
  const topicRelations = [];
  const exclusionPolicies = [];
  const lines = src.split("\n");
  let epN = 0;
  let trExclN = 0;
  let trGapN = 0;

  // Section 1: Markdown table under a heading that contains "Excluded by fetch script"
  let inTable = false;
  let inPerTopicSection = false;

  // Per-topic heading pattern: ## `path/to/file.md`
  const headingRe = /^## `([^`]+)`/;
  // Field patterns
  const fieldRe = /^\*\*([^:*]+):\*\*\s*(.*)/;

  let currentPath = null;
  let currentFields = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.includes("Excluded by fetch script") || line.includes("Excluded by Fetch Script")) {
      inTable = true;
      inPerTopicSection = false;
      continue;
    }

    if (/^# Upstream topics not reflected/.test(line)) {
      inPerTopicSection = true;
      inTable = false;
      // flush any pending per-topic entry
      currentPath = null;
      currentFields = {};
      continue;
    }

    if (inTable) {
      // Skip separator rows and blank lines
      if (!line.trim() || line.startsWith("|---") || line.startsWith("| ---")) continue;
      // Stop table parsing at next heading
      if (line.startsWith("#")) {
        inTable = false;
        // fall through to other checks
      } else if (line.startsWith("|")) {
        const cols = line.split("|").map((c) => c.trim()).filter((_, idx) => idx > 0);
        if (cols.length >= 2 && cols[0] && !cols[0].toLowerCase().includes("directory")) {
          const dir = cols[0];
          const reason = cols[1] || "";
          epN++;
          trExclN++;
          const epId = `ep-real-${epN}`;
          exclusionPolicies.push({ id: epId, pathPattern: dir, direction: "excluded-downstream", reason });
          topicRelations.push({
            id: `tr-real-excl-${trExclN}`,
            state: "excluded-downstream",
            upstreamPath: dir,
            title: dir,
            description: reason,
            reason,
            policyId: epId,
            isReal: true,
          });
        }
        continue;
      }
    }

    if (inPerTopicSection) {
      const headingMatch = line.match(headingRe);
      if (headingMatch) {
        // flush previous
        if (currentPath) {
          trGapN++;
          topicRelations.push({
            id: `tr-real-gap-${trGapN}`,
            state: "gap",
            upstreamPath: currentPath,
            title: currentFields["Title"] || currentPath,
            description: currentFields["What it covers"] || "",
            reason: currentFields["Why it's missing"] || "",
            isReal: true,
          });
        }
        currentPath = headingMatch[1];
        currentFields = {};
        continue;
      }
      const fieldMatch = line.match(fieldRe);
      if (fieldMatch && currentPath) {
        currentFields[fieldMatch[1].trim()] = fieldMatch[2].trim();
      }
    }
  }

  // flush last per-topic entry
  if (inPerTopicSection && currentPath) {
    trGapN++;
    topicRelations.push({
      id: `tr-real-gap-${trGapN}`,
      state: "gap",
      upstreamPath: currentPath,
      title: currentFields["Title"] || currentPath,
      description: currentFields["What it covers"] || "",
      reason: currentFields["Why it's missing"] || "",
      isReal: true,
    });
  }

  return { topicRelations, exclusionPolicies, lastGapN: trGapN };
}

function parseTodo(src, existingPaths, startGapN) {
  const topicRelations = [];
  const lines = src.split("\n");
  const headingRe = /^## `([^`]+)`/;
  const fieldRe = /^\*\*([^:*]+):\*\*\s*(.*)/;

  let gapN = startGapN;
  let currentPath = null;
  let currentFields = {};

  for (const line of lines) {
    const headingMatch = line.match(headingRe);
    if (headingMatch) {
      if (currentPath && !existingPaths.has(currentPath)) {
        gapN++;
        topicRelations.push({
          id: `tr-real-gap-${gapN}`,
          state: "gap",
          upstreamPath: currentPath,
          title: currentFields["Title"] || currentPath,
          description: currentFields["What it covers"] || "",
          reason: currentFields["Why it's missing"] || "",
          isReal: true,
        });
      }
      currentPath = headingMatch[1];
      currentFields = {};
      continue;
    }
    const fieldMatch = line.match(fieldRe);
    if (fieldMatch && currentPath) {
      currentFields[fieldMatch[1].trim()] = fieldMatch[2].trim();
    }
  }

  // flush last
  if (currentPath && !existingPaths.has(currentPath)) {
    gapN++;
    topicRelations.push({
      id: `tr-real-gap-${gapN}`,
      state: "gap",
      upstreamPath: currentPath,
      title: currentFields["Title"] || currentPath,
      description: currentFields["What it covers"] || "",
      reason: currentFields["Why it's missing"] || "",
      isReal: true,
    });
  }

  return topicRelations;
}

// --- main ---

let realTopicRelations = [];
let realExclusionPolicies = [];
let lastGapN = 0;

if (!fs.existsSync(AEM_DITA)) {
  console.warn("Warning: ../aem-dita/ not found. The site will work from the committed data/generated/topic-relations.js.");
} else {
  if (fs.existsSync(EXCLUDED_MD)) {
    const result = parseExcludedDownstream(fs.readFileSync(EXCLUDED_MD, "utf8"));
    realTopicRelations = realTopicRelations.concat(result.topicRelations);
    realExclusionPolicies = realExclusionPolicies.concat(result.exclusionPolicies);
    lastGapN = result.lastGapN;
  }

  if (fs.existsSync(TODO_MD)) {
    const existingPaths = new Set(realTopicRelations.map((tr) => tr.upstreamPath));
    const todoTRs = parseTodo(fs.readFileSync(TODO_MD, "utf8"), existingPaths, lastGapN);
    realTopicRelations = realTopicRelations.concat(todoTRs);
  }
}

const examples = JSON.parse(fs.readFileSync(EXAMPLES_JSON, "utf8"));

const allTopicRelations = realTopicRelations.concat(examples.topicRelations);
const allFindings = [].concat(examples.findings);
const allExclusionPolicies = realExclusionPolicies.concat(examples.exclusionPolicies);

const output = `// Generated by npm run build:data. Do not edit by hand.
(function (root) {
  "use strict";
  root.USD_DATA = ${JSON.stringify({ topicRelations: allTopicRelations, findings: allFindings, exclusionPolicies: allExclusionPolicies }, null, 2)};
})(typeof window !== "undefined" ? window : globalThis);
`;

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, output, "utf8");

const realTR = allTopicRelations.filter((t) => t.isReal).length;
const exTR = allTopicRelations.filter((t) => !t.isReal).length;
const realF = allFindings.filter((f) => f.isReal).length;
const exF = allFindings.filter((f) => !f.isReal).length;
const realEP = allExclusionPolicies.filter((e) => e.isReal).length;
const exEP = allExclusionPolicies.filter((e) => !e.isReal).length;

console.log(`build:data done
  topicRelations: ${realTR} real + ${exTR} invented = ${allTopicRelations.length}
  findings:       ${realF} real + ${exF} invented = ${allFindings.length}
  exclusionPolicies: ${realEP} real + ${exEP} invented = ${allExclusionPolicies.length}
  output: data/generated/topic-relations.js`);
