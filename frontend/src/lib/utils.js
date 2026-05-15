export const SERVER_DEFAULT_API_KEY_SENTINEL = "__SERVER_DEFAULT__";

export function maskKey(key) {
  if (!key) {
    return "Not set";
  }
  if (key === SERVER_DEFAULT_API_KEY_SENTINEL) {
    return "Server managed";
  }
  if (key.length <= 8) {
    return `${key.slice(0, 2)}••••`;
  }
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

export function flattenToRows(value, prefix = "", row = {}) {
  if (Array.isArray(value)) {
    if (!value.length) {
      return [{ ...row, [prefix || "value"]: "" }];
    }

    const allObjects = value.every(
      (item) => item && typeof item === "object" && !Array.isArray(item),
    );

    if (allObjects) {
      return value.flatMap((item) => flattenToRows(item, prefix, { ...row }));
    }

    return [{ ...row, [prefix || "value"]: value.join(" | ") }];
  }

  if (value && typeof value === "object") {
    let rows = [{ ...row }];
    for (const [key, item] of Object.entries(value)) {
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      rows = rows.flatMap((currentRow) => flattenToRows(item, nextPrefix, currentRow));
    }
    return rows;
  }

  return [{ ...row, [prefix || "value"]: value ?? "" }];
}

export function convertToCsv(value) {
  const rows = flattenToRows(value);
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const escaped = (item) => `"${String(item ?? "").replaceAll('"', '""')}"`;

  return [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => escaped(row[header])).join(",")),
  ].join("\n");
}

export function downloadTextFile(filename, content, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function extractImageUrls(value) {
  const found = new Set();
  const pattern = /https?:\/\/[^\s"]+\.(?:png|jpg|jpeg|gif|webp|svg)/gi;

  function walk(item) {
    if (typeof item === "string") {
      const matches = item.match(pattern) || [];
      matches.forEach((match) => found.add(match));
      return;
    }

    if (Array.isArray(item)) {
      item.forEach(walk);
      return;
    }

    if (item && typeof item === "object") {
      Object.values(item).forEach(walk);
    }
  }

  walk(value);
  return [...found];
}

export function prettifyResult(result, kind = "json") {
  if (kind === "code") {
    return typeof result === "string" ? result : String(result ?? "");
  }

  if (typeof result === "string") {
    return result;
  }

  return JSON.stringify(result ?? {}, null, 2);
}

export function isOllamaModel(model) {
  return String(model || "").startsWith("ollama/");
}
