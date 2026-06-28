export function jaccardSimilarity(a: string, b: string): number {
  const tokens = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean);

  const setA = new Set(tokens(a));
  const setB = new Set(tokens(b));
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const t of setA) if (setB.has(t)) intersection++;
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function combinedSimilarity(name1: string, desc1: string, name2: string, desc2: string) {
  const nameSim = jaccardSimilarity(name1, name2);
  const descSim = jaccardSimilarity(desc1, desc2);
  return nameSim * 0.4 + descSim * 0.6;
}
