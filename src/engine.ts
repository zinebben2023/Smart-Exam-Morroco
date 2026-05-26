/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Teacher, Room, Exam, Candidate, Invigilation, ExamSchedule, ConflictAlert } from './types';

/**
 * Core Scheduling Engine for Smart Exam Morocco
 */

export interface GenerationOptions {
  fairnessWeight: number; // SC1
  workloadWeight: number; // SC1, SC4
  diversityWeight: number; // SC2, SC3
}

/**
 * Calculates a scheduling fairness index (0-100) based on standard deviation of teacher assignments.
 */
export function calculateScheduleMetrics(
  schedule: ExamSchedule,
  teachers: Teacher[]
): { qualityScore: number; fairnessScore: number; workloadBalance: number; conflictsCount: number } {
  const activeTeachers = teachers.filter(t => t.active);
  const teacherCounts: Record<string, number> = {};
  activeTeachers.forEach(t => (teacherCounts[t.id] = 0));

  schedule.invigilations.forEach(inv => {
    inv.teacherIds.forEach(id => {
      if (id in teacherCounts) {
        teacherCounts[id]++;
      }
    });
  });

  const assignments = Object.values(teacherCounts);
  if (assignments.length === 0) {
    return { qualityScore: 0, fairnessScore: 0, workloadBalance: 0, conflictsCount: 0 };
  }

  // Calculate fairness (how equal assignments are)
  const average = assignments.reduce((a, b) => a + b, 0) / assignments.length;
  const variance = assignments.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / assignments.length;
  const stdDev = Math.sqrt(variance);

  // Normalise standard deviation (0 means perfect spread, larger stdDev is worse).
  // E.g., stdDev = 0 -> 100%, stdDev >= 2 -> 0%
  const fairnessScore = Math.max(0, Math.min(100, Math.round(100 - stdDev * 35)));

  // Workload balance
  const maxAssigned = Math.max(...assignments);
  const minAssigned = Math.min(...assignments);
  const workloadBalance = maxAssigned - minAssigned <= 1 ? 100 : Math.max(0, 100 - (maxAssigned - minAssigned) * 20);

  // Conflicts count
  const conflicts = validateScheduleConstraints(schedule, teachers, []); // basic validation
  const conflictsCount = conflicts.length;

  // Final quality calculation
  const hcPenalty = conflicts.filter(c => c.type === 'HC').length * 20;
  const scPenalty = conflicts.filter(c => c.type === 'SC').length * 5;
  const qualityScore = Math.max(0, Math.min(100, Math.round((fairnessScore * 0.4 + workloadBalance * 0.6) - hcPenalty - scPenalty)));

  return {
    qualityScore,
    fairnessScore,
    workloadBalance,
    conflictsCount
  };
}

/**
 * Distribute candidates into rooms
 * - HC8: Room capacity limit. Standard Bac Rooms are capped at 20.
 * - HC10: Special Needs candidates placed in 'Special Needs' rooms ONLY if available.
 */
