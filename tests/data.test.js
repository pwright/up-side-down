"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const examplesPath = path.join(__dirname, "..", "data", "examples.json");
const generatedPath = path.join(__dirname, "..", "data", "generated", "topic-relations.js");

function loadExamples() {
  return JSON.parse(fs.readFileSync(examplesPath, "utf8"));
}

function loadGenerated() {
  const src = fs.readFileSync(generatedPath, "utf8");
  const g = {};
  const fn = new Function("globalThis", src + "\nreturn globalThis;");
  fn(g);
  return g.USD_DATA;
}

// --- schema validation helpers ---

const STATES = new Set(["matched", "excluded-downstream", "gap", "downstream-only"]);
const SEVERITIES = new Set(["major", "minor", "info"]);
const DIRECTIONS = new Set(["excluded-downstream", "downstream-only"]);
const CHECK_GROUPS = new Set([
  "Navigation integrity",
  "Content completeness",
  "Structural integrity",
  "Links and cross-references",
  "Conversion artifacts",
  "Technical accuracy",
]);

function validateTopicRelation(tr, label) {
  assert.ok(typeof tr.id === "string" && tr.id.length > 0, `${label}: id must be non-empty string`);
  assert.ok(STATES.has(tr.state), `${label}: invalid state "${tr.state}"`);
  assert.ok(typeof tr.title === "string" && tr.title.length > 0, `${label}: title required`);
  assert.ok(typeof tr.isReal === "boolean", `${label}: isReal must be boolean`);
  if (tr.state !== "downstream-only") {
    assert.ok(typeof tr.upstreamPath === "string" && tr.upstreamPath.length > 0, `${label}: upstreamPath required for state "${tr.state}"`);
  }
  if (tr.state === "matched" || tr.state === "downstream-only") {
    assert.ok(typeof tr.downstreamPath === "string" && tr.downstreamPath.length > 0, `${label}: downstreamPath required for state "${tr.state}"`);
  }
  if (tr.state === "gap" || tr.state === "excluded-downstream") {
    assert.ok(typeof tr.reason === "string" && tr.reason.length > 0, `${label}: reason required for state "${tr.state}"`);
  }
}

function validateFinding(f, label) {
  assert.ok(typeof f.id === "string" && f.id.length > 0, `${label}: id must be non-empty string`);
  assert.ok(typeof f.topicRelationId === "string" && f.topicRelationId.length > 0, `${label}: topicRelationId required`);
  assert.ok(CHECK_GROUPS.has(f.checkGroup), `${label}: invalid checkGroup "${f.checkGroup}"`);
  assert.ok(SEVERITIES.has(f.severity), `${label}: invalid severity "${f.severity}"`);
  assert.ok(typeof f.description === "string" && f.description.length > 0, `${label}: description required`);
  assert.ok(typeof f.isReal === "boolean", `${label}: isReal must be boolean`);
}

function validateExclusionPolicy(ep, label) {
  assert.ok(typeof ep.id === "string" && ep.id.length > 0, `${label}: id must be non-empty string`);
  assert.ok(typeof ep.pathPattern === "string" && ep.pathPattern.length > 0, `${label}: pathPattern required`);
  assert.ok(DIRECTIONS.has(ep.direction), `${label}: invalid direction "${ep.direction}"`);
  assert.ok(typeof ep.reason === "string" && ep.reason.length > 0, `${label}: reason required`);
}

// --- examples.json schema tests ---

test("examples.json has required top-level arrays", () => {
  const data = loadExamples();
  assert.ok(Array.isArray(data.topicRelations), "topicRelations must be array");
  assert.ok(Array.isArray(data.findings), "findings must be array");
  assert.ok(Array.isArray(data.exclusionPolicies), "exclusionPolicies must be array");
});

test("examples.json topicRelations conform to schema", () => {
  const { topicRelations } = loadExamples();
  for (const tr of topicRelations) {
    validateTopicRelation(tr, `topicRelation ${tr.id}`);
  }
});

test("examples.json findings conform to schema", () => {
  const { findings } = loadExamples();
  for (const f of findings) {
    validateFinding(f, `finding ${f.id}`);
  }
});

