export const diveLessonIds = [
  'redactory', 'entering', 'anchor-line', 'depth', 'sinking',
  'drowning', 'synchronization', 'void', 'shores',
] as const;

export type DiveLessonId = typeof diveLessonIds[number];

// Older links into the scroll sequence now open the corresponding interactive plate.
const previousLessons = new Map<string, DiveLessonId>([
  ['anchors', 'anchor-line'],
  ['page', 'entering'],
  ['perception', 'entering'],
  ['anchor-depth', 'depth'],
  ['reach', 'anchor-line'],
  ['depth-reach', 'depth'],
  ['routing', 'entering'],
  ['strike', 'entering'],
  ['release', 'entering'],
  ['return', 'entering'],
  ['direct-nail', 'entering'],
  ['instancing', 'entering'],
  ['reconfiguration', 'entering'],
  ['limits', 'sinking'],
  ['overreach', 'sinking'],
  ['unknown', 'shores'],
  ['reading', 'shores'],
]);

export function resolveDiveLesson(id: string) {
  return diveLessonIds.find(lesson => lesson === id) ?? previousLessons.get(id);
}
