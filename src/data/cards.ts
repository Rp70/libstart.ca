// Only rules read on the library's own page. Check the page again before changing `checked`.
import type { Library, Province } from '../lib/schema';

export interface CardRule {
  id: string;
  library: string;
  province: Province;
  cities: string[];
  url: string;
  checked: string;
  who: { en: string; fr: string };
  bring: { en: string[]; fr: string[] };
}

export const cardRules: CardRule[] = [
  {
    id: 'calgary', library: 'Calgary Public Library', province: 'AB', cities: ['Calgary'],
    url: 'https://calgarylibrary.ca/card/', checked: '2026-12-25',
    who: { en: 'Free for residents of Calgary and surrounding Indigenous communities.', fr: 'Gratuite pour les résidents de Calgary et des communautés autochtones environnantes.' },
    bring: { en: ['The page we checked does not list documents. Ask the library before you go.'], fr: ['La page consultée n’indique pas les documents. Demandez à la bibliothèque avant de vous déplacer.'] },
  },
  {
    id: 'halifax', library: 'Halifax Public Libraries', province: 'NS', cities: ['Halifax', 'Dartmouth'],
    url: 'https://www.halifaxpubliclibraries.ca/membership/card/', checked: '2026-12-25',
    who: { en: 'Free for residents of Nova Scotia.', fr: 'Gratuite pour les résidents de la Nouvelle-Écosse.' },
    bring: {
      en: ['One piece of identification, for example a driver’s licence.', 'Under 14: an adult aged 19 or older signs, and both bring one piece of identification.'],
      fr: ['Une pièce d’identité, par exemple un permis de conduire.', 'Moins de 14 ans : un adulte d’au moins 19 ans signe, et les deux apportent une pièce d’identité.'],
    },
  },
  {
    id: 'ottawa', library: 'Ottawa Public Library', province: 'ON', cities: ['Ottawa'],
    url: 'https://about.biblioottawalibrary.ca/en/get-library-card', checked: '2026-12-25',
    who: { en: 'Free for Ottawa residents. Some others also qualify; fees apply to most people who live outside Ottawa.', fr: 'Gratuite pour les résidents d’Ottawa. D’autres personnes peuvent y avoir droit; la plupart des non-résidents paient des frais.' },
    bring: {
      en: ['Photo identification and proof of address.', 'Age 15 or younger: a parent’s signature.', 'No identification or permanent address? Visit a branch to get a card.'],
      fr: ['Une pièce d’identité avec photo et une preuve d’adresse.', '15 ans ou moins : la signature d’un parent.', 'Sans pièce d’identité ou adresse permanente? Visitez une succursale.'],
    },
  },
  {
    id: 'surrey', library: 'Surrey Libraries', province: 'BC', cities: ['Surrey'],
    url: 'https://surreylibraries.ca/get-library-card', checked: '2026-12-25',
    who: { en: 'People of all ages who live in Surrey or a neighbouring community.', fr: 'Les personnes de tous âges qui habitent Surrey ou une collectivité voisine.' },
    bring: {
      en: ['Current, original identification with your name, photo and address.', 'If your identification has no photo, bring 2 pieces. One must show your address.', 'Children under 12 come with a parent or guardian.'],
      fr: ['Une pièce d’identité originale et valide avec votre nom, votre photo et votre adresse.', 'Sans photo, apportez 2 pièces, dont une avec votre adresse.', 'Les enfants de moins de 12 ans viennent avec un parent ou un tuteur.'],
    },
  },
  {
    id: 'toronto', library: 'Toronto Public Library', province: 'ON', cities: ['Toronto'],
    url: 'https://tpl.ca/help/your-library-card/identification/', checked: '2026-12-25',
    who: { en: 'Toronto residents, and some others, such as people who work or study in Toronto. Others can pay a fee.', fr: 'Les résidents de Toronto et certaines autres personnes, par exemple celles qui y travaillent ou étudient. Les autres peuvent payer des frais.' },
    bring: {
      en: ['A driver’s licence or Ontario Photo ID card with your current address, or', 'One document with your name (such as a passport or permanent resident card) and one with your address (such as a recent bill).', 'No permanent address? Bring one document with your name, or a letter from a shelter or social agency.'],
      fr: ['Un permis de conduire ou une carte-photo de l’Ontario avec votre adresse actuelle, ou', 'Un document avec votre nom (passeport ou carte de résident permanent) et un avec votre adresse (facture récente).', 'Sans adresse permanente? Apportez un document avec votre nom, ou une lettre d’un refuge ou d’un organisme social.'],
    },
  },
];

export const cardRuleFor = (library: Library): CardRule | undefined =>
  cardRules.find((r) => r.province === library.province && !!library.city && r.cities.includes(library.city));
