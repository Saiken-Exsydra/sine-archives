import type { ArchiveTopic } from './archiveRoutes';

const marks = {
  archive: (
    <>
      <path d="M6 32 32 19 58 32 32 45zM6 38 32 51 58 38M6 44 32 57 58 44M32 4v32" />
      <path d="M21 20Q32 20 32 7Q32 20 43 20Q32 20 32 33Q32 20 21 20" fill="currentColor" />
    </>
  ),
  book: (
    <>
      <path d="M5 19q14-1 27 10 13-11 27-10v28q-15-2-27 8-12-10-27-8zM10 15q14 0 22 14 8-14 22-14M32 29v26M1 25v26q16-2 31 6 15-8 31-6V25" />
      <path d="M32 4v15M25 11h14M19 5l9 13M45 5 36 18" />
    </>
  ),
  pages: (
    <>
      <path d="M13 4h34v46H13zM18 54h33V10M22 58h33V14M30 10v33M18 27h24" />
      <ellipse transform="rotate(45 30 27)" cx="30" cy="27" rx="13" ry="6" />
      <circle cx="30" cy="27" r="9" />
    </>
  ),
  primordials: (
    <>
      <circle cx="32" cy="32" r="22" />
      <circle cx="32" cy="32" r="12" />
      <circle cx="32" cy="32" r="7" />
      <circle cx="32" cy="32" r="3" fill="currentColor" />
      <path d="M2 32Q32 1 62 32Q32 63 2 32ZM32 2v12M32 50v12M12 11l5 5M52 11l-5 5M12 53l5-5M52 53l-5-5" />
    </>
  ),
  precursors: (
    <>
      <path d="M8 51V31a24 24 0 0 1 48 0v20M15 47V31a17 17 0 0 1 34 0v16M23 43V31a9 9 0 0 1 18 0v12M4 54h56M11 59h42M18 49h28M25 44h14M32 1v17M2 31h18M44 31h18" />
      <circle cx="32" cy="33" r="2.5" fill="currentColor" />
    </>
  ),
  time: (
    <>
      <circle cx="32" cy="32" r="27" strokeDasharray="1 4.3" />
      <path d="M14 10h36M14 54h36M18 10c0 17 28 27 28 44M46 10c0 17-28 27-28 44M20 18h24M23 48l9-6 9 6zM32 32v7" />
      <circle cx="32" cy="32" r="2.5" fill="currentColor" />
    </>
  ),
};

export function ArchiveMark({ topic }: { topic: ArchiveTopic }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {marks[topic]}
    </svg>
  );
}
