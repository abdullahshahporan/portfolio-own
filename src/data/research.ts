// Research content. The owner named the methods below; descriptions, methodology and results are pending and must
// come from the owner before they appear. Nothing here claims an implementation or result.

export const research = {
  title: 'Secure and trustworthy AI systems.',
  // Plain-language lead for the homepage and the research page.
  lead: 'Can an AI answer stay trustworthy when its sources change?',
  summary:
    'I am studying how well published defences keep retrieval-augmented generation (RAG) trustworthy when the documents it reads are planted or altered.',
  status: 'Ongoing',
  focus: 'Security of retrieval-augmented generation (RAG)',
  context:
    'A RAG system answers a question by first retrieving documents and then letting a language model write from them. If an attacker can plant or alter what gets retrieved, the answer can be steered without touching the model.',
  question:
    'How well do current defences keep retrieval trustworthy when the corpus itself has been poisoned or corrupted?',
  // Named by the owner. Citations are added only after the owner confirms the exact papers.
  methods: ['PoisonedRAG', 'CorruptRAG', 'GARAG', 'RAGuard'],
  // Confirmed by the owner on 26 December 2026: the RAGuard under study is this paper (there is another of that name).
  citations: {
    RAGuard: {
      label: 'Cheng et al., 2025',
      title: 'Secure Retrieval-Augmented Generation against Poisoning Attacks',
      href: 'https://arxiv.org/abs/2510.25025',
    },
  },
  // From the handoff plan's description of the work; marked pending until the owner confirms it.
  approach: [
    { step: 'Survey', detail: 'Read the published attacks and defences and note their threat models.' },
    { step: 'Reproduce', detail: 'Run them against one shared RAG pipeline so results are comparable.' },
    { step: 'Compare', detail: 'Measure robustness and retrieval integrity under each attack.' },
    { step: 'Report', detail: 'Write up what holds, what breaks, and why.' },
  ],
  pending: ['Exact methodology', 'Citations for PoisonedRAG, CorruptRAG and GARAG', 'Datasets', 'Results', 'Publications'],
} as const;
