const MAX_DEPTH = 20;
const SKIP_KEYS = new Set(["password", "currentPassword", "newPassword"]);

const XML_CONTENT_TYPE_REGEX = /^(application|text)\/(xml|xhtml\+xml)$|\+xml\b/i;

// Patterns targeting XML/XXE, entity expansion (billion laughs), CDATA smuggling,
// XPath injection, and embedded script tags.
const XML_INJECTION_PATTERNS = [
  {
    name: "XML declaration",
    regex: /<\?xml\b/i,
  },
  {
    name: "DOCTYPE declaration",
    regex: /<!doctype\b/i,
  },
  {
    name: "XML ENTITY / XXE declaration",
    regex: /<!entity\b/i,
  },
  {
    name: "External entity reference (SYSTEM/PUBLIC)",
    regex: /<!(?:entity|doctype)\b[^>]*\b(?:system|public)\s+['"]/i,
  },
  {
    name: "CDATA section",
    regex: /<!\[cdata\[/i,
  },
  {
    name: "Dangerous URI scheme inside markup",
    regex: /(?:file|php|expect|gopher|dict):\/\/[^\s"'<>]+/i,
  },
  {
    name: "XPath injection",
    regex: /(?:'\s*or\s*'[^']*'\s*=\s*'[^']*'|count\s*\(\s*\/\/\*|\]\s*\|\s*\/\/)/i,
  },
  {
    name: "Embedded script/SVG markup",
    regex: /<\s*(script|iframe|object|embed|svg)\b/i,
  },
];

const checkStringForXml = (value) => {
  if (typeof value !== "string" || value.length === 0) return null;

  for (const pattern of XML_INJECTION_PATTERNS) {
    if (pattern.regex.test(value)) {
      return pattern.name;
    }
  }
  return null;
};

const scanForXmlInjection = (value, currentPath, depth = 0, keyName = "") => {
  if (depth > MAX_DEPTH || SKIP_KEYS.has(keyName)) {
    return null;
  }

  if (typeof value === "string") {
    const matched = checkStringForXml(value);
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
      const hit = scanForXmlInjection(value[i], `${currentPath}[${i}]`, depth + 1, keyName);
      if (hit) return hit;
    }
    return null;
  }

  for (const [key, val] of Object.entries(value)) {
    const keyHit = checkStringForXml(key);
    if (keyHit) {
      return { pattern: keyHit, path: `${currentPath}.${key} (key)` };
    }
    const valHit = scanForXmlInjection(val, `${currentPath}.${key}`, depth + 1, key);
    if (valHit) return valHit;
  }

  return null;
};

/**
 * Rejects XML request Content-Types (this API accepts JSON and multipart/form-data only).
 * Safe to mount before express.json().
 */
const rejectXmlContentType = (req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  const mediaType = contentType.split(";")[0].trim();

  if (mediaType && XML_CONTENT_TYPE_REGEX.test(mediaType)) {
    console.error(`[SECURITY] XML Content-Type blocked (${mediaType}) for ${req.method} ${req.originalUrl}`);
    return res.status(415).json({
      error: "XML payloads are not supported",
      code: "XML_CONTENT_TYPE_BLOCKED",
    });
  }

  next();
};

/**
 * Scans req.body, req.query, and req.params for XML/XXE/XPath/script injection payloads
 * (Express 5 safe).
 */
const preventXmlInjection = (req, res, next) => {
  const sources = [
    ["body", req.body],
    ["query", req.query],
    ["params", req.params],
  ];

  for (const [name, data] of sources) {
    const hit = scanForXmlInjection(data, name, 0);
    if (hit) {
      console.error(`[SECURITY] XML/XXE injection blocked (${hit.pattern}) at ${hit.path}`);
      return res.status(400).json({
        error: "Invalid request payload",
        code: "XML_INJECTION_BLOCKED",
        details: `Suspicious XML pattern detected: ${hit.pattern}`,
      });
    }
  }

  next();
};

module.exports = {
  rejectXmlContentType,
  preventXmlInjection,
  scanForXmlInjection,
};
