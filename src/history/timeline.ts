import type { Locale } from '../content';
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

const portugueseEras = eras.map(era => ({ ...era, ...era['pt-BR'] }));

export function historyErasFor(locale: Locale): readonly HistoryEra[] {
  return locale === 'pt-br' ? portugueseEras : HISTORY_ERAS;
}

export function historyEventsFor(locale: Locale): readonly HistoryEvent[] {
  if (locale === 'en') return HISTORY_EVENTS;
  return HISTORY_EVENTS.map(event => {
    return {
      ...event,
      ...event['pt-BR'],
      image: event.image && { ...event.image, ...event.image['pt-BR'] },
      links: event.links?.map(link => ({ ...link, label: link['pt-BR'] ?? link.label })),
    };
  });
}
