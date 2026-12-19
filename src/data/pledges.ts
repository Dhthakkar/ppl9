import { Pledge } from '../types';

export const INITIAL_PLEDGES: Pledge[] = [
  { id: 'P1', donor: 'Tanna Family (Brother & Friends)', relation: 'Ahmedabad', targetType: 'player', targetName: 'Parth Tanna (Gaumata XI)', trigger: 'Every Boundary (4)', amount: 500, hits: 4, isSample: true, time: 'Live Matchday' },
  { id: 'P2', donor: 'Kotak Parivar', relation: 'Deesa / Ahmedabad', targetType: 'player', targetName: 'Bharat Kotak (Vaishnodevi Indians)', trigger: 'Every Six (6)', amount: 1100, hits: 2, isSample: true, time: 'Live Matchday' },
  { id: 'P3', donor: 'Thakkar Yuva Friends', relation: 'Bhabhar', targetType: 'team', targetName: 'Thakkar Brothers', trigger: 'Match Win', amount: 5100, hits: 1, isSample: true, time: 'Live Matchday' },
  { id: 'P4', donor: 'Pujara & Tanna Group', relation: 'Ahmedabad', targetType: 'player', targetName: 'Om Tanna (Dhyan Hitters)', trigger: 'Every Catch / Stumping', amount: 251, hits: 3, isSample: true, time: 'Live Matchday' },
  { id: 'P5', donor: 'Parkar Samaj Well-Wisher', relation: 'Gujarat', targetType: 'match', targetName: 'Any PPL 09 Match', trigger: 'Every Fifty (50+)', amount: 2100, hits: 2, isSample: true, time: 'Live Matchday' }
];