test("examples.json exclusionPolicies conform to schema", () => {
  const { exclusionPolicies } = loadExamples();
  for (const ep of exclusionPolicies) {
    validateExclusionPolicy(ep, `exclusionPolicy ${ep.id}`);
  }
});

test("examples.json all entries have isReal: false", () => {
  const { topicRelations, findings } = loadExamples();
  for (const tr of topicRelations) {
    assert.strictEqual(tr.isReal, false, `topicRelation ${tr.id} must have isReal: false`);
  }
  for (const f of findings) {
    assert.strictEqual(f.isReal, false, `finding ${f.id} must have isReal: false`);
  }
});

// --- generated data integrity tests (USD-013) ---

test("generated USD_DATA loads and has required arrays", () => {
  if (!fs.existsSync(generatedPath)) {
    // Skip gracefully before build:data has run
    return;
  }
  const data = loadGenerated();
  assert.ok(data && typeof data === "object", "USD_DATA must be an object");
  assert.ok(Array.isArray(data.topicRelations), "USD_DATA.topicRelations must be array");
  assert.ok(Array.isArray(data.findings), "USD_DATA.findings must be array");
  assert.ok(Array.isArray(data.exclusionPolicies), "USD_DATA.exclusionPolicies must be array");
});

test("generated: all Finding.topicRelationId values reference an existing TopicRelation", () => {
  if (!fs.existsSync(generatedPath)) return;
  const { topicRelations, findings } = loadGenerated();
  const trIds = new Set(topicRelations.map((tr) => tr.id));
  for (const f of findings) {
    assert.ok(trIds.has(f.topicRelationId), `finding ${f.id}: topicRelationId "${f.topicRelationId}" not found`);
  }
});

test("generated: Findings only reference matched-state TopicRelations", () => {
  if (!fs.existsSync(generatedPath)) return;
  const { topicRelations, findings } = loadGenerated();
  const matchedIds = new Set(topicRelations.filter((tr) => tr.state === "matched").map((tr) => tr.id));
  for (const f of findings) {
    assert.ok(matchedIds.has(f.topicRelationId), `finding ${f.id}: topicRelationId "${f.topicRelationId}" is not a matched TopicRelation`);
  }
});

test("generated: all TopicRelation.policyId values reference an existing ExclusionPolicy", () => {
  if (!fs.existsSync(generatedPath)) return;
  const { topicRelations, exclusionPolicies } = loadGenerated();
  const epIds = new Set(exclusionPolicies.map((ep) => ep.id));
  for (const tr of topicRelations) {
    if (tr.policyId !== undefined) {
      assert.ok(epIds.has(tr.policyId), `topicRelation ${tr.id}: policyId "${tr.policyId}" not found`);
    }
  }
});

test("generated: all ids are unique within each collection", () => {
  if (!fs.existsSync(generatedPath)) return;
  const { topicRelations, findings, exclusionPolicies } = loadGenerated();
  for (const [name, arr] of [["topicRelations", topicRelations], ["findings", findings], ["exclusionPolicies", exclusionPolicies]]) {
    const seen = new Set();
    for (const item of arr) {
      assert.ok(!seen.has(item.id), `${name}: duplicate id "${item.id}"`);
      seen.add(item.id);
    }
  }
});

test("generated: matched-state TopicRelations have both paths", () => {
  if (!fs.existsSync(generatedPath)) return;
  const { topicRelations } = loadGenerated();
  for (const tr of topicRelations.filter((t) => t.state === "matched")) {
    assert.ok(typeof tr.upstreamPath === "string" && tr.upstreamPath.length > 0, `matched topicRelation ${tr.id} missing upstreamPath`);
    assert.ok(typeof tr.downstreamPath === "string" && tr.downstreamPath.length > 0, `matched topicRelation ${tr.id} missing downstreamPath`);
  }
});

test("generated: gap-state TopicRelations have reason", () => {
  if (!fs.existsSync(generatedPath)) return;
  const { topicRelations } = loadGenerated();
  for (const tr of topicRelations.filter((t) => t.state === "gap")) {
    assert.ok(typeof tr.reason === "string" && tr.reason.length > 0, `gap topicRelation ${tr.id} missing reason`);
  }
});
