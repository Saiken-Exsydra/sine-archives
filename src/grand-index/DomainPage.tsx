import { HistoryPage } from '../history/HistoryPage';

export function DomainPage({ eventId, eraId }: { domain: 'history'; eventId?: string; eraId?: string }) {
  return <HistoryPage eventId={eventId} eraId={eraId} />;
}
