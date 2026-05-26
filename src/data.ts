/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Institution, Teacher, Room, Exam, Candidate, ActivityLog } from './types';

export const INITIAL_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-1',
    name: 'Lycée Moulay Youssef',
    code: 'LMY-1002',
    city: 'Rabat',
    academy: 'Rabat-Salé-Kénitra',
    province: 'Rabat',
    address: 'Avenue Moulay Youssef, Rabat',
    phone: '+212 537 723 456',
    email: 'moulay.youssef@education.ma'
  },
  {
    id: 'inst-2',
    name: 'Lycée Hassan II',
    code: 'LH2-1005',
    city: 'Rabat',
    academy: 'Rabat-Salé-Kénitra',
    province: 'Rabat',
    address: 'Quartier Hassan, Rabat',
    phone: '+212 537 761 122',
    email: 'hassan2.rabat@education.ma'
  },
  {
    id: 'inst-3',
    name: 'Lycée Allal El Fassi',
    code: 'LAF-1011',
    city: 'Salé',
    academy: 'Rabat-Salé-Kénitra',
    province: 'Salé',
    address: 'Hay Salam, Salé',
    phone: '+212 537 812 344',
    email: 'allal.elfassi.sale@education.ma'
  }
];

export const INITIAL_ROOMS: Room[] = [
  { id: 'room-1', name: 'Salle Classique 101', building: 'Bloc A', floor: '1er Étage', capacity: 20, type: 'Standard', available: true },
  { id: 'room-2', name: 'Salle Classique 102', building: 'Bloc A', floor: '1er Étage', capacity: 20, type: 'Standard', available: true },
  { id: 'room-3', name: 'Salle Classique 103', building: 'Bloc A', floor: '1er Étage', capacity: 20, type: 'Standard', available: true },
  { id: 'room-4', name: 'Salle Informatique B1', building: 'Bloc B', floor: 'Rez-de-chaussée', capacity: 16, type: 'Standard', available: true },
  { id: 'room-5', name: 'Amphithéâtre Ibn Khaldoun', building: 'Grand Amphi', floor: 'Rez-de-chaussée', capacity: 40, type: 'Amphi', available: true },
  { id: 'room-6', name: 'Salle Intégrée Spécifique S1', building: 'Bloc C', floor: 'Rez-de-chaussée', capacity: 8, type: 'Special Needs', available: true },
  { id: 'room-7', name: 'Salle Classique 104', building: 'Bloc D', floor: '1er Étage', capacity: 20, type: 'Standard', available: true },
  { id: 'room-8', name: 'Salle Multi-usages 11', building: 'Bloc D', floor: 'Rez-de-chaussée', capacity: 18, type: 'Standard', available: false } // Unavailable Room
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'teach-1',
    firstName: 'Ahmed',
    lastName: 'El Mansouri',
    gender: 'M',
    subject: 'Mathématiques',
    institutionId: 'inst-1',
    phone: '+212 661 123 456',
    email: 'ahmed.elmansouri@education.ma',
    grade: 'Agrégé',
    maxSessionsPerDay: 2,
    unavailableDates: ['2026-06-17'], // Unavailable on Day 2 morning
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: ['room-4'], // Avoid computer lab
    bannedPartners: ['teach-10'],
    active: true
  },
  {
    id: 'teach-2',
    firstName: 'Fatima-Zahra',
    lastName: 'Bennani',
    gender: 'F',
    subject: 'Français',
    institutionId: 'inst-1',
    phone: '+212 662 234 567',
    email: 'fz.bennani@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-3',
    firstName: 'Rachid',
    lastName: 'Alami',
    gender: 'M',
    subject: 'Physique-Chimie',
    institutionId: 'inst-2',
    phone: '+212 663 345 678',
    email: 'rachid.alami@education.ma',
    grade: 'Agrégé',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-4',
    firstName: 'Amina',
    lastName: 'Jabri',
    gender: 'F',
    subject: 'Philosophie',
    institutionId: 'inst-1',
    phone: '+212 664 456 789',
    email: 'amina.jabri@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 1, // Only 1 session per day
    unavailableDates: [],
    preferredPeriods: ['Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-5',
    firstName: 'Youssef',
    lastName: 'Ezzaki',
    gender: 'M',
    subject: 'Éducation Islamique',
    institutionId: 'inst-2',
    phone: '+212 665 567 890',
    email: 'youssef.ezzaki@education.ma',
    grade: 'Middle',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-6',
    firstName: 'Khadija',
    lastName: 'Amrani',
    gender: 'F',
    subject: 'Sciences de la Vie et de la Terre (SVT)',
    institutionId: 'inst-3',
    phone: '+212 666 678 901',
    email: 'khadija.amrani@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-7',
    firstName: 'Mustapha',
    lastName: 'Choukri',
    gender: 'M',
    subject: 'Anglais',
    institutionId: 'inst-3',
    phone: '+212 667 789 012',
    email: 'mustapha.choukri@education.ma',
    grade: 'Middle',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-8',
    firstName: 'Laila',
    lastName: 'Bouaza',
    gender: 'F',
    subject: 'Langue Arabe',
    institutionId: 'inst-2',
    phone: '+212 668 890 123',
    email: 'laila.bouaza@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-9',
    firstName: 'Hicham',
    lastName: 'Fadli',
    gender: 'M',
    subject: 'Histoire-Géographie',
    institutionId: 'inst-1',
    phone: '+212 669 901 234',
    email: 'hicham.fadli@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-10',
    firstName: 'Zineb',
    lastName: 'Safi',
    gender: 'F',
    subject: 'Mathématiques',
    institutionId: 'inst-2',
    phone: '+212 670 012 345',
    email: 'zineb.safi@education.ma',
    grade: 'Agrégé',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: ['teach-1'],
    active: true
  },
  {
    id: 'teach-11',
    firstName: 'Mehdi',
    lastName: 'Karimi',
    gender: 'M',
    subject: 'Physique-Chimie',
    institutionId: 'inst-3',
    phone: '+212 671 123 456',
    email: 'mehdi.karimi@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-12',
    firstName: 'Najat',
    lastName: 'Tahiri',
    gender: 'F',
    subject: 'Informatique',
    institutionId: 'inst-1',
    phone: '+212 672 234 567',
    email: 'najat.tahiri@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 2,
    unavailableDates: [],
    preferredPeriods: ['Morning', 'Afternoon'],
    bannedRooms: [],
    bannedPartners: [],
    active: true
  },
  {
    id: 'teach-13',
    firstName: 'Karim',
    lastName: 'Badaoui',
    gender: 'M',
    subject: 'Traduction / Allemand',
    institutionId: 'inst-2',
    phone: '+212 673 345 678',
    email: 'karim.badaoui@education.ma',
    grade: 'Secondary',
    maxSessionsPerDay: 1, // Max workload limit
    unavailableDates: [],
    preferredPeriods: [],
    bannedRooms: [],
    bannedPartners: [],
    active: false // Inactive Teacher (e.g. sick leave)
  }
];

