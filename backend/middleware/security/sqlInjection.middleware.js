const MAX_DEPTH = 20;
const SKIP_KEYS = new Set(["password", "currentPassword", "newPassword"]);

// Targeted SQL injection patterns requiring SQL syntax context to reduce false positives
// on normal names, addresses, emails, and admission messages.
const SQL_INJECTION_PATTERNS = [
  {
    name: "UNION SELECT",
    regex: /\bunion\s+(all\s+)?select\b/i,
  },
  {
    name: "Stacked SQL command",
    regex: /;\s*(drop|truncate|alter|delete|insert|update|create|grant|revoke)\s+(table|database|schema|index|from|into|user|role)\b/i,
  },
  {
    name: "Tautology injection",
    regex: /(['"`])\s*(or|and)\s+(['"`]?\s*[\w]+\s*['"`]?\s*=\s*['"`]?\s*[\w]+|\d+\s*=\s*\d+)/i,
  },
  {
    name: "Numeric boolean tautology",
    regex: /\b(or|and)\s+\d+\s*=\s*\d+\s*(--|#|\/\*|$)/i,
  },
  {
    name: "SQL comment with terminator",
    regex: /(['"`]\s*(--|#|\/\*))|(\/\*.*?\*\/)/i,
  },
  {
    name: "Time-based blind SQLi",
    regex: /\b(sleep\s*\(\s*\d+\s*\)|benchmark\s*\(|waitfor\s+delay\s*['"`]|pg_sleep\s*\(\s*\d+\s*\))/i,
  },
  {
    name: "SQL system procedure / schema probe",
    regex: /\b(xp_cmdshell|information_schema\.(tables|columns)|sysobjects|syscolumns)\b/i,
  },
  {
    name: "SQL file/command execution",
    regex: /\b(load_file\s*\(|into\s+(outfile|dumpfile)\s*['"`])/i,
  },
];

const checkStringForSql = (value) => {
  if (typeof value !== "string" || value.length === 0) return null;

  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.regex.test(value)) {
      return pattern.name;
    }
  }
  return null;
};

const scanForSqlInjection = (value, currentPath, depth = 0, keyName = "") => {
  if (depth > MAX_DEPTH || SKIP_KEYS.has(keyName)) {
    return null;
  }

  if (typeof value === "string") {
    const matched = checkStringForSql(value);
    if (matched) {
      return { pattern: matched, path: currentPath };
    }
    return null;
  }

  if (value === null || value === undefined || typeof value !== "object") {
    return null;
  }

  if (Buffer.isBuffer(value) || value instanceof Date || value instanceof RegExp) {
    return null;
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const hit = scanForSqlInjection(value[i], `${currentPath}[${i}]`, depth + 1, keyName);
      if (hit) return hit;
    }
    return null;
  }

  for (const [key, val] of Object.entries(value)) {
    const keyHit = checkStringForSql(key);
    if (keyHit) {
      return { pattern: keyHit, path: `${currentPath}.${key} (key)` };
    }
    const valHit = scanForSqlInjection(val, `${currentPath}.${key}`, depth + 1, key);
    if (valHit) return valHit;
  }

  return null;
};

/**
 * Defense-in-depth middleware that detects and blocks common SQL injection payloads
 * across req.body, req.query, and req.params (Express 5 safe).
 */
const preventSqlInjection = (req, res, next) => {
  const sources = [
    ["body", req.body],
    ["query", req.query],
    ["params", req.params],
  ];

  for (const [name, data] of sources) {
    const hit = scanForSqlInjection(data, name, 0);
    if (hit) {
      console.error(`[SECURITY] SQL injection blocked (${hit.pattern}) at ${hit.path}`);
      return res.status(400).json({
        error: "Invalid request payload",
        code: "SQL_INJECTION_BLOCKED",
        details: `Suspicious SQL pattern detected: ${hit.pattern}`,
      });
    }
  }

  next();
};

module.exports = { preventSqlInjection, scanForSqlInjection };
