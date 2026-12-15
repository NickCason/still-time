import type { Situation } from '../engine/types';

// Health situations are published only after every number is checked against
// a primary source (CDC, WHO, FDA, guideline bodies). Drafts live in an
// untracked body.drafts.ts that only the local dev server loads.
export const body: Situation[] = [];
