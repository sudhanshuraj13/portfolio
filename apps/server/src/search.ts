export type Statement = { ps_number: string; title: string; full_description?: string };

export function search(statements: Statement[], query: string) {
  const terms = [...new Set(query.toLowerCase().match(/[a-z0-9]+/g))].filter(t => t.length > 2);
  const number = query.trim().match(/^#?(\d+)$/)?.[1];
  return statements.map((doc, index) => {
    // Multiple SIH editions reuse numbers. Use the row number within this snapshot.
    const id = String(index + 1);
    const title = doc.title.toLowerCase();
    const text = doc.full_description?.toLowerCase() || "";
    const matched = terms.reduce((n,t) => n + (title.includes(t) ? 2 : text.includes(t) ? 1 : 0), 0);
    const score = number ? Number(number === id) : matched / (2 * Math.max(terms.length, 1));
    return { id, title: doc.title, description: doc.full_description?.slice(0, 280),
      score, matchType: number ? "Dataset ID" : "Keywords" };
  }).filter(doc => doc.score > 0).sort((a,b) => b.score - a.score);
}
