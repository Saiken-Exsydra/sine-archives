import { parseLocation, type Location } from '../navigation';

export type ArchiveTelemetry = {
  ref: string;
  cat: string;
  status: string;
  indexCode: string;
};

export function shortSlug(value?: string, fallback = '001'): string {
  if (!value) return fallback;
  const cleaned = value.replace(/[^a-z0-9]/gi, '').toUpperCase();
  return cleaned.slice(0, 6) || fallback;
}

export function resolveArchiveTelemetry(
  input: Location | string,
  options?: { hash?: string; playing?: boolean },
): ArchiveTelemetry {
  const hash = typeof input === 'string' ? input : (options?.hash ?? '');
  const loc = typeof input === 'string' ? parseLocation(input) : input;
  const status = options?.playing ? 'AUDIO // LIVE' : 'SYSTEMS STATUS // NOMINAL';
  const normalizedHash = hash.replace(/^#/, '').replace(/\/$/, '');

  if (normalizedHash === '/soundtracks') {
    return { ref: 'SINE-AUD-008', cat: 'LISTENING ROOM', status, indexCode: 'AU' };
  }

  if (normalizedHash === 'archive-index') {
    return { ref: 'SINE-IDX-001', cat: 'GRAND INDEX', status, indexCode: '01' };
  }

  if (loc.home) {
    return { ref: 'SINE-ARC-000', cat: 'INSTITUTIONAL ENTRY', status, indexCode: '00' };
  }

  if (loc.domain === 'characters') {
    if (loc.section === 'dossier') {
      return {
        ref: `SINE-DOS-${shortSlug(loc.characterId)}`,
        cat: 'COMPLETE DOSSIER',
        status,
        indexCode: 'DR',
      };
    }
    if (loc.characterId) {
      return {
        ref: `SINE-IND-${shortSlug(loc.characterId)}`,
        cat: 'INDIVIDUAL RECORD',
        status,
        indexCode: 'IN',
      };
    }
    return { ref: 'SINE-REG-001', cat: 'REGISTRY OF INDIVIDUALS', status, indexCode: 'RG' };
  }

  if (loc.domain === 'history') {
    if (loc.historyEventId) {
      return {
        ref: `SINE-CHR-${shortSlug(loc.historyEventId)}`,
        cat: 'CHRONOLOGY ENTRY',
        status,
        indexCode: 'CH',
      };
    }
    if (loc.historyEraId) {
      return {
        ref: `SINE-ERA-${shortSlug(loc.historyEraId)}`,
        cat: 'IMPERIAL CHRONOLOGY',
        status,
        indexCode: 'ER',
      };
    }
    return { ref: 'SINE-CHR-000', cat: 'IMPERIAL CHRONOLOGY', status, indexCode: 'CH' };
  }

  if (loc.academy || loc.system === 'redactory') {
    if (loc.publicationId) {
      return {
        ref: `SINE-LIB-${shortSlug(loc.publicationId)}`,
        cat: 'APOCACHYNTHION MANUSCRIPT',
        status,
        indexCode: 'MS',
      };
    }
    if (loc.academy === 'library') {
      return { ref: 'SINE-LIB-000', cat: 'REDACTORY // THE LIBRARY', status, indexCode: 'LB' };
    }
    if (loc.academy === 'instruments') {
      return { ref: 'SINE-RED-INS', cat: 'REDACTORY // THE POINT', status, indexCode: 'IS' };
    }
    if (loc.academy === 'book') {
      return { ref: 'SINE-RED-BOK', cat: 'REDACTORY // THE BOOK', status, indexCode: 'BK' };
    }
    if (loc.anchor) {
      return { ref: 'SINE-RED-ANC', cat: 'REDACTORY // ANCHOR', status, indexCode: 'AN' };
    }
    if (loc.academy && loc.academy !== 'threshold') {
      return { ref: 'SINE-RED-DIV', cat: 'REDACTORY // THE DIVE', status, indexCode: 'DV' };
    }
    return { ref: 'SINE-RED-001', cat: 'REDACTORY // DOSSIER', status, indexCode: 'RD' };
  }

  if (loc.bloom || loc.system === 'bloom') {
    const view = loc.bloom ?? 'threshold';
    return {
      ref: `SINE-BLM-${view.slice(0, 3).toUpperCase()}`,
      cat: `BLOOM // ${view.toUpperCase()}`,
      status,
      indexCode: 'BL',
    };
  }

  if (loc.placeholder === 'divination') {
    return { ref: 'SINE-DIV-001', cat: 'DIVINATION // THRESHOLD', status, indexCode: 'DV' };
  }

  if (loc.placeholder === 'shores') {
    return { ref: 'SINE-SHR-000', cat: 'THE SHORES', status, indexCode: 'SH' };
  }

  if (loc.systemsArchive) {
    return { ref: 'SINE-ARC-SYS', cat: 'THE ARCHIVE // CORE', status, indexCode: 'AR' };
  }

  if (loc.valid) {
    return { ref: 'SINE-SYS-000', cat: 'THE INFINITE INDEX', status, indexCode: 'IX' };
  }

  return { ref: 'SINE-ARC-404', cat: 'UNINDEXED ROUTE', status, indexCode: 'XX' };
}