export const INITIAL_EXAMS: Exam[] = [
  // National Baccalaureate Exams - June 15 and 16, 2026
  {
    id: 'exam-1',
    title: 'Examen National du Baccalauréat - Session Ordinaire',
    level: 'Baccalaureate',
    stream: 'Sciences Mathématiques',
    subject: 'Mathématiques - Option A & B',
    duration: 240, // 4 hours
    date: '2026-06-15',
    session: 'Morning',
    coefficient: 9
  },
  {
    id: 'exam-2',
    title: 'Examen National du Baccalauréat - Session Ordinaire',
    level: 'Baccalaureate',
    stream: 'Sciences Physiques',
    subject: 'Physique-Chimie',
    duration: 180, // 3 hours
    date: '2026-06-15',
    session: 'Morning',
    coefficient: 7
  },
  {
    id: 'exam-3',
    title: 'Examen National du Baccalauréat - Session Ordinaire',
    level: 'Baccalaureate',
    stream: 'Sciences de la Vie et de la Terre (SVT)',
    subject: 'Sciences de la Vie et de la Terre',
    duration: 180, // 3 hours
    date: '2026-06-15',
    session: 'Afternoon',
    coefficient: 7
  },
  {
    id: 'exam-4',
    title: 'Examen National du Baccalauréat - Session Ordinaire',
    level: 'Baccalaureate',
    stream: 'Lettres et Sciences Humaines',
    subject: 'Philosophie',
    duration: 120, // 2 hours
    date: '2026-06-16',
    session: 'Morning',
    coefficient: 4
  },
  // Regional Exam (Premier Bac) - June 17, 2026
  {
    id: 'exam-5',
    title: 'Examen Régional Unifié (1ère année Bac)',
    level: 'Regional',
    stream: 'Toutes Branches Scientifiques',
    subject: 'Langue Française',
    duration: 120, // 2 hours
    date: '2026-06-17',
    session: 'Morning',
    coefficient: 4
  },
  {
    id: 'exam-6',
    title: 'Examen Régional Unifié (1ère année Bac)',
    level: 'Regional',
    stream: 'Toutes Branches Scientifiques',
    subject: 'Éducation Islamique',
    duration: 90, // 1.5 hours
    date: '2026-06-17',
    session: 'Afternoon',
    coefficient: 2
  }
];

