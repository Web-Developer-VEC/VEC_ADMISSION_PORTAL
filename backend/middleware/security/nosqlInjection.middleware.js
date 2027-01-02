const MAX_DEPTH = 20;
const PROTOTYPE_POLLUTION_KEYS = new Set(["__proto__", "constructor", "prototype"]);
// Catches bracketed MongoDB operators in Express 5's default "simple" query parser (e.g. email[$ne]=x).
const BRACKET_OPERATOR_KEY_REGEX = /\[\$[a-zA-Z_]/;

// Keys containing dots are rejected everywhere except inside projection maps (`fields`),
// which are already validated against an allowlist in application.controller.js.
const DOT_KEY_ALLOWED_PATHS = new Set(["body.fields", "query.fields"]);

/**
 * Recursively scans values for MongoDB operator keys ($...), dot-notation keys,
 * and prototype pollution keys. Safe for Express 5 (does not reassign req.query).
 */
const findNoSqlThreat = (value, currentPath, depth = 0) => {
  if (depth > MAX_DEPTH) {
    return { reason: "Payload nesting depth exceeded maximum limit", path: currentPath };
  }

  if (value === null || value === undefined || typeof value !== "object") {
    return null;
  }

  if (Buffer.isBuffer(value) || value instanceof Date || value instanceof RegExp) {
    return null;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const threat = findNoSqlThreat(value[i], `${currentPath}[${i}]`, depth + 1);
      if (threat) return threat;
    }
    return null;
  }

  const allowDotKeys = DOT_KEY_ALLOWED_PATHS.has(currentPath);

  for (const key of Object.keys(value)) {
    if (PROTOTYPE_POLLUTION_KEYS.has(key)) {
      return { reason: `Forbidden prototype key "${key}"`, path: `${currentPath}.${key}` };
    }

    if (key.startsWith("$") || BRACKET_OPERATOR_KEY_REGEX.test(key)) {
      return { reason: `Forbidden MongoDB operator key "${key}"`, path: `${currentPath}.${key}` };
    }

    if (!allowDotKeys && key.includes(".")) {
      return { reason: `Forbidden dot-notation key "${key}"`, path: `${currentPath}.${key}` };
    }

    const threat = findNoSqlThreat(value[key], `${currentPath}.${key}`, depth + 1);
    if (threat) return threat;
  }

  return null;
};

/**
 * Also inspects raw stringified JSON fields commonly submitted via multipart forms
 * (e.g. personalDetails, academics, preferences, docs, data).
 */
const inspectJsonStringField = (value, currentPath) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return null;

  try {
    const parsed = JSON.parse(trimmed);
    return findNoSqlThreat(parsed, currentPath, 0);
  } catch {
    return null;
  }
};

const preventNoSqlInjection = (req, res, next) => {
  const sources = [
    ["body", req.body],
    ["query", req.query],
    ["params", req.params],
  ];

  for (const [name, data] of sources) {
    const threat = findNoSqlThreat(data, name, 0);
    if (threat) {
      console.error(`[SECURITY] NoSQL injection blocked at ${threat.path}: ${threat.reason}`);
      return res.status(400).json({
        error: "Invalid request payload",
        code: "NOSQL_INJECTION_BLOCKED",
        details: threat.reason,
      });
    }
  }

  // Inspect stringified JSON fields in top-level body (multipart form payloads).
  if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
    for (const [key, val] of Object.entries(req.body)) {
      const threat = inspectJsonStringField(val, `body.${key}`);
      if (threat) {
        console.error(`[SECURITY] NoSQL injection blocked at ${threat.path}: ${threat.reason}`);
        return res.status(400).json({
          error: "Invalid request payload",
          code: "NOSQL_INJECTION_BLOCKED",
          details: threat.reason,
        });
      }
    }
  }

  next();
};

module.exports = { preventNoSqlInjection, findNoSqlThreat };
