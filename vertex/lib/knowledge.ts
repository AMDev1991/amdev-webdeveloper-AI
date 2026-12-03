import fs from "node:fs";
import path from "node:path";

export type KnowledgeSnippet = {
  source: string;
  content: string;
};

const knowledgeDir = path.join(process.cwd(), "knowledge");

const STOPWORDS = new Set([
  "el","la","los","las","un","una","de","del","y","o","que","en","por","para","con","sin","se","su","sus","a","al","lo","es","son","como","más","mas","no","si","the","and","or","of","to","in","for","with","without","a","an","is","are","how","what","do","you","your","i","we",
]);

export function loadKnowledge(): KnowledgeSnippet[] {
  try {
    return fs
      .readdirSync(knowledgeDir)
      .filter((file) => file.endsWith(".md"))
      .map((file) => ({
        source: `knowledge/${file}`,
        content: fs.readFileSync(path.join(knowledgeDir, file), "utf8"),
      }));
  } catch {
    return [];
  }
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

export function retrieveKnowledge(query: string, limit = 4): KnowledgeSnippet[] {
  const docs = loadKnowledge();
  const queryTokens = new Set(tokenize(query));
  if (queryTokens.size === 0) return docs.slice(0, limit);

  const scored = docs.map((doc) => {
    const tokens = tokenize(doc.content);
    let score = 0;
    for (const token of tokens) {
      if (queryTokens.has(token)) score += 1;
    }
    return { doc, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.doc);
}

export function redactSecrets(text: string): string {
  return text
    .replace(/(sk-[A-Za-z0-9_-]{10,})/g, "[REDACTED_API_KEY]")
    .replace(/(postgres(?:ql)?:\/\/[^\s'"`]+)/gi, "[REDACTED_DATABASE_URL]")
    .replace(/(password\s*=\s*)[^\s&]+/gi, "$1[REDACTED]")
    .replace(/(token\s*=\s*)[^\s&]+/gi, "$1[REDACTED]")
    .replace(/(api[_-]?key\s*=\s*)[^\s&]+/gi, "$1[REDACTED]");
}
