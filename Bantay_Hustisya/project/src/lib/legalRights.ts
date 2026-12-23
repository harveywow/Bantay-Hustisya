import type { Language } from '../contexts/LanguageContext';

export const legalRightsData = [
  {
    id: 1,
    title: { en: "I'm at a police checkpoint", fil: "Nasa checkpoint ako" },
    question: "What are my rights during a police checkpoint?",
    questionFil: "Ano ang mga karapatan ko sa police checkpoint?",
    keywords: ['checkpoint', 'vehicle inspection', 'tsekpoint'],
    answer: "During a police checkpoint, you have the right to:\n1. Remain inside your vehicle unless there is a valid reason for you to step out\n2. Undergo only a visual inspection; officers may look into your vehicle but cannot perform a physical search without your consent or probable cause\n3. Refuse to answer incriminating questions; you have the right to remain silent beyond providing basic identification\n4. Record the interaction as long as it does not interfere with the police operation\n5. Verify the legitimacy of the checkpoint; a valid checkpoint should be well-lit, have proper signage, and be manned by uniformed personnel\n6. Report any violations to the appropriate authorities if you believe your rights were infringed upon",
    answerFil: "Sa isang police checkpoint, ikaw ay may mga sumusunod na karapatan:\n1. Manatili sa loob ng iyong sasakyan maliban kung may wastong dahilan para ikaw ay bumaba\n2. Sumailalim lamang sa visual inspection; maaaring tingnan ng mga pulis ang iyong sasakyan ngunit hindi sila maaaring magsagawa ng pisikal na paghahalughog nang walang pahintulot o probable cause\n3. Tumanggi sa pagsagot ng mga tanong na maaaring magbigay ng ebidensya laban sa iyo; may karapatan kang manatiling tahimik maliban sa pagbibigay ng basic identification\n4. I-record ang interaction basta hindi ito nakakasagabal sa operasyon ng pulis\n5. Patunayan ang pagiging lehitimo ng checkpoint; ang isang wastong checkpoint ay dapat may sapat na ilaw, may tamang karatula, at may mga nakaunipormeng pulis\n6. Mag-ulat ng anumang paglabag sa mga nararapat na awtoridad kung sa tingin mo ay nilabag ang iyong mga karapatan"
  },
  {
    id: 2,
    title: { en: "I'm being arrested", fil: "Inaaresto ako" },
    question: "What are my rights upon arrest?",
    questionFil: "Ano ang mga karapatan ko kapag inaresto ako?",
    keywords: ['arrest', 'aresto', 'inaresto', 'inaaresto', 'huli', 'hinuli', 'nahuli', 'dakip', 'dinakip'],
    answer: "Upon arrest, you have the right to:\n1. Be informed of the reason for your arrest and the nature of the offense\n2. Remain silent and not answer any questions without legal counsel present\n3. Have competent and independent legal counsel preferably of your own choice\n4. Be visited by immediate family members or a medical doctor if needed\n5. Be released if no charges are filed within the legally prescribed period",
    answerFil: "Sa oras ng pag-aresto, ikaw ay may mga sumusunod na karapatan:\n1. Malaman ang dahilan ng pag-aresto at ang uri ng kasalanan\n2. Manatiling tahimik at hindi sumagot ng mga tanong nang walang legal na tagapayo\n3. Magkaroon ng mahusay at independiyenteng legal na tagapayo na mas mainam kung sarili mong pinili\n4. Mabisita ng mga malapit na kapamilya o doktor kung kinakailangan\n5. Mapalaya kung walang kaso ang naisampa sa loob ng legal na itinakdang panahon"
  },
  {
    id: 3,
    title: { en: "I'm being held or detained", fil: "Nakakulong o nakadetine ako" },
    question: "What are my rights during detention?",
    questionFil: "Ano ang mga karapatan ko habang nakadetine?",
    keywords: ['detention', 'detain', 'jail', 'prison', 'custody', 'detine', 'nakadetine', 'detensyon', 'kulong', 'kinulong', 'ikinulong', 'nakakulong', 'nakulong', 'bilanggo'],
    answer: "During detention, you have the right to:\n1. Be treated humanely and not subjected to torture or degrading treatment\n2. Access legal counsel and communicate with your lawyer at any time\n3. Be informed of your rights and the charges against you\n4. Receive medical attention if necessary\n5. Challenge the legality of your detention through appropriate legal channels",
    answerFil: "Sa panahon ng detensyon, ikaw ay may mga sumusunod na karapatan:\n1. Tratuhin nang makatao at hindi sumailalim sa torture o mapang-abang pagtrato\n2. Makipag-ugnayan sa legal na tagapayo at makausap ang iyong abogado anumang oras\n3. Malaman ang iyong mga karapatan at ang mga kasong isinampa laban sa iyo\n4. Tumanggap ng medikal na atensyon kung kinakailangan\n5. Hamunin ang legalidad ng iyong detensyon sa pamamagitan ng naaangkop na legal na paraan"
  },
  {
    id: 4,
    title: { en: "They want to search my home or things", fil: "Gusto nilang maghalughog" },
    question: "What are my rights during a search and seizure operation?",
    questionFil: "Ano ang mga karapatan ko kapag may paghahalughog at pagsamsam?",
    keywords: ['search', 'raid', 'warrant', 'seiz', 'halughog', 'halughug', 'hinalughug', 'hinalughog', 'paghahalughog', 'samsam', 'sinamsam', 'kinapkapan'],
    answer: "During a search and seizure operation, you have the right to:\n1. Be shown a valid search warrant before the search is conducted\n2. Be present during the search and have witnesses if possible\n3. Ensure that only items listed in the warrant are seized\n4. Receive a copy of the inventory of seized items\n5. Challenge the legality of the search and seizure in court",
    answerFil: "Sa operasyon ng paghahalughog at pagsamsam, ikaw ay may mga sumusunod na karapatan:\n1. Makita ang wastong search warrant bago magsagawa ng paghahalughog\n2. Manatili sa lugar habang isinasagawa ang paghahalughog at magkaroon ng mga saksi kung maaari\n3. Tiyakin na ang mga bagay lamang na nakalista sa warrant ang kinukuha\n4. Tumanggap ng kopya ng imbentaryo ng mga nakuhang bagay\n5. Hamunin ang legalidad ng paghahalughog at pagsamsam sa korte"
  },
  {
    id: 5,
    title: { en: "It's an anti-terrorism operation", fil: "Operasyon ito laban sa terorismo" },
    question: "What are my rights during an anti-terrorism operation?",
    questionFil: "Ano ang mga karapatan ko sa operasyon laban sa terorismo?",
    keywords: ['terror', 'anti-terror', 'teroris'],
    answer: "During an anti-terrorism operation, you have the right to:\n1. Be informed of the reason for your arrest and the nature of the offense\n2. Remain silent and not answer any questions without legal counsel present\n3. Have competent and independent legal counsel preferably of your own choice\n4. Be visited by immediate family members or a medical doctor if needed\n5. Challenge the legality of your detention through appropriate legal channels",
    answerFil: "Sa operasyon laban sa terorismo, ikaw ay may mga sumusunod na karapatan:\n1. Malaman ang dahilan ng pag-aresto at ang uri ng kasalanan\n2. Manatiling tahimik at hindi sumagot ng mga tanong nang walang legal na tagapayo\n3. Magkaroon ng mahusay at independiyenteng legal na tagapayo na mas mainam kung sarili mong pinili\n4. Mabisita ng mga malapit na kapamilya o doktor kung kinakailangan\n5. Hamunin ang legalidad ng iyong detensyon sa pamamagitan ng naaangkop na legal na paraan"
  }
];

// Checked in this order when a question matches two topics equally.
const topicPriority = [5, 1, 2, 3, 4];

// Keywords match from the start of a word, so "search" does not match "research".
const countMatches = (question: string, keywords: string[]) =>
  keywords.filter(keyword => new RegExp(`\\b${keyword}`, 'i').test(question)).length;

export type RightsTopic = (typeof legalRightsData)[number];

export const findTopic = (question: string): RightsTopic | null => {
  let best: RightsTopic | null = null;
  let bestCount = 0;
  for (const id of topicPriority) {
    const topic = legalRightsData.find(item => item.id === id)!;
    const count = countMatches(question, topic.keywords);
    if (count > bestCount) {
      best = topic;
      bestCount = count;
    }
  }
  return best;
};

// Answers are an intro line followed by numbered lines.
export const rightsOf = (topic: RightsTopic, language: Language) =>
  (language === 'en' ? topic.answer : topic.answerFil)
    .split('\n')
    .slice(1)
    .map(line => line.replace(/^\d+\.\s*/, ''));
