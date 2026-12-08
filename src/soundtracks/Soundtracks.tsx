import { lazy, Suspense, useEffect, useState } from 'react';
import { useSoundtracksOpen } from './location';

const ListeningRoomShell = lazy(() => import('./ListeningRoom'));

export function Soundtracks() {
  const open = useSoundtracksOpen();
  const [mounted, setMounted] = useState(open);
  useEffect(() => { if (open) setMounted(true); }, [open]);
  if (!mounted && !open) return null;
  return <Suspense fallback={null}><ListeningRoomShell open={open} /></Suspense>;
}