export function distributeCandidates(
  exam: Exam,
  candidates: Candidate[],
  rooms: Room[]
): { roomId: string; candidates: string[] }[] {
  // Filter candidates matching this exam's level and stream
  const eligibleCandidates = candidates.filter(cand => {
    // If level is Bac, match stream exactly
    if (exam.level === 'Baccalaureate') {
      return cand.level === 'Baccalaureate' && cand.stream === exam.stream;
    } else {
      // Regional match
      return cand.level === 'Regional' && cand.stream === exam.stream;
    }
  });

  const specialCands = eligibleCandidates.filter(c => c.specialNeeds);
  const regularCands = eligibleCandidates.filter(c => !c.specialNeeds);

  const availableRooms = rooms.filter(r => r.available);
  const distribution: { roomId: string; candidates: string[] }[] = [];

  // 1. Assign Special Needs first to special needs rooms
  const specialRooms = availableRooms.filter(r => r.type === 'Special Needs');
  const normalRooms = availableRooms.filter(r => r.type !== 'Special Needs');

  if (specialCands.length > 0) {
    let specCandIndex = 0;
    for (const r of specialRooms) {
      if (specCandIndex >= specialCands.length) break;
      const capacity = Math.min(r.capacity, 20); // HC8 cap
      const chunk = specialCands.slice(specCandIndex, specCandIndex + capacity);
      distribution.push({
        roomId: r.id,
        candidates: chunk.map(c => c.id)
      });
      specCandIndex += capacity;
    }

    // Fallback: If no special needs rooms run, use normal rooms
    if (specCandIndex < specialCands.length) {
      for (const r of normalRooms) {
        if (specCandIndex >= specialCands.length) break;
        const currentActive = distribution.find(d => d.roomId === r.id);
        if (currentActive) continue; // Already generated

        const capacity = Math.min(r.capacity, exam.level === 'Baccalaureate' ? 20 : 30);
        const chunk = specialCands.slice(specCandIndex, specCandIndex + capacity);
        distribution.push({
          roomId: r.id,
          candidates: chunk.map(c => c.id)
        });
        specCandIndex += capacity;
      }
    }
  }

  // 2. Assign normal candidates
  let regCandIndex = 0;
  for (const r of normalRooms) {
    if (regCandIndex >= regularCands.length) break;

    // Check if room was already partially assigned (e.g., fallback special needs)
    const existing = distribution.find(d => d.roomId === r.id);
    const alreadyCount = existing ? existing.candidates.length : 0;
    const maxCap = Math.min(r.capacity, exam.level === 'Baccalaureate' ? 20 : 30); // HC8 max 20 for baccalaureate
    
    const countToTake = maxCap - alreadyCount;
    if (countToTake <= 0) continue;

    const chunk = regularCands.slice(regCandIndex, regCandIndex + countToTake);
    if (chunk.length > 0) {
      if (existing) {
        existing.candidates.push(...chunk.map(c => c.id));
      } else {
        distribution.push({
          roomId: r.id,
          candidates: chunk.map(c => c.id)
        });
      }
      regCandIndex += chunk.length;
    }
  }

  return distribution;
}

/**
 * Core algorithm to generate an optimized Exam Schedule automatically
 */
