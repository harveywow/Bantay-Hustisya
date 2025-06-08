/*
  # Add Legal Rights Information

  1. New Data
    - Adds comprehensive legal rights information to the legal_rights_info table
    - Includes both English and Filipino translations
    - Covers police checkpoints, arrests, detention, searches, and anti-terrorism operations

  2. Categories
    - Police Checkpoints
    - Arrests
    - Detention
    - Search and Seizure
    - Anti-terrorism Operations
*/

INSERT INTO legal_rights_info (question, answer_en, answer_fil, category) VALUES
-- Police Checkpoints
(
  'What are my rights during a police checkpoint?',
  'During a police checkpoint, you have the right to:
1. Remain inside your vehicle unless there is a valid reason for you to step out
2. Undergo only a visual inspection; officers may look into your vehicle but cannot perform a physical search without your consent or probable cause
3. Refuse to answer incriminating questions; you have the right to remain silent beyond providing basic identification
4. Record the interaction as long as it does not interfere with the police operation
5. Verify the legitimacy of the checkpoint; a valid checkpoint should be well-lit, have proper signage, and be manned by uniformed personnel
6. Report any violations to the appropriate authorities if you believe your rights were infringed upon',
  'Sa isang police checkpoint, ikaw ay may mga sumusunod na karapatan:
1. Manatili sa loob ng iyong sasakyan maliban kung may wastong dahilan para ikaw ay bumaba
2. Sumailalim lamang sa visual inspection; maaaring tingnan ng mga pulis ang iyong sasakyan ngunit hindi sila maaaring magsagawa ng pisikal na paghahalughog nang walang pahintulot o probable cause
3. Tumanggi sa pagsagot ng mga tanong na maaaring magbigay ng ebidensya laban sa iyo; may karapatan kang manatiling tahimik maliban sa pagbibigay ng basic identification
4. I-record ang interaction basta hindi ito nakakasagabal sa operasyon ng pulis
5. Patunayan ang pagiging lehitimo ng checkpoint; ang isang wastong checkpoint ay dapat may sapat na ilaw, may tamang karatula, at may mga nakaunipormeng pulis
6. Mag-ulat ng anumang paglabag sa mga nararapat na awtoridad kung sa tingin mo ay nilabag ang iyong mga karapatan',
  'police_checkpoints'
),

-- Arrests
(
  'What are my rights upon arrest?',
  'Upon arrest, you have the right to:
1. Be informed of the reason for your arrest and the nature of the offense
2. Remain silent and not answer any questions without legal counsel present
3. Have competent and independent legal counsel preferably of your own choice
4. Be visited by immediate family members or a medical doctor if needed
5. Be released if no charges are filed within the legally prescribed period',
  'Sa oras ng pag-aresto, ikaw ay may mga sumusunod na karapatan:
1. Malaman ang dahilan ng pag-aresto at ang uri ng kasalanan
2. Manatiling tahimik at hindi sumagot ng mga tanong nang walang legal na tagapayo
3. Magkaroon ng mahusay at independiyenteng legal na tagapayo na mas mainam kung sarili mong pinili
4. Mabisita ng mga malapit na kapamilya o doktor kung kinakailangan
5. Mapalaya kung walang kaso ang naisampa sa loob ng legal na itinakdang panahon',
  'arrests'
),

-- Detention
(
  'What are my rights during detention?',
  'During detention, you have the right to:
1. Be treated humanely and not subjected to torture or degrading treatment
2. Access legal counsel and communicate with your lawyer at any time
3. Be informed of your rights and the charges against you
4. Receive medical attention if necessary
5. Challenge the legality of your detention through appropriate legal channels',
  'Sa panahon ng detensyon, ikaw ay may mga sumusunod na karapatan:
1. Tratuhin nang makatao at hindi sumailalim sa torture o mapang-abang pagtrato
2. Makipag-ugnayan sa legal na tagapayo at makausap ang iyong abogado anumang oras
3. Malaman ang iyong mga karapatan at ang mga kasong isinampa laban sa iyo
4. Tumanggap ng medikal na atensyon kung kinakailangan
5. Hamunin ang legalidad ng iyong detensyon sa pamamagitan ng naaangkop na legal na paraan',
  'detention'
),

-- Search and Seizure
(
  'What are my rights during a search and seizure operation?',
  'During a search and seizure operation, you have the right to:
1. Be shown a valid search warrant before the search is conducted
2. Be present during the search and have witnesses if possible
3. Ensure that only items listed in the warrant are seized
4. Receive a copy of the inventory of seized items
5. Challenge the legality of the search and seizure in court',
  'Sa operasyon ng paghahalughog at pagsamsam, ikaw ay may mga sumusunod na karapatan:
1. Makita ang wastong search warrant bago magsagawa ng paghahalughog
2. Manatili sa lugar habang isinasagawa ang paghahalughog at magkaroon ng mga saksi kung maaari
3. Tiyakin na ang mga bagay lamang na nakalista sa warrant ang kinukuha
4. Tumanggap ng kopya ng imbentaryo ng mga nakuhang bagay
5. Hamunin ang legalidad ng paghahalughog at pagsamsam sa korte',
  'search_and_seizure'
),

-- Anti-terrorism Operations
(
  'What are my rights during an anti-terrorism operation?',
  'During an anti-terrorism operation, you have the right to:
1. Be informed of the reason for your arrest and the nature of the offense
2. Remain silent and not answer any questions without legal counsel present
3. Have competent and independent legal counsel preferably of your own choice
4. Be visited by immediate family members or a medical doctor if needed
5. Challenge the legality of your detention through appropriate legal channels',
  'Sa operasyon laban sa terorismo, ikaw ay may mga sumusunod na karapatan:
1. Malaman ang dahilan ng pag-aresto at ang uri ng kasalanan
2. Manatiling tahimik at hindi sumagot ng mga tanong nang walang legal na tagapayo
3. Magkaroon ng mahusay at independiyenteng legal na tagapayo na mas mainam kung sarili mong pinili
4. Mabisita ng mga malapit na kapamilya o doktor kung kinakailangan
5. Hamunin ang legalidad ng iyong detensyon sa pamamagitan ng naaangkop na legal na paraan',
  'anti_terrorism'
);