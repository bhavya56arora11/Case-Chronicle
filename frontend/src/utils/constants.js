export const DIFFICULTY_COLORS = {
  beginner: 'text-green-500',
  intermediate: 'text-yellow-500',
  advanced: 'text-orange-500',
  expert: 'text-red-500',
};

export const EVIDENCE_TYPES = {
  physical: { label: 'Physical', color: 'amber' },
  document: { label: 'Document', color: 'blue' },
  report: { label: 'Report', color: 'purple' },
  testimony: { label: 'Testimony', color: 'green' },
  media: { label: 'Media', color: 'pink' },
};

export const CONNECTION_TYPES = {
  relates_to: { label: 'Related To', color: 'blue' },
  contradicts: { label: 'Contradicts', color: 'red' },
  proves: { label: 'Proves', color: 'green' },
  disproves: { label: 'Disproves', color: 'orange' },
};

export const EMOTIONAL_STATES = {
  calm: { emoji: '😐', label: 'Calm' },
  nervous: { emoji: '😰', label: 'Nervous' },
  defensive: { emoji: '😠', label: 'Defensive' },
  aggressive: { emoji: '😡', label: 'Aggressive' },
  cooperative: { emoji: '😊', label: 'Cooperative' },
};
