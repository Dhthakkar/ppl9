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
  'Every Six (6)',
  'Every Four (4)',
  'Each Run',
  '10 Runs',
  '20 Runs',
  '50 Runs',
  'Fastest Fifty',
  'Every Wicket',
  'Hat-trick',
  'Maiden Over',
  'Single Catch',
  'Run Out',
  'Stumping',
  'Super Over',
  'Match Tie',
  'Last-Ball Win',
  'Team 150+ Total',
  'Match Win',
  'Entire Tournament Sixes',
  'Entire Tournament Fours',
];

export const GAUSHALA_FACTS = {
  founded: 'Serving Gaumata at Bhabhar (Banaskantha)',
  trustReg: 'SHREE JALARAM GAUSEVA TRUST · Public Trust E-1213 (Banaskantha)',
  dailyOperationalCost: '₹3,00,000 / day',
  rescueLine: '9824641000',
  ahmedabadOffice: '079 4032 4000',
  website: 'https://jalaramgauseva.org/',
  donateUrl: 'https://jalaramgauseva.org/donate.html',
  bankDetails: {
    trustName: 'Shree Jalaram Gauseva Trust',
    bankName: 'State Bank of India – Bhabhar',
    accountNo: '30583615451',
    ifsc: 'SBIN0002632',
    pan: 'AAHTS8640K',
    trustRegNo: 'E-1213 (Banaskantha)',
    email: 'jalaramgauseva11@gmail.com',
    address: 'At & Post - Bhabhar, Ta. Bhabhar, Dist. Banaskantha, North Gujarat - 385320',
  },
  pillars: [
    {
      titleEn: 'Daily Operational Need: ₹3,00,000 / Day',
      titleGu: 'દૈનિક ગૌસેવા ખર્ચ: ₹૩,૦૦,૦૦૦ / દિવસ',
      descEn: 'Per jalaramgauseva.org, daily fodder, shelter, and veterinary operations at Shree Jalaram Gaushala, Bhabhar require ₹3,00,000 every single day — sustained completely by community support.',
      descGu: 'jalaramgauseva.org મુજબ શ્રી જલારામ ગૌશાળા, ભાભરનો દૈનિક ઘાસચારો, આશ્રય અને સારવાર ખર્ચ ₹૩,૦૦,૦૦૦ પ્રતિ દિવસ છે, જે સમાજના સહયોગથી ચાલે છે.',
    },
    {
      titleEn: 'Rescue & 24-Hour Emergency Animal Ambulance',
      titleGu: '૨૪ કલાક ઈમરજન્સી ગૌ-રેસ્ક્યુ એમ્બ્યુલન્સ',
      descEn: 'Dedicated 24-hour emergency service vans rescue stray, abandoned, bleeding, injured, and pregnant cows and transport them rapidly for hospital treatment and rehabilitation.',
      descGu: 'અકસ્માતમાં ઘાયલ, બીમાર, અશક્ત અને નિરાધાર ગૌવંશને તાત્કાલિક સારવાર માટે ૨૪ કલાક ઈમરજન્સી એમ્બ્યુલન્સ સેવા.',
    },
    {
      titleEn: 'Veterinary Hospital & Lifelong Shelter',
      titleGu: 'વેટરનરી હોસ્પિટલ અને આજીવન આશ્રય',
      descEn: 'Providing expert medical relief, surgery, and peaceful lifelong shelter across Bhabhar and Haridham Gaushala campuses with dedicated caregivers.',
      descGu: 'ભાભર અને હરિધામ ગૌશાળા કેમ્પસમાં નિષ્ણાત ડૉક્ટર્સ દ્વારા સારવાર, ઓપરેશન અને આજીવન પ્રેમભર્યો આશ્રય.',
    },
    {
      titleEn: 'Injured Birds & Organic Gau-Seva Awareness',
      titleGu: 'ઘાયલ પક્ષી સારવાર અને ગૌ-સંવર્ધન',
      descEn: 'Dedicated care and feeding schemes for injured pigeons and birds alongside cow-centered organic agriculture awareness across Gujarat.',
      descGu: 'ઘાયલ કબૂતરો અને પક્ષીઓની સારવાર તથા નિભાવ સેવા, સાથે ગૌ-આધારિત પ્રાકૃતિક ખેતીનો પ્રચાર.',
    },
  ],
  recoveryStages: [
    { stage: 'Rescue', labelEn: '24/7 Emergency Van Pickup', labelGu: '૨૪/૭ ઈમરજન્સી એમ્બ્યુલન્સ રેસ્ક્યુ' },
    { stage: 'ICU', labelEn: 'Critical Care & Medical Relief', labelGu: 'ICU · તાત્કાલિક તબીબી સારવાર' },
    { stage: 'Healing', labelEn: 'Wound & Injury Recovery', labelGu: 'ઘા અને ઈજાની સંપૂર્ણ સારવાર' },
    { stage: 'Nutrition', labelEn: 'Daily Green & Dry Fodder', labelGu: 'દૈનિક લીલો અને સૂકો ઘાસચારો' },
    { stage: 'Sanctuary', labelEn: 'Lifelong Care at Bhabhar & Haridham', labelGu: 'ભાભર અને હરિધામમાં આજીવન આશ્રય' },
  ],
  // Verified verbatim from https://jalaramgauseva.org/donate.html
  sevaTiers: [
    { amount: '₹50', labelEn: '1 Gaumata · 1 Day Feed (Nibhav)', labelGu: '૧ ગૌમાતા · ૧ દિવસ નિભાવ' },
    { amount: '₹1,100', labelEn: '1 Gaumata · 1 Month Feed', labelGu: '૧ ગૌમાતા · ૧ મહિનો નિભાવ' },
    { amount: '₹6,000', labelEn: '1 Gaumata · 6 Months Feed', labelGu: '૧ ગૌમાતા · ૬ મહિના નિભાવ' },
    { amount: '₹12,000', labelEn: '1 Gaumata · 1 Year Feed', labelGu: '૧ ગૌમાતા · ૧ વર્ષ નિભાવ' },
    { amount: '₹21,000', labelEn: '1 Truck Green Grass', labelGu: '૧ ટ્રક લીલું ઘાસ' },
    { amount: '₹31,000', labelEn: '1 Truck Dry Grass', labelGu: '૧ ટ્રક સૂકું ઘાસ' },
    { amount: '₹60,000', labelEn: '5 Gaumata · 1 Year Feed', labelGu: '૫ ગૌમાતા · ૧ વર્ષ નિભાવ' },
    { amount: '₹1,11,000', labelEn: '11 Gaumata · 1 Year Feed', labelGu: '૧૧ ગૌમાતા · ૧ વર્ષ નિભાવ' },
  ],
};
