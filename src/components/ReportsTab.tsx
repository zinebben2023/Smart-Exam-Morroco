/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Printer, 
  FileText, 
  User, 
  Home, 
  Calendar, 
  CheckSquare, 
  BookmarkCheck
} from 'lucide-react';
import { Teacher, Room, Exam, Candidate, ExamSchedule, Invigilation } from '../types';

interface ReportsTabProps {
  teachers: Teacher[];
  rooms: Room[];
  exams: Exam[];
  candidates: Candidate[];
  schedule: ExamSchedule | null;
}

export const ReportsTab: React.FC<ReportsTabProps> = ({
  teachers,
  rooms,
  exams,
  candidates,
  schedule
}) => {
  const [selectedReport, setSelectedReport] = useState<'general' | 'teacher_sheet' | 'room_presence' | 'attendance'>('general');
  
  // Drill-down selectors
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [selectedExamId, setSelectedExamId] = useState<string>('');

  // Handle direct print
  const handlePrint = () => {
    window.print();
  };

  if (!schedule) {
    return (
      <div className="bg-white rounded-xl p-12 text-center border text-slate-400 max-w-xl mx-auto my-8">
        <FileText className="h-10 w-10 text-slate-300 stroke-1 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-800">Aucun rapport disponible</p>
        <p className="text-xs text-slate-400 mt-1">Vous devez d'abord générer un planning de surveillance dans l'onglet "Surveillance & Planning" pour éditer les fiches officielles.</p>
      </div>
    );
  }

  // Pre-populate dropdown selections if empty
  const activeTeachers = teachers.filter(t => t.active);
  const activeRooms = rooms.filter(r => r.available);

  if (!selectedTeacherId && activeTeachers.length > 0) {
    setSelectedTeacherId(activeTeachers[0].id);
  }
  if (!selectedRoomId && activeRooms.length > 0) {
    setSelectedRoomId(activeRooms[0].id);
  }
  if (!selectedExamId && exams.length > 0) {
    setSelectedExamId(exams[0].id);
  }

  // Get specific report data
  const tMatch = teachers.find(t => t.id === selectedTeacherId);
  const rMatch = rooms.find(r => r.id === selectedRoomId);
  const eMatch = exams.find(e => e.id === selectedExamId);

  // Compute teacher surveillances lists
  const teacherSurveillances = schedule.invigilations.filter(inv => 
    inv.teacherIds.includes(selectedTeacherId)
  );

  // Compute room presence lists
  const roomPresenceInvigilation = schedule.invigilations.find(inv => 
    inv.examId === selectedExamId && inv.roomId === selectedRoomId
  );
  const roomCandidates = roomPresenceInvigilation 
    ? candidates.filter(c => roomPresenceInvigilation.candidateIds.includes(c.id))
    : [];

  return (
    <div className="space-y-6">
      
      {/* Selection Control Panel (Hidden during Printing) */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 no-print space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-800 font-display">Centre de Documents Officiels</h2>
            <p className="text-xs text-slate-500">Sélectionnez et éditez les documents conformes aux gabarits du Ministère de l'Éducation Nationale.</p>
          </div>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-500 transition font-display shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0" />
            Imprimer ce Rapport (A4)
          </button>
        </div>

        {/* Tab options for reports */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-50">
          <button
            onClick={() => setSelectedReport('general')}
            className={`p-3 rounded-lg text-xs font-bold leading-normal text-left block border transition ${
              selectedReport === 'general' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <BookmarkCheck className="h-4 w-4 text-emerald-600 mb-1" />
            Emploi Général du Temps
          </button>

          <button
            onClick={() => setSelectedReport('teacher_sheet')}
            className={`p-3 rounded-lg text-xs font-bold leading-normal text-left block border transition ${
              selectedReport === 'teacher_sheet' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <User className="h-4 w-4 text-indigo-600 mb-1" />
            Convocation Enseignant
          </button>

          <button
            onClick={() => setSelectedReport('room_presence')}
            className={`p-3 rounded-lg text-xs font-bold leading-normal text-left block border transition ${
              selectedReport === 'room_presence' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Home className="h-4 w-4 text-amber-600 mb-1" />
            Liste d'Émargement Salle
          </button>

          <button
            onClick={() => setSelectedReport('attendance')}
            className={`p-3 rounded-lg text-xs font-bold leading-normal text-left block border transition ${
              selectedReport === 'attendance' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <CheckSquare className="h-4 w-4 text-teal-600 mb-1" />
            Tableau d'Émargement Global
          </button>
        </div>

        {/* Conditional filter dropdowns based on report selection */}
        {selectedReport === 'teacher_sheet' && (
          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-150">
            <span className="text-xs font-semibold text-slate-600">Choisissez l'Enseignant :</span>
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="rounded border border-slate-250 bg-white px-3 py-1 text-xs text-slate-700 outline-none"
            >
              {activeTeachers.map(t => (
                <option key={t.id} value={t.id}>Pr. {t.lastName} {t.firstName} ({t.subject})</option>
              ))}
            </select>
          </div>
        )}

        {selectedReport === 'room_presence' && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-150 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Filière / Épreuve :</span>
              <select
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="rounded border border-slate-250 bg-white px-2.5 py-1 text-xs text-slate-700 outline-none max-w-xs"
              >
                {exams.map(ex => (
                  <option key={ex.id} value={ex.id}>{ex.subject} ({ex.stream})</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold">Salle d'Examen :</span>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="rounded border border-slate-250 bg-white px-2.5 py-1 text-xs text-slate-700 outline-none"
              >
                {activeRooms.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Printable Paper Render (Dual Arabic/French Official Layout) */}
      <div className="bg-white rounded-2xl shadow border border-slate-200 p-8 max-w-[210mm] mx-auto min-h-[297mm] flex flex-col justify-between print-card relative">
        
        {/* Kingdom of Morocco Official Dual Header */}
        <div className="flex justify-between items-start border-b-[2.5px] border-emerald-800 pb-5 text-[10px] uppercase font-bold text-slate-700">
          <div className="text-left font-display">
            Royaume du Maroc<br />
            Ministère de l'Éducation Nationale<br />
            Académie Rabat-Salé-Kénitra<br />
            Centre d'Examen : Lycée Moulay Youssef
          </div>

          <div className="flex flex-col items-center shrink-0">
            {/* National green emblem placeholder logo */}
            <div className="h-10 w-10 rounded-full border-2 border-amber-600 flex items-center justify-center text-amber-600 font-extrabold text-xs mb-1 bg-emerald-50">
              M.E.N
            </div>
            <span className="text-[9px] font-bold text-emerald-800 tracking-wider">Session 2026</span>
          </div>

          <div className="text-right font-display direction-rtl" style={{ direction: 'rtl' }}>
            المملكة المغربية<br />
            وزارة التربية الوطنية والتعليم الأولي<br />
            أكاديمية جهة الرباط سلا القنيطرة<br />
            مركز الامتحانات : ثانوية مولاي يوسف
          </div>
        </div>

        {/* REPORT CONTENT ROUTING */}
        <div className="flex-1 my-8 space-y-6">
          
          {/* 1. GENERAL SCHEDULE REPORT */}
          {selectedReport === 'general' && (
            <div className="space-y-4">
              <div className="text-center">
                <h1 className="text-lg font-extrabold text-emerald-900 font-display uppercase tracking-wide">
                  Emploi du Temps Général de Surveillance des Salles
                </h1>
                <span className="text-xs text-slate-500 block font-mono mt-1">
                  Examen National et Régional Unifié du Baccalauréat — Session Ordinaire Juin 2026
                </span>
              </div>

              <table className="min-w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100 font-bold text-slate-800 text-center border-b border-slate-300">
                    <th className="border border-slate-300 p-2 text-left">Date & Session</th>
                    <th className="border border-slate-300 p-2 text-left">Épreuve d'Examen</th>
                    <th className="border border-slate-300 p-2 text-left">Salle</th>
                    <th className="border border-slate-300 p-2 text-left">Matière Enseignée</th>
                    <th className="border border-slate-300 p-2 text-left">Binôme de Surveillance (Surveillants)</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.invigilations.map((inv, index) => {
                    const exam = exams.find(e => e.id === inv.examId);
                    const room = rooms.find(r => r.id === inv.roomId);
                    if (!exam || !room) return null;

                    const teacherNames = inv.teacherIds.map(id => {
                      const t = teachers.find(teach => teach.id === id);
                      return t ? `Pr. ${t.lastName} (${t.subject.substring(0,6)}.)` : 'Non attribué';
                    }).join(' / ');

                    return (
                      <tr key={inv.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} border-b border-slate-300`}>
                        <td className="border border-slate-300 p-2 font-mono text-[11px]">
                          <strong>{exam.date.substring(5)}</strong> — {exam.session === 'Morning' ? 'Matin' : 'A-M'}
                        </td>
                        <td className="border border-slate-300 p-2 leading-tight">
                          <span className="font-semibold block">{exam.subject}</span>
                          <span className="text-[10px] text-slate-500 font-light block">{exam.stream}</span>
                        </td>
                        <td className="border border-slate-300 p-2 font-bold font-mono text-center bg-slate-100/50">{room.name}</td>
                        <td className="border border-slate-300 p-2 text-slate-500">{exam.subject.split('-')[0]}</td>
                        <td className="border border-slate-300 p-2 font-semibold text-slate-700 leading-normal">{teacherNames}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* 2. TEACHER CONVOCATION nominative */}
          {selectedReport === 'teacher_sheet' && (
            <div className="space-y-6">
              <div className="text-center space-y-1">
                <h1 className="text-xl font-black text-emerald-900 font-display">
                  CONVOCATION NOMINATIVE À LA SURVEILLANCE
                </h1>
                <span className="text-[10px] text-slate-500 block font-mono underline uppercase font-bold tracking-wider">
                  Décision administrative de réquisition — Session 2026
                </span>
              </div>

              {tMatch ? (
                <div className="space-y-6 text-sm text-slate-800 leading-relaxed">
                  <div className="bg-slate-50 p-5 rounded-lg border border-slate-200">
                    <p className="font-semibold text-slate-500 uppercase text-xs tracking-wider">Identité de l'Enseignant :</p>
                    <div className="grid grid-cols-2 gap-y-2 gap-x-6 mt-3">
                      <div>Monsieur/Madame : <strong className="font-bold text-slate-900">{tMatch.firstName} {tMatch.lastName}</strong></div>
                      <div>Matière : <strong className="font-bold text-slate-900">{tMatch.subject}</strong></div>
                      <div>Grade d'enseignement : <strong className="font-bold text-slate-900">{tMatch.grade}</strong></div>
                      <div>Téléphone : <strong className="font-bold text-slate-900 font-mono">{tMatch.phone}</strong></div>
                    </div>
                  </div>

                  <p className="font-light">
                    Il est porté à la connaissance de l'intéressé qu'il est réquisitionné d'office en qualité de surveillant officiel d'épreuves des examens nationaux et régionaux du Baccalauréat au sein du centre de rattachement <strong>Lycée Moulay Youssef</strong>, selon le calendrier nominatif ci-dessous :
                  </p>

                  <table className="min-w-full border-collapse border border-slate-300 text-xs">
                    <thead>
                      <tr className="bg-slate-100 font-bold text-slate-800 text-center border-b border-slate-300">
                        <th className="border border-slate-300 p-3">Date d'Épreuve</th>
                        <th className="border border-slate-300 p-3">Session & Heure d'appel</th>
                        <th className="border border-slate-300 p-3">Salle Assignée</th>
                        <th className="border border-slate-300 p-3">Classe & Stream de Candidat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teacherSurveillances.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="border border-slate-300 p-4 text-center text-slate-400">
                            Aucune journée de surveillance n'est affectée à cet enseignant.
                          </td>
                        </tr>
                      ) : (
                        teacherSurveillances.map(inv => {
                          const exam = exams.find(e => e.id === inv.examId);
                          const room = rooms.find(r => r.id === inv.roomId);
                          if (!exam || !room) return null;

                          return (
                            <tr key={inv.id} className="text-center font-medium border-b border-slate-300">
                              <td className="border border-slate-300 p-3 font-bold font-mono">{exam.date}</td>
                              <td className="border border-slate-300 p-3">
                                <span className="font-bold block">{exam.session === 'Morning' ? 'MATIN' : 'APRÈS-MIDI'}</span>
                                <span className="text-[10px] text-slate-400 font-mono">Arrivée requise: {exam.session === 'Morning' ? '07:30' : '13:30'}</span>
                              </td>
                              <td className="border border-slate-300 p-3 font-bold text-emerald-800 bg-slate-50">{room.name}</td>
                              <td className="border border-slate-300 p-3 text-left max-w-xs truncate">{exam.stream}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>

                  <p className="text-[11px] text-rose-700 font-bold bg-rose-50 p-3 rounded border border-rose-100">
                    * Règle de Discipline : Conformément aux décrets ministériels morocains, la présence au centre d'examen 30 minutes avant le lancement est obligatoire. Toute absence non justifiée médicalement sera signalée d'urgence à l'Académie Régionale de l'Éducation (AREF) pour mesures disciplinaires.
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {/* 3. ROOM PRESENCE SHEET */}
          {selectedReport === 'room_presence' && (
            <div className="space-y-4">
              <div className="text-center">
                <span className="rounded bg-rose-700 text-white px-3 py-1 font-bold text-[10px] uppercase font-mono tracking-wide">
                  LISTE DES CANDIDATS PAR SALLE
                </span>
                <h1 className="text-lg font-extrabold text-emerald-950 font-display tracking-tight mt-2.5">
                  Fiche de Présence et d'Émargement des Épreuves
                </h1>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  Matière : <strong className="text-slate-800">{eMatch?.subject || 'Sélectionner'}</strong> — Établissement : <strong className="text-slate-800">{rMatch?.name || 'Sélectionner'}</strong>
                </p>
              </div>

              {eMatch && rMatch ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-100 p-3 rounded text-[11px] font-mono font-semibold text-slate-700">
                    <span>Créneau : {eMatch.date} • {eMatch.session === 'Morning' ? 'MATIN' : 'APRES-MIDI'}</span>
                    <span>Surveillants requis : {rMatch.type === 'Amphi' ? 3 : rMatch.type === 'Special Needs' ? 1 : 2} Personnes</span>
                  </div>

                  <table className="min-w-full border-collapse border border-slate-300 text-xs">
                    <thead>
                      <tr className="bg-slate-100 font-bold text-slate-850 text-center border-b border-slate-300">
                        <th className="border border-slate-300 p-2">N° Table</th>
                        <th className="border border-slate-300 p-2 text-left">Code MASSAR</th>
                        <th className="border border-slate-300 p-2 text-left">Nom & Prénom du Candidat</th>
                        <th className="border border-slate-300 p-2">Catégorie</th>
                        <th className="border border-slate-300 p-2">Filière / Stream d'Études</th>
                        <th className="border border-slate-300 p-2 w-28">Signature</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roomCandidates.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="border border-slate-300 p-6 text-center text-slate-400">
                            Aucun candidat n'est alloué à cette salle d'examen pour cette épreuve.
                          </td>
                        </tr>
                      ) : (
                        roomCandidates.map((cand, index) => (
                          <tr key={cand.id} className="border-b border-slate-300 text-center">
                            <td className="border border-slate-300 p-2 font-bold font-mono">{index + 1}</td>
                            <td className="border border-slate-300 p-2 font-mono text-[11px] text-rose-700 font-bold text-left">{cand.massarCode}</td>
                            <td className="border border-slate-300 p-2 text-left font-semibold text-slate-800">
                              {cand.lastName} {cand.firstName}
                              {cand.specialNeeds && (
                                <span className="block text-[8px] font-bold text-purple-700 uppercase mt-0.5">BESOINS SPÉCIFIQUES</span>
                              )}
                            </td>
                            <td className="border border-slate-300 p-2 text-[10px] font-medium">{cand.candidateType}</td>
                            <td className="border border-slate-300 p-2 text-left text-slate-500 max-w-xs truncate">{cand.stream}</td>
                            <td className="border border-slate-300 p-2 h-10 w-28 text-slate-300 text-xs font-light italic">Signature</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>
          )}

          {/* 4. ATTENDANCE SUMMARY (Tableau d'émargement global) */}
          {selectedReport === 'attendance' && (
            <div className="space-y-4">
              <div className="text-center">
                <h1 className="text-lg font-black text-emerald-900 font-display uppercase tracking-wide">
                  Tableau d'Émargement Global des Surveillants
                </h1>
                <span className="text-xs text-slate-500 block font-mono mt-1">
                  Revue administrative générale des présences des surveillants — Session Juin 2026
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed font-light">
                Ce tableau liste l'ensemble des enseignants mobilisés pour la surveillance du centre. Les signatures attestent de la conformité de l'ordre de réquisition et ouvrent droit aux indemnités de surveillance du Ministère de l'Éducation Nationale.
              </p>

              <table className="min-w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-100 font-bold text-slate-800 text-center border-b border-slate-300 font-display">
                    <th className="border border-slate-300 p-3 text-left">Enseignant (Matière)</th>
                    <th className="border border-slate-300 p-3">Grade</th>
                    <th className="border border-slate-300 p-3">Sessions Planifiées</th>
                    <th className="border border-slate-300 p-3">Heures cumulées</th>
                    <th className="border border-slate-300 p-3">Absence Recensée</th>
                    <th className="border border-slate-300 p-3 w-32">Signature de Décharge</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.filter(t => t.active).map((t) => {
                    const assignedList = schedule.invigilations.filter(inv => inv.teacherIds.includes(t.id));
                    const hoursCount = assignedList.reduce((acc, curr) => {
                      const exam = exams.find(e => e.id === curr.examId);
                      return acc + (exam ? exam.duration : 0);
                    }, 0);

                    return (
                      <tr key={t.id} className="border-b border-slate-300">
                        <td className="border border-slate-300 p-3 text-left font-semibold text-slate-800">
                          Pr. {t.firstName} {t.lastName}
                          <span className="block text-[10px] text-slate-500 font-normal">{t.subject}</span>
                        </td>
                        <td className="border border-slate-300 p-3 text-center font-mono">{t.grade}</td>
                        <td className="border border-slate-300 p-3 text-center font-bold text-emerald-800 bg-emerald-50/20">{assignedList.length} fois</td>
                        <td className="border border-slate-300 p-3 text-center font-mono text-[11px]">{(hoursCount / 60).toFixed(1)} h</td>
                        <td className="border border-slate-300 p-3 text-center text-slate-400">Non signalée</td>
                        <td className="border border-slate-300 p-3 h-11 w-32"></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </div>

        {/* Moroccan examination stamp & signature details zones */}
        <div className="border-t-[1.5px] border-emerald-800/45 pt-6 grid grid-cols-2 gap-6 text-xs text-slate-700">
          <div className="text-left font-light leading-relaxed">
            Fait à Rabat, le 26 Mai 2026<br />
            <strong>Secrétaire de Jury :</strong><br />
            <div className="h-16 border border-dashed border-slate-200 mt-2 bg-slate-50 rounded p-2 text-[10px] text-slate-300 flex items-end">
              Zone de validation imprimable
            </div>
          </div>

          <div className="text-right flex flex-col items-end leading-relaxed" style={{ direction: 'rtl' }}>
            مكتب الامتحانات، الرباط في 26 مايو 2026<br />
            <strong>رئيس مركز الامتحان :</strong> (الإمضاء والختم)<br />
            <div className="h-16 w-full border border-dashed border-slate-200 mt-2 bg-slate-50 rounded p-2 text-[10px] text-slate-300 flex items-end justify-center">
              توقيع رئيس المركز
            </div>
          </div>
        </div>

      </div>
      
    </div>
  );
};
