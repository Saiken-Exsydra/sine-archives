import type { Locale } from '../content';
import { parseLocation, type BloomView, type DivinationView, type Location } from '../navigation';

const bloomChapters: Record<BloomView, string> = {
  threshold: 'A PRIMAVERA',
  garden: 'O JARDIM',
  flowers: 'AS FLOWERS',
  elementals: 'OS ELEMENTAIS',
  lineages: 'SUCESSÃO',
};

const divinationChapters: Record<DivinationView, string> = {
  threshold: 'INTRODUÇÃO',
  vessel: 'O RECEPTÁCULO',
  constellations: 'CONSTELAÇÕES',
  covenant: 'PACTO',
};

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
  options?: { hash?: string; playing?: boolean; locale?: Locale },
): ArchiveTelemetry {
  const hash = typeof input === 'string' ? input : (options?.hash ?? '');
  const loc = typeof input === 'string' ? parseLocation(input) : input;
  const pt = options?.locale === 'pt-br';
  const status = options?.playing
    ? (pt ? 'ÁUDIO // EM REPRODUÇÃO' : 'AUDIO // LIVE')
    : (pt ? 'SISTEMAS // OPERAÇÃO NORMAL' : 'SYSTEMS STATUS // NOMINAL');
  const normalizedHash = hash.replace(/^#/, '').replace(/\/$/, '');

  if (normalizedHash === '/soundtracks') {
    return { ref: 'SINE-AUD-008', cat: pt ? 'SALA DE AUDIÇÃO' : 'LISTENING ROOM', status, indexCode: 'AU' };
  }

  if (normalizedHash === 'archive-index') {
    return { ref: 'SINE-IDX-001', cat: pt ? 'GRANDE ÍNDICE' : 'GRAND INDEX', status, indexCode: '01' };
  }

  if (loc.home) {
    return { ref: 'SINE-ARC-000', cat: pt ? 'ENTRADA INSTITUCIONAL' : 'INSTITUTIONAL ENTRY', status, indexCode: '00' };
  }

  if (loc.domain === 'characters') {
    if (loc.section === 'dossier') {
      return {
        ref: `SINE-DOS-${shortSlug(loc.characterId)}`,
        cat: pt ? 'DOSSIÊ COMPLETO' : 'COMPLETE DOSSIER',
        status,
        indexCode: 'DR',
      };
    }
    if (loc.characterId) {
      return {
        ref: `SINE-IND-${shortSlug(loc.characterId)}`,
        cat: pt ? 'REGISTRO INDIVIDUAL' : 'INDIVIDUAL RECORD',
        status,
        indexCode: 'IN',
      };
    }
    return { ref: 'SINE-REG-001', cat: pt ? 'REGISTRO DE INDIVÍDUOS' : 'REGISTRY OF INDIVIDUALS', status, indexCode: 'RG' };
  }

  if (loc.terminal) {
    return { ref: 'CLEPSYDRA · 1568', cat: 'ORBITAL & LATTICE TELEMETRY', status, indexCode: 'GL' };
  }
  if (loc.domain === 'sine' && loc.sine) {
    if (loc.sine === 'overview') {
      return {
        ref: 'SINE-CRP-000',
        cat: pt ? 'REGISTRO CORPORATIVO' : 'CORPORATE RECORD',
        status,
        indexCode: 'SN',
      };
    }
    return {
      ref: `SINE-BRN-${shortSlug(loc.sine)}`,
      cat: pt ? 'REGISTRO DE RAMO' : 'BRANCH RECORD',
      status,
      indexCode: 'BR',
    };
  }
  if (loc.fleet) {
    return { ref: 'WVS · 1568', cat: 'CLIFFHAVEN // ' + loc.fleet.replaceAll('-', ' ').toUpperCase(), status, indexCode: 'WVS' };
  }
  if (loc.domain === 'history') {
    if (loc.historyEventId) {
      return {
        ref: `SINE-CHR-${shortSlug(loc.historyEventId)}`,
        cat: pt ? 'EVENTO DA CRONOLOGIA' : 'CHRONOLOGY ENTRY',
        status,
        indexCode: 'CH',
      };
    }
    const cat = pt ? 'CRONOLOGIA IMPERIAL' : 'IMPERIAL CHRONOLOGY';
    if (loc.historyEraId) {
      return {
        ref: `SINE-ERA-${shortSlug(loc.historyEraId)}`,
        cat,
        status,
        indexCode: 'ER',
      };
    }
    return { ref: 'SINE-CHR-000', cat, status, indexCode: 'CH' };
  }

  if (loc.academy || loc.system === 'redactory') {
    if (loc.publicationId) {
      return {
        ref: `SINE-LIB-${shortSlug(loc.publicationId)}`,
        cat: pt ? 'MANUSCRITO DO APOCACHYNTHION' : 'APOCACHYNTHION MANUSCRIPT',
        status,
        indexCode: 'MS',
      };
    }
    if (loc.academy === 'library') {
      return { ref: 'SINE-LIB-000', cat: pt ? 'REDACTORY // A BIBLIOTECA' : 'REDACTORY // THE LIBRARY', status, indexCode: 'LB' };
    }
    if (loc.academy === 'instruments') {
      return { ref: 'SINE-RED-INS', cat: pt ? 'REDACTORY // O POINT' : 'REDACTORY // THE POINT', status, indexCode: 'IS' };
    }
    if (loc.academy === 'book') {
      return { ref: 'SINE-RED-BOK', cat: pt ? 'REDACTORY // O LIVRO' : 'REDACTORY // THE BOOK', status, indexCode: 'BK' };
    }
    if (loc.anchor) {
      return { ref: 'SINE-RED-ANC', cat: 'REDACTORY // ANCHOR', status, indexCode: 'AN' };
    }
    if (loc.academy && loc.academy !== 'threshold') {
      return { ref: 'SINE-RED-DIV', cat: pt ? 'REDACTORY // O DIVE' : 'REDACTORY // THE DIVE', status, indexCode: 'DV' };
    }
    return { ref: 'SINE-RED-001', cat: pt ? 'REDACTORY // DOSSIÊ' : 'REDACTORY // DOSSIER', status, indexCode: 'RD' };
  }

  if (loc.bloom || loc.system === 'bloom') {
    const view = loc.bloom ?? 'threshold';
    return {
      ref: `SINE-BLM-${view.slice(0, 3).toUpperCase()}`,
      cat: `BLOOM // ${pt ? bloomChapters[view] : view.toUpperCase()}`,
      status,
      indexCode: 'BL',
    };
  }

  if (loc.divination) {
    const chapter = pt ? divinationChapters[loc.divination] : loc.divination.toUpperCase();
    return { ref: 'SINE-DIV-001', cat: 'DIVINATION // ' + chapter, status, indexCode: 'DV' };
  }

  if (loc.shores) {
    return { ref: 'SINE-SHR-000', cat: pt ? 'AS MARGENS' : 'THE SHORES', status, indexCode: 'SH' };
  }

  if (loc.systemsArchive) {
    return { ref: 'SINE-ARC-SYS', cat: pt ? 'O ARCHIVE // NÚCLEO' : 'THE ARCHIVE // CORE', status, indexCode: 'AR' };
  }

  if (loc.valid) {
    return { ref: 'SINE-SYS-000', cat: pt ? 'O ÍNDICE INFINITO' : 'THE INFINITE INDEX', status, indexCode: 'IX' };
  }

  return { ref: 'SINE-ARC-404', cat: pt ? 'ROTA NÃO INDEXADA' : 'UNINDEXED ROUTE', status, indexCode: 'XX' };
}
