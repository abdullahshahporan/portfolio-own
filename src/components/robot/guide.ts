// Byte's shortcuts: what the site guide offers on each page. Jokes stay a secondary action (see jokes.ts).

export type ShortcutId = 'trace' | 'rag' | 'source-check';

export const SHORTCUT_LABEL: Record<ShortcutId, string> = {
  trace: 'Show compiler trace',
  rag: 'Explain RAG',
  'source-check': 'Try the source check',
};

/** Plain-language version of the research context on the research page. */
export const RAG_LINE =
  'RAG means an AI first looks up documents, then answers from them. If someone plants a false document, the answer can go wrong without anyone touching the model.';

export function shortcutsFor(path: string): ShortcutId[] {
  return path === '/research' ? ['source-check', 'rag'] : ['trace', 'rag'];
}
