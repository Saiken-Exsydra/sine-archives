import erasRaw from '../content/history/eras.json?raw';
import eventsRaw from '../content/history/events.json?raw';
import {
  loadHistoryPublication,
  type EraAtmosphere,
  type EraId,
  type HistoryEra,
  type HistoryEvent,
  type HistoryImage,
  type HistoryLink,
} from '../content/history-publication';

export type { EraAtmosphere, EraId, HistoryEra, HistoryEvent, HistoryImage, HistoryLink };

const { eras, events } = loadHistoryPublication(erasRaw, eventsRaw, {
  includeDrafts: Boolean(import.meta.env.DEV),
});

export const HISTORY_ERAS: readonly HistoryEra[] = eras;
export const HISTORY_EVENTS: readonly HistoryEvent[] = events;

export function getEra(id: EraId): HistoryEra {
  return HISTORY_ERAS.find(era => era.id === id) ?? HISTORY_ERAS[0];
}

export function historyEventsFor(locale: 'en' | 'pt-br'): readonly HistoryEvent[] {
  if (locale === 'en') return HISTORY_EVENTS;
  return HISTORY_EVENTS.map(event => {
    const copy = event['pt-BR'];
    if (!copy) return event;
    return {
      ...event,
      ...copy,
      links: event.links?.map(link => ({ ...link, label: link['pt-BR'] ?? link.label })),
    };
  });
}
