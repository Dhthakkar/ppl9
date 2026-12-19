import { Team, VeteranPlayer } from '../types';

export const INITIAL_TEAMS: Team[] = [
  {
    id: 'gaumata-xi', name: 'Gaumata XI', short: 'GXI', group: 'A',
    colors: ['#F59E0B', '#7C2D12'], motto: 'Seva & Strength',
    players: [
      { name: 'Parth Tanna', role: 'Batter', price: 26000 },
      { name: 'Bhavesh J Daxini', role: 'All Rounder', price: 21000 },
      { name: 'Anish Thakkar', role: 'All Rounder', price: 20000 },
      { name: 'Navin Kariya', role: 'Batter', price: 9000 },
      { name: 'Nimesh Majethia', role: 'Batter', price: 8500 },
      { name: 'Thakkar Maharshi Nimeshbhai', role: 'All Rounder', price: 7000 },
      { name: 'Nirav Thakkar', role: 'Batter / WK', price: 2500 },
      { name: 'Kush Thakkar', role: 'Batter', price: 2000 },
      { name: 'Thakkar Hiren', role: 'Batter', price: 1500 },
      { name: 'Divyang Pratapbhai Jobanputra', role: 'Batter', price: 1500 },
      { name: 'Haresh Tanna', role: 'Batter', price: 1000 },
      { name: 'Smit Tanna', role: 'All Rounder (Icon/Capt)', price: 0 },
      { name: 'Mirchubhai Songhela', role: 'Batter (Icon)', price: 0 }
    ]
  },
  {
    id: 'vaishnodevi-indians', name: 'Vaishnodevi Indians', short: 'VDI', group: 'A',
    colors: ['#2563EB', '#1E3A8A'], motto: 'Blue Storm',
    players: [
      { name: 'Bharat Kotak', role: 'Batter', price: 41000 },
      { name: 'Samar Thakker', role: 'Batter', price: 15000 },
      { name: 'Biren Tanna', role: 'All Rounder', price: 14000 },
      { name: 'Navinbhai Shankarlal Jobanputra', role: 'Batter', price: 6000 },
      { name: 'Savai Ghanshyambhai Thakkar', role: 'Batter', price: 3500 },
      { name: 'Dipak Thakkar', role: 'Batter', price: 3000 },
      { name: 'Dhairya Thakkar', role: 'Batter', price: 2000 },
      { name: 'Bhavesh Jobanputra', role: 'Bowler', price: 2000 },
      { name: 'Praful Katira', role: 'Batter', price: 2000 },
      { name: 'Yash Kakkad', role: 'Batter', price: 1500 },
      { name: 'Dhruv Katira', role: 'Batter', price: 1500 },
      { name: 'Sunil Jobanputra', role: 'Batter (Icon/Capt)', price: 0 },
      { name: 'Mitul Thakkar', role: 'All Rounder (Icon)', price: 0 }
    ]
  },
  {
    id: 'vananova-titans', name: 'Vananova Titans', short: 'VNT', group: 'A',
    colors: ['#DC2626', '#7F1D1D'], motto: 'Rise of the Titans',
    players: [
      { name: 'Yogesh Dipchand Bhai Kotak', role: 'Batter', price: 22000 },
      { name: 'Prince Thakkar', role: 'Batter', price: 15000 },
      { name: 'Parth Acharya', role: 'All Rounder', price: 15000 },
      { name: 'Nakul Chandarana', role: 'All Rounder', price: 14000 },
      { name: 'Rohitbhai Jagdishbhai Kakkad', role: 'All Rounder', price: 9500 },
      { name: 'Vicky Kotak', role: 'Batter', price: 6500 },
      { name: 'Akshay Majethiya', role: 'Batter', price: 3500 },
      { name: 'Jitendra Kakkad', role: 'All Rounder', price: 3500 },
      { name: 'Thakkar Dhaval', role: 'Batter', price: 2500 },
      { name: 'Dhruv Jayeshbhai Palan', role: 'Batter', price: 2000 },
      { name: 'Sagar Majithiya', role: 'Batter', price: 1500 },
      { name: 'Prince Ruparel', role: 'All Rounder (Icon/Capt)', price: 0 },
      { name: 'Gautam', role: 'Batter (Icon)', price: 0 }
    ]
  },
  { id: 'parkar-shoes-power-hitters', name: 'Parkar Shoes Power Hitters', short: 'PSH', group: 'A', colors: ['#059669', '#064E3B'], motto: 'Power & Pace', players: [] },
  {
    id: 'thakkar-brothers', name: 'Thakkar Brothers', short: 'TKB', group: 'B',
    colors: ['#0284C7', '#0C4A6E'], motto: 'United We Strike',
    players: [
      { name: 'Naresh Anada', role: 'Batter', price: 31000 },
      { name: 'Anil Acharya', role: 'Batter', price: 26000 },
      { name: 'Hardik Palan (H Kumar)', role: 'Batter', price: 16000 },
      { name: 'Darshan Thakkar', role: 'Batter', price: 7500 },
      { name: 'Sidhant Kothari', role: 'Bowler', price: 6500 },
      { name: 'Sandip Jobanputra', role: 'Batter', price: 6000 },
      { name: 'Prakash Daxini', role: 'All Rounder', price: 3000 },
      { name: 'Ramesh Majithiya', role: 'All Rounder', price: 1000 },
      { name: 'Raghav Pujara', role: 'Batter', price: 1000 },
      { name: 'Abhishek A Halani', role: 'Batter', price: 1000 },
      { name: 'Rajnikant Daxini', role: 'Batter', price: 1000 },
      { name: 'Kush Thakkar', role: 'All Rounder (Icon/Capt)', price: 0 },
      { name: 'Harsh Chayla', role: 'Batter (Icon)', price: 0 }
    ]
  },
  { id: 'barsaat-blasters', name: 'Barsaat Blasters', short: 'BBL', group: 'B', colors: ['#7C3AED', '#4C1D95'], motto: 'Storm the Pitch', players: [] },
  { id: 'jaliyan-11', name: 'Jaliyan 11', short: 'J11', group: 'B', colors: ['#EA580C', '#7C2D12'], motto: 'Devotion & Grit', players: [] },
  { id: 'arvi-11', name: 'Arvi 11', short: 'ARV', group: 'B', colors: ['#DB2777', '#831843'], motto: 'Fearless Play', players: [] },
  {
    id: 'parker-tubes-challengers', name: 'Parker Tubes Challengers', short: 'PTC', group: 'C',
    colors: ['#D97706', '#78350F'], motto: 'Built Tough',
    players: [
      { name: 'Rudra Acharya', role: 'Batter', price: 21000 },
      { name: 'Yash Thakkar', role: 'Batter', price: 19000 },
      { name: 'Jaimin Thakkar', role: 'Bowler', price: 14000 },
      { name: 'Krish Acharya', role: 'Batter', price: 13000 },
      { name: 'Kamlesh Udecha', role: 'All Rounder', price: 8500 },
      { name: 'Rishit Ruparel', role: 'Batter', price: 8000 },
      { name: 'Tanmay Sanjay Majithiya', role: 'Batter', price: 3500 },
      { name: 'Kotak Harshil Nileshbhai', role: 'All Rounder', price: 3000 },
      { name: 'Krishna', role: 'All Rounder', price: 2000 },
      { name: 'Netra Thakkar', role: 'Batter', price: 1500 },
      { name: 'Maharshi', role: 'All Rounder', price: 1500 },
      { name: 'Manish Rameshkumar Thakkar', role: 'Batter (Icon/Capt)', price: 0 },
      { name: 'Nishant Ruparel', role: 'All Rounder (Icon)', price: 0 }
    ]
  },
  {
    id: 'dhyan-hitters', name: 'Dhyan Hitters', short: 'DHT', group: 'C',
    colors: ['#E11D48', '#881337'], motto: 'Focus & Firepower',
    players: [
      { name: 'Om Tanna', role: 'Batter / WK', price: 34000 },
      { name: 'Rushi Tanna', role: 'All Rounder', price: 21000 },
      { name: 'Paras Kakkad', role: 'All Rounder', price: 16000 },
      { name: 'Shravan', role: 'Batter', price: 5500 },
      { name: 'Rushabh Daxini', role: 'Batter', price: 4000 },
      { name: 'Namresh Thakkar', role: 'Batter', price: 3000 },
      { name: 'Priyanshu Thakkar', role: 'Batter', price: 3000 },
      { name: 'Amit Thakkar', role: 'Batter', price: 2500 },
      { name: 'Vijay Thakkar', role: 'Batter', price: 2000 },
      { name: 'Harsh Udecha', role: 'Batter', price: 1500 },
      { name: 'Chandrakant Thakkar', role: 'Bowler', price: 1000 },
      { name: 'Pratik Tanna', role: 'All Rounder (Icon/Capt)', price: 0 },
      { name: 'Shailesh Pujara', role: 'All Rounder (Icon)', price: 0 }
    ]
  },
  { id: 'pihu-royals', name: 'Pihu Royals', short: 'PRY', group: 'C', colors: ['#9333EA', '#3B0764'], motto: 'Royal Precision', players: [] },
  { id: 'krishiv-comreds', name: 'Krishiv Comreds', short: 'KCM', group: 'C', colors: ['#0D9488', '#134E4A'], motto: 'Brotherhood First', players: [] },
  { id: 'parker-riders', name: 'Parker Riders', short: 'PKR', group: 'D', colors: ['#4F46E5', '#1E1B4B'], motto: 'Ride to Victory', players: [] },
  { id: 'nr-dominators', name: 'NR Dominators', short: 'NRD', group: 'D', colors: ['#B91C1C', '#450A0A'], motto: 'Dominate Every Over', players: [] },
  { id: 'ramadhani-11', name: 'Ramadhani 11', short: 'R11', group: 'D', colors: ['#CA8A04', '#713F12'], motto: 'Faith & Fire', players: [] },
  { id: 'kavish-11', name: 'Kavish 11', short: 'K11', group: 'D', colors: ['#0891B2', '#164E63'], motto: 'Relentless Spirit', players: [] }
];

export const VETERANS_50_PLUS: VeteranPlayer[] = [
  { name: 'Pratap Tanna', age: 63, city: 'Ahmedabad' },
  { name: 'Sureshbhai Majithia', age: 62, city: 'Ahmedabad' },
  { name: 'Rajnikant Daxini', age: 60, city: 'Ahmedabad' },
  { name: 'Ramesh Tanna', age: 60, city: 'Bhabhar' },
  { name: 'Haresh Tanna', age: 58, city: 'Ahmedabad' },
  { name: 'Hasmukh Majithia', age: 54, city: 'Ahmedabad' },
  { name: 'Navinbhai Shankarlal Jobanputra', age: 53, city: 'Deesa' },
  { name: 'Prakash Daxini', age: 52, city: 'Ahmedabad' },
  { name: 'Jitendra Kakkad', age: 51, city: 'Ahmedabad' }
];
