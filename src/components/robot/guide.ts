// Byte's shortcuts: what the site guide offers on each page. Jokes stay a secondary action (see jokes.ts).

export type ShortcutId = 'compiler' | 'rag' | 'source-check';

export const SHORTCUT_LABEL: Record<ShortcutId, string> = {
  compiler: 'Show the S++ compiler',
  rag: 'Explain RAG',
  'source-check': 'Try the source check',
};

/** What the research explainer shows, in two sentences. "Explain RAG" also plays the explainer. */
export const RAG_LINE =
  'RAG means an AI first looks up documents, then answers from them. If someone plants a false document, the answer can go wrong without anyone touching the model.';

/** The S++ case study, where "Show the S++ compiler" leads. */
export const COMPILER_PAGE = '/projects/s-plus-plus-compiler';

export function shortcutsFor(path: string): ShortcutId[] {
  if (path === '/') return ['compiler', 'rag', 'source-check'];
  return path === COMPILER_PAGE ? ['rag'] : ['compiler', 'rag'];
}
