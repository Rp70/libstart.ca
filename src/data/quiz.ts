// Every statement here matches something the site already says, with a link to that page.
// Do not add claims about services that have not been checked.
export interface QuizText { question: string; options: string[]; why: string; topic: string }
export interface Question {
  id: string;
  audience: 'newcomer' | 'local' | 'both';
  /** Index of the right option */
  answer: number;
  /** Path after /{lang}/ */
  more: string;
  en: QuizText;
  fr: QuizText;
}

export const questions: Question[] = [
  {
    id: 'card', audience: 'newcomer', answer: 1, more: 'get-a-card/#halifax',
    en: { topic: 'Who can get a card', question: 'Who can get a free card from Halifax Public Libraries?', options: ['Only Canadian citizens', 'Residents of Nova Scotia', 'Only homeowners', 'Only students'], why: 'Halifax Public Libraries says its card is free for residents of Nova Scotia. Each library sets its own rules, so check yours.' },
    fr: { topic: 'Qui peut obtenir une carte', question: 'Qui peut obtenir une carte gratuite des bibliothèques publiques de Halifax?', options: ['Seulement les citoyens canadiens', 'Les résidents de la Nouvelle-Écosse', 'Seulement les propriétaires', 'Seulement les étudiants'], why: 'Les bibliothèques publiques de Halifax indiquent que la carte est gratuite pour les résidents de la Nouvelle-Écosse. Chaque bibliothèque fixe ses règles.' },
  },
  {
    id: 'no-address', audience: 'newcomer', answer: 2, more: 'get-a-card/#toronto',
    en: { topic: 'Getting a card without a permanent address', question: 'In Toronto, what if you have no permanent address?', options: ['You cannot get a card', 'You must wait one year', 'You can bring a document with your name, or a letter from a shelter or social agency', 'You must pay a deposit'], why: 'Toronto Public Library lists this option on its identification page. Other libraries have their own rules.' },
    fr: { topic: 'Obtenir une carte sans adresse permanente', question: 'À Toronto, que faire sans adresse permanente?', options: ['Impossible d’obtenir une carte', 'Il faut attendre un an', 'On peut apporter un document avec son nom, ou une lettre d’un refuge ou d’un organisme social', 'Il faut verser un dépôt'], why: 'La Bibliothèque publique de Toronto indique cette possibilité sur sa page sur les pièces d’identité. Les autres bibliothèques ont leurs propres règles.' },
  },
  {
    id: 'privacy', audience: 'newcomer', answer: 0, more: 'new-to-canada/',
    en: { topic: 'Your privacy', question: 'Do public libraries have privacy rules about what you borrow?', options: ['Yes. Ask your library for its privacy policy', 'No, borrowing lists are public', 'Only for adults who pay', 'Only for e-books'], why: 'Public libraries have privacy rules about your account and what you borrow. Their privacy policy explains when information can be shared, for example when the law requires it.' },
    fr: { topic: 'Votre vie privée', question: 'Les bibliothèques publiques ont-elles des règles sur la confidentialité de vos emprunts?', options: ['Oui. Demandez la politique de confidentialité', 'Non, les listes d’emprunts sont publiques', 'Seulement pour les adultes qui paient', 'Seulement pour les livres numériques'], why: 'Les bibliothèques publiques ont des règles sur votre dossier et vos emprunts. Leur politique explique quand des renseignements peuvent être communiqués, par exemple si la loi l’exige.' },
  },
  {
    id: 'quiet', audience: 'newcomer', answer: 2, more: 'new-to-canada/',
    en: { topic: 'Noise and quiet spaces', question: 'Are libraries always completely silent?', options: ['Yes, silence is required everywhere', 'Only on weekdays', 'No. Many have children’s areas, groups and events', 'Only in the afternoon'], why: 'Many libraries have lively areas. Ask if there is a quiet space when you need one.' },
    fr: { topic: 'Bruit et espaces calmes', question: 'Les bibliothèques sont-elles toujours complètement silencieuses?', options: ['Oui, le silence est obligatoire partout', 'Seulement en semaine', 'Non. Plusieurs ont un coin des enfants, des groupes et des activités', 'Seulement l’après-midi'], why: 'Plusieurs bibliothèques ont des espaces animés. Demandez s’il y a un endroit calme.' },
  },
  {
    id: 'stay', audience: 'both', answer: 1, more: '',
    en: { topic: 'Wi-Fi and a place to sit', question: 'Do you have to buy something to sit and study at a library?', options: ['Yes, a drink or a book', 'No. You can usually stay to read or study without buying anything', 'Yes, a day pass', 'Only students can sit'], why: 'Libraries are places to read, study and use Wi-Fi or public computers. Opening hours and time limits differ.' },
    fr: { topic: 'Wi-Fi et un endroit où s’asseoir', question: 'Faut-il acheter quelque chose pour s’asseoir et étudier à la bibliothèque?', options: ['Oui, une boisson ou un livre', 'Non. On peut généralement rester pour lire ou étudier sans rien acheter', 'Oui, un laissez-passer d’un jour', 'Seuls les étudiants peuvent s’asseoir'], why: 'La bibliothèque permet de lire, d’étudier et d’utiliser le Wi-Fi ou un ordinateur public. Les heures et les limites de temps varient.' },
  },
  {
    id: 'language', audience: 'newcomer', answer: 3, more: 'new-to-canada/',
    en: { topic: 'Language practice', question: 'Where could you find English or French conversation practice?', options: ['Libraries never offer it', 'Only at universities', 'Only online with a fee', 'Many libraries run language practice groups'], why: 'Many libraries run language practice. Ask your library what it offers and whether you need to sign up.' },
    fr: { topic: 'Pratiquer une langue', question: 'Où peut-on pratiquer la conversation en français ou en anglais?', options: ['Les bibliothèques n’en offrent jamais', 'Seulement à l’université', 'Seulement en ligne et à ses frais', 'Plusieurs bibliothèques ont des groupes de pratique'], why: 'Plusieurs bibliothèques offrent des activités pour pratiquer une langue. Demandez ce qui est offert et s’il faut s’inscrire.' },
  },
  {
    id: 'things', audience: 'both', answer: 0, more: 'new-to-canada/',
    en: { topic: 'Library of Things', question: 'What is a "Library of Things"?', options: ['Items other than books that you can borrow, such as tools or instruments', 'A shop inside a library', 'A list of lost items', 'A museum of old books'], why: 'Some libraries lend things such as tools or instruments. Ask whether yours does, and what it costs.' },
    fr: { topic: 'La « bibliothèque d’objets »', question: 'Qu’est-ce qu’une « bibliothèque d’objets »?', options: ['Des objets autres que des livres à emprunter, comme des outils ou des instruments', 'Une boutique dans la bibliothèque', 'Une liste d’objets perdus', 'Un musée de vieux livres'], why: 'Certaines bibliothèques prêtent des objets, comme des outils ou des instruments. Demandez si la vôtre le fait et à quelles conditions.' },
  },
  {
    id: 'makerspace', audience: 'local', answer: 1, more: 'new-to-canada/',
    en: { topic: 'Makerspaces', question: 'What would you find in a library makerspace?', options: ['Only quiet desks', 'Tools for making things, such as a 3D printer', 'Items for sale', 'Returned books'], why: 'A makerspace is a space with tools for making things. Not every library has one, and there may be training or material fees.' },
    fr: { topic: 'Ateliers de fabrication', question: 'Que trouve-t-on dans un atelier de fabrication à la bibliothèque?', options: ['Seulement des bureaux calmes', 'Des outils pour fabriquer des choses, comme une imprimante 3D', 'Des articles à vendre', 'Les livres retournés'], why: 'C’est un espace avec des outils de fabrication. Toutes les bibliothèques n’en ont pas; une formation ou des frais de matériel peuvent s’appliquer.' },
  },
  {
    id: 'print', audience: 'both', answer: 2, more: 'accessibility/',
    en: { topic: 'Accessible books', question: 'What if you cannot read standard print?', options: ['Libraries cannot help', 'You must buy your own audiobooks', 'Ask about accessible formats, for example through NNELS or CELA', 'Only large print exists'], why: 'NNELS and CELA work with Canadian libraries to provide accessible books. Also ask your library about home delivery.' },
    fr: { topic: 'Livres accessibles', question: 'Que faire si vous ne pouvez pas lire les imprimés ordinaires?', options: ['La bibliothèque ne peut rien faire', 'Il faut acheter ses livres audio', 'Demander des formats accessibles, par exemple par le RNEB (NNELS) ou le CAÉB (CELA)', 'Seuls les gros caractères existent'], why: 'Le RNEB et le CAÉB collaborent avec les bibliothèques canadiennes pour offrir des livres accessibles. Informez-vous aussi de la livraison à domicile.' },
  },
  {
    id: 'fines', audience: 'both', answer: 3, more: 'new-to-canada/',
    en: { topic: 'Late returns', question: 'What happens if you return an item late?', options: ['Every library charges the same fine', 'No library charges anything', 'You lose your card forever', 'It depends on the library: some charge late fines, others do not'], why: 'Ask when you get your card. You may have to pay for lost or damaged items.' },
    fr: { topic: 'Les retards', question: 'Que se passe-t-il si un document est rendu en retard?', options: ['Toutes les bibliothèques imposent la même amende', 'Aucune bibliothèque ne demande rien', 'On perd sa carte pour toujours', 'Cela dépend : certaines imposent des frais de retard, d’autres non'], why: 'Renseignez-vous en obtenant votre carte. Vous pourriez devoir payer les documents perdus ou abîmés.' },
  },
];