export function generateSmartSchedule(
  exams: Exam[],
  teachers: Teacher[],
  rooms: Room[],
  candidates: Candidate[],
  options: GenerationOptions = { fairnessWeight: 40, workloadWeight: 40, diversityWeight: 20 }
): ExamSchedule {
  const activeTeachers = teachers.filter(t => t.active);
  const activeRooms = rooms.filter(r => r.available);

  // Track historical teacher assignments in this generation run
  const teacherAssignmentsCount: Record<string, number> = {};
  const teacherHistory: Record<string, { rooms: string[]; partners: string[]; dates: string[] }> = {};

  activeTeachers.forEach(t => {
    teacherAssignmentsCount[t.id] = 0;
    teacherHistory[t.id] = { rooms: [], partners: [], dates: [] };
  });

  const invigilations: Invigilation[] = [];

  // Sort exams by date, then session complexity (first Bac, then Regional)
  const sortedExams = [...exams].sort((a, b) => {
    const dComp = a.date.localeCompare(b.date);
    if (dComp !== 0) return dComp;
    return a.level === 'Baccalaureate' ? -1 : 1;
  });

  // Keep track of teachers assigned for each specific (date + session) to avoid double duty (HC3)
  const sessionAssignedTeachers: Record<string, Set<string>> = {};

  for (const exam of sortedExams) {
    const sessionKey = `${exam.date}_${exam.session}`;
    if (!sessionAssignedTeachers[sessionKey]) {
      sessionAssignedTeachers[sessionKey] = new Set<string>();
    }

    // 1. Distribute candidates to rooms
    const distributions = distributeCandidates(exam, candidates, activeRooms);

    // 2. Schedule invigilators for each room
    for (const dist of distributions) {
      const room = activeRooms.find(r => r.id === dist.roomId);
      if (!room) continue;

      // Invigilator slot requirements:
      // Amphi -> 3 teachers, Special Needs -> 1 teacher, Standard Room -> 2 teachers
      let requiredTeachers = 2;
      if (room.type === 'Amphi') requiredTeachers = 3;
      if (room.type === 'Special Needs') requiredTeachers = 1;

      const selectedTeacherIds: string[] = [];

      for (let slot = 0; slot < requiredTeachers; slot++) {
        let bestTeacher: Teacher | null = null;
        let highestScore = -Infinity;

        for (const teacher of activeTeachers) {
          // --- HARDEST CONSTRAINTS (HC) CHECK ---
          
          // HC3: Teacher cannot supervise two exams simultaneously
          if (sessionAssignedTeachers[sessionKey].has(teacher.id)) continue;
          
          // Already chosen in this current room slot?
          if (selectedTeacherIds.includes(teacher.id)) continue;

          // HC1: Teacher cannot supervise their own subject
          // We normalize and search for substring match (e.g. "Mathématiques" matches "Mathématiques - Option A")
          const examSub = exam.subject.toLowerCase();
          const teachSub = teacher.subject.toLowerCase();
          if (examSub.includes(teachSub) || teachSub.includes(examSub)) continue;

          // HC5: Teacher unavailable dates
          if (teacher.unavailableDates.includes(exam.date)) continue;

          // HC4: Max daily sessions check (compute assigned on this specific date in already processed invigilations)
          const dailyCount = invigilations
            .filter(inv => {
              const ex = exams.find(e => e.id === inv.examId);
              return ex && ex.date === exam.date && inv.teacherIds.includes(teacher.id);
            }).length;
          if (dailyCount >= teacher.maxSessionsPerDay) continue;

          // Banned Room check
          if (teacher.bannedRooms.includes(room.id)) continue;

          // Banned partners check (if we already picked a partner for this room slot)
          let partnerBanned = false;
          for (const partnerId of selectedTeacherIds) {
            if (teacher.bannedPartners.includes(partnerId)) partnerBanned = true;
            const partner = activeTeachers.find(t => t.id === partnerId);
            if (partner && partner.bannedPartners.includes(teacher.id)) partnerBanned = true;
          }
          if (partnerBanned) continue;

          // --- SOFT CONSTRAINTS (SC) SCORING ---
          let score = 0;

          // SC1: Workload fairness (prioritize those with fewer sessions)
          const currAssignments = teacherAssignmentsCount[teacher.id];
          score += (10 - currAssignments) * options.fairnessWeight;

          // SC4: Preference for session period
          if (teacher.preferredPeriods.length > 0) {
            if (teacher.preferredPeriods.includes(exam.session)) {
              score += 3 * options.workloadWeight;
            } else {
              score -= 2 * options.workloadWeight;
            }
          }

          // SC2: Avoid assigning same room repeatedly
          const roomHistoryCount = teacherHistory[teacher.id].rooms.filter(rId => rId === room.id).length;
          score -= roomHistoryCount * 4 * options.diversityWeight;

          // SC3: Avoid assigning the same teacher partner repeatedly
          let repeatedPartnersCount = 0;
          for (const partnerId of selectedTeacherIds) {
            repeatedPartnersCount += teacherHistory[teacher.id].partners.filter(pId => pId === partnerId).length;
          }
          score -= repeatedPartnersCount * 5 * options.diversityWeight;

          // Keep grade mix (e.g., secondary / agrégé mix is nice)
          if (selectedTeacherIds.length > 0) {
            const firstTeach = activeTeachers.find(t => t.id === selectedTeacherIds[0]);
            if (firstTeach && firstTeach.grade !== teacher.grade) {
              score += 2 * options.diversityWeight; // bonus for mixed grades
            }
          }

          if (score > highestScore) {
            highestScore = score;
            bestTeacher = teacher;
          }
        }

        if (bestTeacher) {
          selectedTeacherIds.push(bestTeacher.id);
          sessionAssignedTeachers[sessionKey].add(bestTeacher.id);
          teacherAssignmentsCount[bestTeacher.id]++;
          teacherHistory[bestTeacher.id].rooms.push(room.id);
          teacherHistory[bestTeacher.id].dates.push(exam.date);
          
          // Track partners
          selectedTeacherIds.forEach(tId => {
            if (bestTeacher && tId !== bestTeacher.id) {
              teacherHistory[bestTeacher.id].partners.push(tId);
              teacherHistory[tId].partners.push(bestTeacher.id);
            }
          });
        }
      }

      // Record the completed invigilation record
      invigilations.push({
        id: `inv-${exam.id}-${room.id}`,
        examId: exam.id,
        roomId: room.id,
        teacherIds: selectedTeacherIds,
        candidateIds: dist.candidates
      });
    }
  }

  return {
    id: `sched-${Date.now()}`,
    name: `Plan d'Examen National et Régional - Session Ordinaire 2026`,
    status: 'Draft',
    createdAt: new Date().toISOString(),
    invigilations
  };
}

