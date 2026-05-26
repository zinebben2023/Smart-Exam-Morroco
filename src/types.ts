/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Institution {
  id: string;
  name: string;
  code: string;
  city: string;
  academy: string;
  province: string;
  address: string;
  phone: string;
  email: string;
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  subject: string;
  institutionId: string;
  phone: string;
  email: string;
  grade: 'Secondary' | 'Agrégé' | 'Middle';
  maxSessionsPerDay: number;
  unavailableDates: string[]; // ISO Dates e.g., "2026-06-15"
  preferredPeriods: ('Morning' | 'Afternoon')[];
  bannedRooms: string[]; // Room IDs
  bannedPartners: string[]; // Teacher IDs
  active: boolean;
}

export type CandidateType = 'Regular' | 'Free (Ahrar)';

export interface Candidate {
  id: string;
  massarCode: string; // e.g. K13421394
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  stream: string; // e.g., "Mathematical Sciences", "Physical Sciences", "Literature"
  level: 'Baccalaureate' | 'Regional';
  institutionId: string;
  specialNeeds: boolean;
  candidateType: CandidateType;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  floor: string;
  capacity: number;
  type: 'Standard' | 'Amphi' | 'Special Needs';
  available: boolean;
}

export type SessionType = 'Morning' | 'Afternoon';

export interface Exam {
  id: string;
  title: string;
  level: 'Baccalaureate' | 'Regional';
  stream: string; // e.g., "Mathematical Sciences", "Physical Sciences", etc.
  subject: string;
  duration: number; // in minutes
  date: string; // YYYY-MM-DD
  session: SessionType;
  coefficient: number;
}

export interface Invigilation {
  id: string;
  examId: string;
  roomId: string;
  teacherIds: string[]; // Assigned invigilators
  candidateIds: string[]; // Distributed candidates assigned to this room for this exam
}

export interface ExamSchedule {
  id: string;
  name: string;
  status: 'Draft' | 'Validated' | 'Active';
  createdAt: string;
  invigilations: Invigilation[];
}

export interface ConflictAlert {
  id: string;
  type: 'HC' | 'SC'; // Hard Constraint or Soft Constraint
  code: string; // e.g. HC1, SC2
  title: string;
  message: string;
  affectedEntity: 'teacher' | 'room' | 'exam' | 'schedule';
  entityId: string;
  examId?: string;
  roomId?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  icon: string;
}
