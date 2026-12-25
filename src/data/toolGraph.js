const LABEL_ALIASES = { 'Next.js 16': 'Next.js' };
const NOT_TOOLS = new Set(['OOP', 'Console']);

// Nodes are tools named in the repos; an edge joins two tools listed in the same project's stack.
export default function toolGraph(studies) {
  const nodes = new Map();
  const edges = new Map();
  studies.forEach(({ stack = [] }) => {
    const tools = [...new Set(stack.map((t) => LABEL_ALIASES[t] || t).filter((t) => !NOT_TOOLS.has(t)))];
    tools.forEach((t) => nodes.set(t, (nodes.get(t) || 0) + 1));
    tools.forEach((a, i) => tools.slice(i + 1).forEach((b) => {
      const key = [a, b].sort().join('|');
      edges.set(key, (edges.get(key) || 0) + 1);
    }));
  });
  return { names: [...nodes.keys()], weights: nodes, edges: [...edges.keys()].map((key) => key.split('|')) };
}