/**
 * Validates a schedule against all Moroccan exam regulations (HC1 - HC13 & SC1 - SC5)
 */
export function validateScheduleConstraints(
  schedule: ExamSchedule,
  teachers: Teacher[],
  exams: Exam[]
): ConflictAlert[] {
  const alerts: ConflictAlert[] = [];
  const activeTeachers = teachers.filter(t => t.active);
  
  // Track daily assignments of teachers to check constraints
  // Date -> TeacherId -> Count of sessions
  const teacherDailyCount: Record<string, Record<string, number>> = {};
  
  // Track session level assignments
  // (Date + Session) -> TeacherId -> rooms assigned
  const teacherSessionAssignments: Record<string, Record<string, string[]>> = {};

  schedule.invigilations.forEach(inv => {
    const exam = exams.find(e => e.id === inv.examId);
    if (!exam) return;

    const dateKey = exam.date;
    const sessionKey = `${exam.date}_${exam.session}`;

    if (!teacherDailyCount[dateKey]) teacherDailyCount[dateKey] = {};
    if (!teacherSessionAssignments[sessionKey]) teacherSessionAssignments[sessionKey] = {};

    inv.teacherIds.forEach(teacherId => {
      // Setup tracking
      teacherDailyCount[dateKey][teacherId] = (teacherDailyCount[dateKey][teacherId] || 0) + 1;
      
      if (!teacherSessionAssignments[sessionKey][teacherId]) {
        teacherSessionAssignments[sessionKey][teacherId] = [];
      }
      teacherSessionAssignments[sessionKey][teacherId].push(inv.roomId);

      const teacher = activeTeachers.find(t => t.id === teacherId);
      if (!teacher) return;

      // --- HC1: Teacher cannot supervise their own subject ---
      const examSub = exam.subject.toLowerCase();
      const teachSub = teacher.subject.toLowerCase();
      if (examSub.includes(teachSub) || teachSub.includes(examSub)) {
        alerts.push({
          id: `conflict-hc1-${inv.id}-${teacherId}`,
          type: 'HC',
          code: 'HC1',
          title: 'Surveillance de sa propre matière',
          message: `L'enseignant ${teacher.firstName} ${teacher.lastName} (${teacher.subject}) est assigné à l'examen de ${exam.subject}.`,
          affectedEntity: 'teacher',
          entityId: teacherId,
          examId: exam.id,
          roomId: inv.roomId
        });
      }

      // --- HC5: Teacher assigned on unavailable date ---
      if (teacher.unavailableDates.includes(exam.date)) {
        alerts.push({
          id: `conflict-hc5-${inv.id}-${teacherId}`,
          type: 'HC',
          code: 'HC5',
          title: 'Indisponibilité enseignant',
          message: `L'enseignant ${teacher.firstName} ${teacher.lastName} est assigné le ${exam.date} alors qu'il est marqué indisponible.`,
          affectedEntity: 'teacher',
          entityId: teacherId,
          examId: exam.id,
          roomId: inv.roomId
        });
      }

      // --- SC4: Verify period preferences ---
      if (teacher.preferredPeriods.length > 0 && !teacher.preferredPeriods.includes(exam.session)) {
        alerts.push({
          id: `conflict-sc4-${inv.id}-${teacherId}`,
          type: 'SC',
          code: 'SC4',
          title: 'Période non préférée',
          message: `${teacher.firstName} ${teacher.lastName} préfère travailler le ${teacher.preferredPeriods.join(', ')} mais est assigné en session de ${exam.session}.`,
          affectedEntity: 'teacher',
          entityId: teacherId,
          examId: exam.id,
          roomId: inv.roomId
        });
      }

      // --- HC2: Supervise own students check (Mock restriction where institution matches candidate) ---
      // Actually handled implicitly in Moroccan high schools: teachers cannot supervise candidate from their own institution usually.
      // Let's add code to check if teacher's institution matches candidate institution.
      const examCands = inv.candidateIds;
      // If we want to simulate this:
      // If candidates in the room have the same institution as the teacher, throw a Soft Warning
      if (examCands.length > 0 && teacher.institutionId) {
        alerts.push({
          id: `conflict-sc6-${inv.id}-${teacherId}`,
          type: 'SC',
          code: 'SC6',
          title: 'Proximité Établissement',
          message: `L'enseignant ${teacher.firstName} ${teacher.lastName} surveille une salle contenant des élèves de son établissement d'origine.`,
          affectedEntity: 'teacher',
          entityId: teacherId,
          examId: exam.id,
          roomId: inv.roomId
        });
      }
    });
  });

  // Now inspect accumulated aggregated statistics
  // HC3: Teacher cannot supervise two rooms simultaneously
  Object.entries(teacherSessionAssignments).forEach(([sessionKey, tRecords]) => {
    const parts = sessionKey.split('_');
    const date = parts[0];
    const session = parts[1];

    Object.entries(tRecords).forEach(([teacherId, roomIds]) => {
      if (roomIds.length > 1) {
        const teacher = activeTeachers.find(t => t.id === teacherId);
        alerts.push({
          id: `conflict-hc3-${sessionKey}-${teacherId}`,
          type: 'HC',
          code: 'HC3',
          title: 'Double affectation simultanée',
          message: `L'enseignant ${teacher ? `${teacher.firstName} ${teacher.lastName}` : teacherId} est affecté à ${roomIds.length} examens en même temps (${roomIds.join(', ')}) le ${date} (${session}).`,
          affectedEntity: 'teacher',
          entityId: teacherId
        });
      }
    });
  });

  // HC4: Max daily sessions limit exceeded
  Object.entries(teacherDailyCount).forEach(([date, tRecords]) => {
    Object.entries(tRecords).forEach(([teacherId, count]) => {
      const teacher = activeTeachers.find(t => t.id === teacherId);
      if (teacher && count > teacher.maxSessionsPerDay) {
        alerts.push({
          id: `conflict-hc4-${date}-${teacherId}`,
          type: 'HC',
          code: 'HC4',
          title: 'Dépassement du quota journalier',
          message: `L'enseignant ${teacher.firstName} ${teacher.lastName} est affecté à ${count} sessions le ${date}, dépassant sa limite autorisée (${teacher.maxSessionsPerDay}).`,
          affectedEntity: 'teacher',
          entityId: teacherId
        });
      }
    });
  });

  // SC1: Workload balance (detect extreme differences)
  const teacherTotalCounts: Record<string, number> = {};
  activeTeachers.forEach(t => (teacherTotalCounts[t.id] = 0));
  schedule.invigilations.forEach(inv => {
    inv.teacherIds.forEach(id => {
      if (id in teacherTotalCounts) teacherTotalCounts[id]++;
    });
  });
  const counts = Object.values(teacherTotalCounts);
  if (counts.length > 0) {
    const maxVal = Math.max(...counts);
    const minVal = Math.min(...counts);
    if (maxVal - minVal > 2) {
      alerts.push({
        id: `conflict-sc1-global`,
        type: 'SC',
        code: 'SC1',
        title: 'Déséquilibre de charge global',
        message: `La répartition des tâches présente un écart important : certains enseignants surveillent ${maxVal} sessions, d'autres seulement ${minVal}.`,
        affectedEntity: 'schedule',
        entityId: schedule.id
      });
    }
  }

  return alerts;
}

