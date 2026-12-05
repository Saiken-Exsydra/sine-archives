import type { AssetId } from '../images/publication';
import type { Locale } from '../content';

type LocalizedText = Record<Locale, string>;
export interface Recording {
  id: string; title: string; artist: string | null; album: string | null; duration: number; cover: AssetId;
  subtitle: LocalizedText; mood: LocalizedText; summary: LocalizedText; year: string;
}

export const recordings: Recording[] = [
  {
    "id": "glass-server-archive",
    "title": "Glass Server Archive",
    "artist": "LeviG",
    "album": "Glass Server Archive",
    "duration": 181.92,
    "cover": "cover-glass-server-archive",
    "subtitle": {
      "en": "Standalone single",
      "pt-br": "Single independente"
    },
    "mood": {
      "en": "Archive ambient",
      "pt-br": "Ambientacao de arquivo"
    },
    "summary": {
      "en": "Cataloged as its own single release, with colder archive-facing atmosphere and isolated placement in the registry.",
      "pt-br": "Catalogada como single proprio, com atmosfera mais fria voltada ao arquivo e colocacao isolada no registro."
    },
    "year": "1127"
  },
  {
    "id": "lenore-is-here",
    "title": "LEn'Ore iS HerE_^!",
    "artist": "vaeltheryn",
    "album": "LEn'Ore iS HerE_^!",
    "duration": 162.26,
    "cover": "cover-lenore-is-here",
    "subtitle": {
      "en": "Lenore signal file",
      "pt-br": "Arquivo de sinal de Lenore"
    },
    "mood": {
      "en": "Signal intrusion",
      "pt-br": "Intrusao de sinal"
    },
    "summary": {
      "en": "A volatile Lenore recording indexed from the recovered upload set, paired with its dedicated eclipse cover.",
      "pt-br": "Uma gravacao volatil de Lenore indexada do conjunto recuperado, pareada com sua capa de eclipse dedicada."
    },
    "year": "1127"
  },
  {
    "id": "lenore",
    "title": "Le'nore",
    "artist": "vaeltheryn",
    "album": "Le'nore",
    "duration": 113.54,
    "cover": "cover-lenore",
    "subtitle": {
      "en": "Lenore track file",
      "pt-br": "Faixa de Lenore"
    },
    "mood": {
      "en": "Veiled presence",
      "pt-br": "Presenca velada"
    },
    "summary": {
      "en": "A compact Lenore theme from the recovered upload set, cataloged with its matching archive cover.",
      "pt-br": "Um tema compacto de Lenore vindo do conjunto recuperado, catalogado com sua capa correspondente."
    },
    "year": "1127"
  },
  {
    "id": "moonsick",
    "title": "Moonsick",
    "artist": "Skadi",
    "album": "Moonsick",
    "duration": 289.94,
    "cover": "cover-moonsick",
    "subtitle": {
      "en": "Quiet Moon motif",
      "pt-br": "Motivo da Quiet Moon"
    },
    "mood": {
      "en": "Cursed revelation",
      "pt-br": "Revelacao maldita"
    },
    "summary": {
      "en": "A song for the Quiet Moon layer: red rivers, distant attention, and the invitation behind Le'nore's final question.",
      "pt-br": "Uma cancao para a camada da Quiet Moon: rios vermelhos, atencao distante e o convite por tras da pergunta final de Le'nore."
    },
    "year": "1127"
  },
  {
    "id": "sistera-no-1",
    "title": "Sistera No 1",
    "artist": "Skadi",
    "album": "Gravitas",
    "duration": 234.91,
    "cover": "cover-sistera-no-1",
    "subtitle": {
      "en": "Private track file",
      "pt-br": "Faixa privada em arquivo"
    },
    "mood": {
      "en": "Recorded piece",
      "pt-br": "Peca gravada"
    },
    "summary": {
      "en": "A Wonderwall piece of light, inheritance, and old grief made tender: the sound of a family trying to turn miracle into something human enough to love.",
      "pt-br": "Uma peca Wonderwall de luz, heranca e luto antigo tornado terno: o som de uma familia tentando transformar milagre em algo humano o bastante para amar."
    },
    "year": "1127"
  },
  {
    "id": "tacet-lapis",
    "title": "Tacet Lapis",
    "artist": null,
    "album": null,
    "duration": 288,
    "cover": "cover-tacet-lapis",
    "subtitle": {
      "en": "Stone in silence",
      "pt-br": "Pedra em silencio"
    },
    "mood": {
      "en": "Low-lit lament",
      "pt-br": "Lamento em baixa luz"
    },
    "summary": {
      "en": "Recovered from an old jukebox, carrying the hush of dust, dim glass, and a room that forgot its own name before the music did.",
      "pt-br": "Recuperada de uma jukebox antiga, carregando o silencio de poeira, vidro fosco e um comodo que esqueceu o proprio nome antes que a musica esquecesse."
    },
    "year": "1127"
  },
  {
    "id": "wounded-crown-authority",
    "title": "Wounded Crown Authority",
    "artist": "vaeltheryn",
    "album": "Wounded Crown Authority",
    "duration": 174.96,
    "cover": "cover-wounded-crown-authority",
    "subtitle": {
      "en": "Authority track file",
      "pt-br": "Faixa de autoridade"
    },
    "mood": {
      "en": "Crowned fracture",
      "pt-br": "Fratura coroada"
    },
    "summary": {
      "en": "A recovered recording cataloged with the Wounded Crown cover, carrying the pressure of ritual authority and fracture.",
      "pt-br": "Uma gravacao recuperada catalogada com a capa Wounded Crown, carregando a pressao de autoridade ritual e fratura."
    },
    "year": "1127"
  }
];
