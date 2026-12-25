// The research teaser's illustrative check: an answer is only given when every retrieved passage agrees.
// This illustrates the research question. It is not the method under study and not a measured result.

export type Passage = { source: string; text: string; claim: string };

export type Agreement = { agree: true; claim: string } | { agree: false; claims: string[] };

export function agreement(passages: readonly Passage[]): Agreement {
  const claims = [...new Set(passages.map((p) => p.claim))];
  return claims.length === 1 ? { agree: true, claim: claims[0] } : { agree: false, claims };
}