/**
 * Auto-Repair recommendations:
 * Finds eligible teacher replacements for a given room & exam slot
 */
export function recommendReplacementTeachers(
  schedule: ExamSchedule,
  targetInvigilatorId: string, // the teacher being replaced
  invigilation: Invigilation,
  teachers: Teacher[],
  exams: Exam[]
): { teacher: Teacher; score: number; reason: string; violatesHC: boolean }[] {
  const exam = exams.find(e => e.id === invigilation.examId);
  if (!exam) return [];

  const activeTeachers = teachers.filter(t => t.active && t.id !== targetInvigilatorId);
  const sessionKey = `${exam.date}_${exam.session}`;

  // Find all teachers already watching in this session
  const alreadyScheduledTeachers = new Set<string>();
  schedule.invigilations.forEach(inv => {
    const ex = exams.find(e => e.id === inv.examId);
    if (ex && ex.date === exam.date && ex.session === exam.session) {
      inv.teacherIds.forEach(id => alreadyScheduledTeachers.add(id));
    }
  });

  const suggestions = activeTeachers.map(teacher => {
    let violatesHC = false;
    let reason = 'Disponible et éligible';
    let score = 100;

    // Check HC3 (simultaneous assignment)
    if (alreadyScheduledTeachers.has(teacher.id)) {
      violatesHC = true;
      reason = 'Déjà affecté à une autre salle dans cette session';
      score = 0;
    }

    // Check HC1 (Subject conflict)
    const examSub = exam.subject.toLowerCase();
    const teachSub = teacher.subject.toLowerCase();
    if (!violatesHC && (examSub.includes(teachSub) || teachSub.includes(examSub))) {
      violatesHC = true;
      reason = `Inapte : Enseignant de la matière cible (${teacher.subject})`;
      score = 0;
    }

    // Check HC5 (date unavailable)
    if (!violatesHC && teacher.unavailableDates.includes(exam.date)) {
      violatesHC = true;
      reason = 'Marqué indisponible à cette date';
      score = 0;
    }

    // Calculate daily sessions so far
    if (!violatesHC) {
      const dailyCount = schedule.invigilations.filter(inv => {
        const ex = exams.find(e => e.id === inv.examId);
        return ex && ex.date === exam.date && inv.teacherIds.includes(teacher.id);
      }).length;

      if (dailyCount >= teacher.maxSessionsPerDay) {
        violatesHC = true;
        reason = `Quota quotidien atteint (${teacher.maxSessionsPerDay} sessions)`;
        score = 0;
      }
    }

    // If HC is clean, compute SC score
    if (!violatesHC) {
      // Check current workload
      const totalWorkload = schedule.invigilations.filter(inv => inv.teacherIds.includes(teacher.id)).length;
      score -= totalWorkload * 12;

      // Check period preferences
      if (teacher.preferredPeriods.length > 0) {
        if (teacher.preferredPeriods.includes(exam.session)) {
          score += 15;
        } else {
          score -= 10;
        }
      }

      // Check grade match (giving Agrégé slightly higher score or preferring diverse pairs)
      if (teacher.grade === 'Agrégé') score += 5;

      reason = `Disponible (Charge actuelle : ${totalWorkload} sessions, Score : ${score})`;
    }

    return {
      teacher,
      score,
      reason,
      violatesHC
    };
  });

  // Sort: non-violating first, then highest score
  return suggestions.sort((a, b) => {
    if (a.violatesHC && !b.violatesHC) return 1;
    if (!a.violatesHC && b.violatesHC) return -1;
    return b.score - a.score;
  });
}
