import type { ImageSourcePropType } from 'react-native';

/**
 * Photos of the reciters, from Wikimedia Commons, cropped to the face. Each
 * keeps its credit, licence and source page, shown in the app. A reciter
 * without a freely licensed photo shows an initial instead.
 *
 * The origin of the photos marked "check" is thinly documented on Commons;
 * confirm or replace them before a public release (docs/CHECKLIST.md).
 */
export interface ReciterPhoto {
  image: ImageSourcePropType;
  name: string;
  credit: string;
  licence: string;
  source: string;
}

const FILE = 'https://commons.wikimedia.org/wiki/File:';

export const RECITER_PHOTOS = {
  sudais: {
    image: require('../../../../assets/reciters/sudais.jpg'),
    name: 'as-Sudais',
    credit: "Prime Minister's Office, Government of India (2011)",
    licence: 'GODL-India',
    source: `${FILE}Abdul-Rahman_Al-Sudais_(Cropped,_2011).jpg`,
  },
  shuraym: {
    image: require('../../../../assets/reciters/shuraym.jpg'),
    name: 'ash-Shuraym',
    credit: "Vice President's Secretariat, Government of India (2012)",
    licence: 'GODL-India',
    source: `${FILE}The_IMAM_of_Holy_Mosque_in_Makka_Al_Mukarramah,_Saudi_Arabia,_Sheikh_Dr._Saud_Bin_Ibrahem_Al_Shuraim_meeting_the_Vice_President,_Shri_Mohd._Hamid_Ansari,_in_New_Delhi_on_March_03,_2012_(cropped).jpg`,
  },
  // check
  abdulBasit: {
    image: require('../../../../assets/reciters/abdul_basit.jpg'),
    name: 'Abdul Basit',
    credit: 'Muslim News, 4 November 1966',
    licence: 'Public domain',
    source: `${FILE}Abdul_Basit_Abd_us-Samad_in_South_Africa_in_1966_(3)_(cropped).jpg`,
  },
  // check
  husary: {
    image: require('../../../../assets/reciters/husary.jpg'),
    name: 'al-Husary',
    credit: 'Zubairkhan1',
    licence: 'Public domain',
    source: `${FILE}Hussary.jpg`,
  },
  // check
  minshawi: {
    image: require('../../../../assets/reciters/minshawi.jpg'),
    name: 'al-Minshawi',
    credit: 'Unknown photographer, via alfeqh.com',
    licence: 'Public domain',
    source: `${FILE}Elminshwey.jpg`,
  },
  // check
  afasy: {
    image: require('../../../../assets/reciters/afasy.jpg'),
    name: 'al-Afasy',
    credit: 'quranic.ru',
    licence: 'Copyrighted free use',
    source: `${FILE}%D0%9C%D0%B8%D1%88%D0%B0%D1%80%D0%B8_%D0%A0%D0%B0%D1%88%D0%B8%D0%B4.jpg`,
  },
} satisfies Record<string, ReciterPhoto>;

export type ReciterPhotoId = keyof typeof RECITER_PHOTOS;
