export const diveChapters = [
  { id: 'surface', lessons: ['redactory'] },
  { id: 'entry', lessons: ['entering', 'perception'] },
  { id: 'anchor', lessons: ['anchor-line', 'anchors'] },
  { id: 'strata', lessons: ['depth', 'anchor-depth', 'reach', 'depth-reach'] },
  { id: 'expression', lessons: ['routing'] },
  { id: 'configuration', lessons: ['release'] },
  { id: 'limits', lessons: ['overreach', 'sinking', 'drowning'] },
  { id: 'unknown', lessons: ['unknown', 'direct-nail'] },
] as const;

export type DiveLessonId = typeof diveChapters[number]['lessons'][number];
export const diveLessonIds = diveChapters.flatMap<DiveLessonId>(chapter => chapter.lessons);
