export interface MiniGptStep {
  id: string;
  title: string;
  description: string;
}

export const miniGptSteps: MiniGptStep[] = [
  {
    id: 'tokenization',
    title: 'Tokenization',
    description: 'Raw text is split into tokens (sub-word units) the model can map to integer IDs.',
  },
  {
    id: 'embeddings',
    title: 'Embeddings',
    description: 'Each token ID is mapped to a dense vector that encodes its meaning.',
  },
  {
    id: 'positional-info',
    title: 'Positional Information',
    description: "Positional encodings are added so the model knows each token's order in the sequence.",
  },
  {
    id: 'self-attention',
    title: 'Self-Attention',
    description:
      'Each token looks at every other token to decide what to pay attention to, via multi-head attention computing weighted relationships between tokens in parallel across multiple representation subspaces.',
  },
  {
    id: 'feed-forward',
    title: 'Feed Forward',
    description: 'A position-wise feed-forward network further transforms each token representation.',
  },
  {
    id: 'output',
    title: 'Output',
    description: 'A final linear + softmax layer predicts a probability distribution over the next token.',
  },
];

export const miniGptConcepts = [
  {
    id: 'self-attention',
    title: 'Self-Attention',
    explanation:
      'Self-attention lets each token compute a weighted sum over all other tokens in the sequence, so the model can capture relationships regardless of distance.',
  },
  {
    id: 'multi-head-attention',
    title: 'Multi-Head Attention',
    explanation:
      'Multiple attention "heads" run in parallel, each learning to focus on different relationships (e.g. syntax vs. meaning), then their outputs are combined.',
  },
  {
    id: 'backpropagation',
    title: 'Backpropagation',
    explanation:
      'During training, the error between predicted and actual next tokens is propagated backward through the network to update every weight via gradient descent.',
  },
];

export const miniGptDisclaimer =
  'Educational demo — this is a conceptual visualization of a decoder-only Mini-GPT, not a hosted production model.';
