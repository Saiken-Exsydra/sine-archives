export const diveLessonIds = [
  'redactory', 'anchor-line', 'entering', 'depth', 'routing',
  'strike', 'release', 'return', 'limits', 'sinking', 'drowning', 'void', 'shores',
] as const;

export type DiveLessonId = typeof diveLessonIds[number];

const previousLessons = new Map<string, DiveLessonId>([
  ['anchors', 'anchor-line'],
  ['page', 'entering'],
  ['perception', 'entering'],
  ['anchor-depth', 'depth'],
  ['reach', 'depth'],
  ['depth-reach', 'depth'],
  ['direct-nail', 'strike'],
  ['instancing', 'release'],
  ['reconfiguration', 'release'],
  ['overreach', 'limits'],
  ['unknown', 'shores'],
  ['reading', 'shores'],
]);

export function resolveDiveLesson(id: string) {
  return diveLessonIds.find(lesson => lesson === id) ?? previousLessons.get(id);
}