export const INITIAL_CANDIDATES: Candidate[] = [
  // Regular Candidates (Lycée Moulay Youssef)
  { id: 'cand-1', massarCode: 'K131024351', firstName: 'Yassir', lastName: 'Idrissi', gender: 'M', stream: 'Sciences Mathématiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-2', massarCode: 'K131054322', firstName: 'Salma', lastName: 'Tazi', gender: 'F', stream: 'Sciences Mathématiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-3', massarCode: 'K132109435', firstName: 'Mehdi', lastName: 'Alaoui', gender: 'M', stream: 'Sciences Mathématiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-4', massarCode: 'K134511211', firstName: 'Hiba', lastName: 'Slaoui', gender: 'F', stream: 'Sciences Mathématiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  
  { id: 'cand-5', massarCode: 'K135912443', firstName: 'Anass', lastName: 'Benjelloun', gender: 'M', stream: 'Sciences Physiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-6', massarCode: 'K136781232', firstName: 'Meriem', lastName: 'Berrada', gender: 'F', stream: 'Sciences Physiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-7', massarCode: 'K131098273', firstName: 'Saad', lastName: 'Kabbaj', gender: 'M', stream: 'Sciences Physiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-8', massarCode: 'K130321456', firstName: 'Fatima', lastName: 'Naji', gender: 'F', stream: 'Sciences Physiques', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },

  { id: 'cand-9', massarCode: 'K141029341', firstName: 'Othmane', lastName: 'Tahiri', gender: 'M', stream: 'Sciences de la Vie et de la Terre (SVT)', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-10', massarCode: 'K142098311', firstName: 'Imane', lastName: 'Fassi', gender: 'F', stream: 'Sciences de la Vie et de la Terre (SVT)', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-11', massarCode: 'K143210452', firstName: 'Hamza', lastName: 'Amrani', gender: 'M', stream: 'Sciences de la Vie et de la Terre (SVT)', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-12', massarCode: 'K144093284', firstName: 'Yasmine', lastName: 'Zahir', gender: 'F', stream: 'Sciences de la Vie et de la Terre (SVT)', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: true, candidateType: 'Regular' }, // Special Needs Candidate!

  // Regular Candidates (Lycée Hassan II)
  { id: 'cand-13', massarCode: 'H131024351', firstName: 'Walid', lastName: 'Morad', gender: 'M', stream: 'Sciences Mathématiques', level: 'Baccalaureate', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-14', massarCode: 'H131054322', firstName: 'Siham', lastName: 'Cherkaoui', gender: 'F', stream: 'Sciences Mathématiques', level: 'Baccalaureate', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-15', massarCode: 'H132109435', firstName: 'Zakaria', lastName: 'Belkhayat', gender: 'M', stream: 'Sciences Physiques', level: 'Baccalaureate', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-16', massarCode: 'H134511211', firstName: 'Soukaina', lastName: 'Jamil', gender: 'F', stream: 'Sciences Physiques', level: 'Baccalaureate', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Regular' },

  // Free Candidates (Candidat Libre / Ahrar)
  { id: 'cand-17', massarCode: 'F120932451', firstName: 'Kamil', lastName: 'Bennis', gender: 'M', stream: 'Lettres et Sciences Humaines', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Free (Ahrar)' },
  { id: 'cand-18', massarCode: 'F120932452', firstName: 'Latifa', lastName: 'Slimani', gender: 'F', stream: 'Lettres et Sciences Humaines', level: 'Baccalaureate', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Free (Ahrar)' },
  { id: 'cand-19', massarCode: 'F120932453', firstName: 'Reda', lastName: 'Ouazzani', gender: 'M', stream: 'Lettres et Sciences Humaines', level: 'Baccalaureate', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Free (Ahrar)' },
  
  // Regional candidates
  { id: 'cand-20', massarCode: 'R131012345', firstName: 'Rania', lastName: 'Saidi', gender: 'F', stream: 'Toutes Branches Scientifiques', level: 'Regional', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-21', massarCode: 'R131012346', firstName: 'Youssef', lastName: 'Chraibi', gender: 'M', stream: 'Toutes Branches Scientifiques', level: 'Regional', institutionId: 'inst-1', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-22', massarCode: 'R131012347', firstName: 'Amir', lastName: 'Karam', gender: 'M', stream: 'Toutes Branches Scientifiques', level: 'Regional', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-23', massarCode: 'R131012348', firstName: 'Basma', lastName: 'Rachidi', gender: 'F', stream: 'Toutes Branches Scientifiques', level: 'Regional', institutionId: 'inst-2', specialNeeds: false, candidateType: 'Regular' },
  { id: 'cand-24', massarCode: 'R131012349', firstName: 'Ghali', lastName: 'Mansour', gender: 'M', stream: 'Toutes Branches Scientifiques', level: 'Regional', institutionId: 'inst-3', specialNeeds: false, candidateType: 'Regular' }
];

export const INITIAL_LOGS: ActivityLog[] = [
  { id: 'log-1', timestamp: '2026-05-26 10:15:00', user: 'Admin Rabat', action: 'Importation de la liste des enseignants (13)', icon: 'FileUp' },
  { id: 'log-2', timestamp: '2026-05-26 11:30:00', user: 'Directeur LMY', action: 'Configuration des locaux d\'examen (8 Salles)', icon: 'Home' },
  { id: 'log-3', timestamp: '2026-05-26 14:02:12', user: 'Admin Rabat', action: 'Création d\'un brouillon de calendrier d\'examen', icon: 'CalendarDays' }
];
