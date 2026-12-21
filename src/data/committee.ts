import { CommitteeMember } from '../types';

export const COMMITTEE_MEMBERS: CommitteeMember[] = [
  { name: 'Jitubhai Pankhi', role: 'PPL 09 Committee Member' },
  { name: 'Bhaveshbhai Daxini', role: 'PPL 09 Committee Member' },
  { name: 'Mahasukhbhai Tanna', role: 'PPL 09 Committee Member' },
  { name: 'Brijesh Songhela', role: 'PPL 09 Committee Member' },
  { name: 'Kamleshbhai Udecha', role: 'PPL 09 Committee Member' },
  { name: 'Parthbhai', role: 'PPL 09 Committee Member' },
  { name: 'Dhavalbhai Kariya', role: 'PPL 09 Committee Member' },
  { name: 'Nishant Majethiya', role: 'PPL 09 Committee Member' },
  { name: 'Nishant Ruparel', role: 'PPL 09 Committee Member' },
  { name: 'Smit Tanna', role: 'PPL 09 Committee Member' },
];

export const OFFICIAL_MATCH_DAYS = [
  { date: '18 Dec 2026', labelEn: 'Opening Ceremony (Fri Night)', labelGu: 'ઓપનિંગ સેરેમની (શુક્રવાર રાત્રે)' },
  { date: '19 Dec 2026', labelEn: 'Tournament Start (Sat)', labelGu: 'ટુર્નામેન્ટ શરૂઆત (શનિવાર)' },
  { date: '20 Dec 2026', labelEn: 'League Day 2 (Sun)', labelGu: 'લીગ મેચ દિવસ ૨ (રવિવાર)' },
  { date: '25 Dec 2026', labelEn: 'League Finale (Fri)', labelGu: 'લીગ અંતિમ દિવસ (શુક્રવાર)' },
  { date: '26 Dec 2026', labelEn: 'Quarterfinals & Semifinals (Sat)', labelGu: 'ક્વાર્ટર ફાઈનલ અને સેમિફાઈનલ (શનિવાર)' },
  { date: '27 Dec 2026', labelEn: 'Grand Final & Closing (Sun Night)', labelGu: 'ગ્રાન્ડ ફાઈનલ અને સમાપન (રવિવાર રાત્રે)' },
];

export const DEFAULT_SEVA_EVENTS: string[] = [
  'Each Run',
  'Entire Tournament Sixes',
  'Entire Tournament Fours',
  'Single Catch',
  'Every Four (4)',
  'Every Six (6)',
  '10 Runs',
  '20 Runs',
  '50 Runs',
  'Every Wicket',
  'Match Win',
];

export const GAUSHALA_FACTS = {
  founded: '1980 (46 Years of Gauseva)',
  trustReg: 'SHREE JALARAM GAU SEVA TRUST · Public Trust E-1213 (Banaskantha)',
  rescueLine: '098246 41000',
  ahmedabadOffice: '079 4032 4000',
  website: 'https://jalaramgauseva.com/',
  pillars: [
    {
      titleEn: '14,000+ Cows, Bulls & Calves',
      titleGu: '૧૪,૦૦૦+ ગાય, નંદી અને વાછરડા',
      descEn: 'Sheltered for life across 3 campuses (Bhabhar, Haridham, Dudhva) with 63 sheds, 300+ dedicated staff, and 5 fodder godowns storing 4 months of monsoon reserve.',
      descGu: 'ભાભર, હરિધામ અને દુધવા એમ ૩ કેમ્પસમાં ૬૩ શેડ, ૩૦૦+ સેવાભાવી સ્ટાફ અને ૫ ઘાસચારા ગોડાઉન સાથે આજીવન સંભાળ.',
    },
    {
      titleEn: "Asia's Largest Cow Hospital",
      titleGu: 'એશિયાની સૌથી મોટી ગૌ-હોસ્પિટલ',
      descEn: '8 specialized wards + 24/7 ICU staffed round the clock. Weekly surgeries (fracture plating, caesareans, plastic removal) and twice-yearly vaccinations.',
      descGu: '૮ વોર્ડ + ૨૪/૭ ICU, દર અઠવાડિયે ઓપરેશન (ફ્રેક્ચર, પ્લાસ્ટિક દૂર કરવું) અને વર્ષમાં બે વાર રસીકરણ.',
    },
    {
      titleEn: '200 km Rescue Network (22+ Ambulances)',
      titleGu: '૨૦૦ કિમી રેસ્ક્યુ નેટવર્ક (૨૨+ એમ્બ્યુલન્સ)',
      descEn: 'Answering ~200 emergency calls daily across Gujarat & Rajasthan (including Ahmedabad 154 km, Patan, Mehsana, Kutch, Banaskantha, and Barmer).',
      descGu: 'ગુજરાત અને રાજસ્થાનમાં દરરોજ ~૨૦૦ ઈમરજન્સી કોલ્સ પર તાત્કાલિક ગૌ-રેસ્ક્યુ (અમદાવાદ, પાટણ, મહેસાણા, કચ્છ, બનાસકાંઠા સહિત).',
    },
    {
      titleEn: 'Orphan Calves & Bird Sanctuary',
      titleGu: 'અનાથ વાછરડા અને પક્ષી સારવાર',
      descEn: '200–500 orphan calves hand-raised by bottle every year, plus 4,000+ pigeons, peacocks, ducks, and Uttarayan kite-injured birds treated and released.',
      descGu: 'દર વર્ષે ૨૦૦–૫૦૦ અનાથ વાછરડાનો હાથથી ઉછેર તથા ૪,૦૦૦+ કબૂતર, મોર અને ઉત્તરાયણમાં ઘાયલ પક્ષીઓની સારવાર.',
    },
  ],
  recoveryStages: [
    { stage: 'ICU', labelEn: 'Intensive Care · 24/7 Doctors', labelGu: 'ICU · ૨૪/૭ ડૉક્ટર્સની દેખરેખ' },
    { stage: 'Recovery', labelEn: 'Past Danger · Standing & Eating', labelGu: 'રિકવરી · જોખમમાંથી બહાર' },
    { stage: 'Healing', labelEn: 'Wounds & Fractures Mending', labelGu: 'હીલિંગ · ઘા અને ફ્રેક્ચર રૂઝાય છે' },
    { stage: 'General Care', labelEn: 'Measured Fodder & Daily Checks', labelGu: 'જનરલ કેર · નિયમિત ઘાસચારો' },
    { stage: 'Open Ground', labelEn: 'Lifelong Sanctuary at Haridham', labelGu: 'ખુલ્લું મેદાન · આજીવન આશ્રય' },
  ],
  sevaTiers: [
    { amount: '₹50', labelEn: "1 Cow's Care · 1 Day", labelGu: '૧ ગૌમાતાની ૧ દિવસની સેવા' },
    { amount: '₹1,100', labelEn: "1 Cow's Care · 1 Month", labelGu: '૧ ગૌમાતાની ૧ મહિનાની સેવા' },
    { amount: '₹6,000', labelEn: "1 Cow's Care · 6 Months", labelGu: '૧ ગૌમાતાની ૬ મહિનાની સેવા' },
    { amount: '₹12,000', labelEn: '1 Gaumata · Full Year', labelGu: '૧ ગૌમાતાની આખા વર્ષની સેવા' },
    { amount: '₹51,000', labelEn: 'Herd Fodder Seva', labelGu: 'સમગ્ર ગૌવંશ ઘાસચારો સેવા' },
    { amount: '₹60,000', labelEn: '5 Gaumata · Full Year', labelGu: '૫ ગૌમાતાની આખા વર્ષની સેવા' },
  ],
};
