/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Wand2, 
  Calendar, 
  Sliders, 
  Users, 
  UserCheck, 
  Info,
  RefreshCw,
  Lock,
  AlertOctagon
} from 'lucide-react';
import { Teacher, Room, Exam, Candidate, ExamSchedule, Invigilation, ConflictAlert } from '../types';
import { generateSmartSchedule, validateScheduleConstraints, recommendReplacementTeachers, calculateScheduleMetrics } from '../engine';

interface SchedulingTabProps {
  teachers: Teacher[];
  rooms: Room[];
  exams: Exam[];
  candidates: Candidate[];
  schedule: ExamSchedule | null;
  onUpdateSchedule: (schedule: ExamSchedule) => void;
  onUpdateAlerts: (alerts: ConflictAlert[]) => void;
  onAddLog: (action: string, icon: string) => void;
}

export const SchedulingTab: React.FC<SchedulingTabProps> = ({
  teachers,
  rooms,
  exams,
  candidates,
  schedule,
  onUpdateSchedule,
  onUpdateAlerts,
  onAddLog
}) => {
  // Option weights
  const [fairnessWeight, setFairnessWeight] = useState(40);
  const [workloadWeight, setWorkloadWeight] = useState(40);
  const [diversityWeight, setDiversityWeight] = useState(20);
  const [showWeights, setShowWeights] = useState(false);

  // Selected state
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('2026-06-15');

  // Replacement modal controls
  const [showReplacementModal, setShowReplacementModal] = useState(false);
  const [replacementTarget, setReplacementTarget] = useState<{
    invigilation: Invigilation;
    teacherId: string;
    slotIndex: number;
  } | null>(null);

  // Auto-generate triggers
  const handleAutoSchedule = () => {
    const freshSchedule = generateSmartSchedule(
      exams, 
      teachers, 
      rooms, 
      candidates, 
      { fairnessWeight, workloadWeight, diversityWeight }
    );
    const alerts = validateScheduleConstraints(freshSchedule, teachers, exams);
    
    onUpdateSchedule(freshSchedule);
    onUpdateAlerts(alerts);
    onAddLog('Génération automatisée du plan général de surveillance d\'examens', 'Wand2');

    // Auto-select first exam matching selected date
    const dayExams = exams.filter(e => e.date === selectedDate);
    if (dayExams.length > 0) {
      setSelectedExamId(dayExams[0].id);
    } else if (exams.length > 0) {
      setSelectedExamId(exams[0].id);
    }
  };

  // Re-run diagnostic validation (for manual override checking)
  const runValidation = (updatedSchedule: ExamSchedule) => {
    const alerts = validateScheduleConstraints(updatedSchedule, teachers, exams);
    onUpdateAlerts(alerts);
  };

  // Swap / Replace action
  const executeReplacement = (newTeacherId: string) => {
    if (!schedule || !replacementTarget) return;

    const { invigilation, teacherId, slotIndex } = replacementTarget;

    const updatedInvigilations = schedule.invigilations.map(inv => {
      if (inv.id === invigilation.id) {
        const replacementTeachers = [...inv.teacherIds];
        replacementTeachers[slotIndex] = newTeacherId;
        return {
          ...inv,
          teacherIds: replacementTeachers
        };
      }
      return inv;
    });

    const updatedSchedule: ExamSchedule = {
      ...schedule,
      invigilations: updatedInvigilations
    };

    const addedTeacher = teachers.find(t => t.id === newTeacherId);
    const retiredTeacher = teachers.find(t => t.id === teacherId);

    onUpdateSchedule(updatedSchedule);
    runValidation(updatedSchedule);
    setShowReplacementModal(false);
    onAddLog(`Remplacement manuel : Pr. ${addedTeacher?.lastName || newTeacherId} remplace Pr. ${retiredTeacher?.lastName || teacherId}`, 'RefreshCw');
  };

  // Check if a slot is locked / special
  const handleOpenReplacementSelector = (inv: Invigilation, teachId: string, idx: number) => {
    setReplacementTarget({ invigilation: inv, teacherId: teachId, slotIndex: idx });
    setShowReplacementModal(true);
  };

  // Metrics calculation
  const metrics = schedule 
    ? calculateScheduleMetrics(schedule, teachers) 
    : { qualityScore: 0, fairnessScore: 0, workloadBalance: 0, conflictsCount: 0 };

  const dayExams = exams.filter(e => e.date === selectedDate);
  const activeExam = exams.find(e => e.id === selectedExamId) || dayExams[0];

  const activeInvigilations = schedule 
    ? schedule.invigilations.filter(inv => inv.examId === (activeExam?.id || ''))
    : [];

  // Replacement recommendations
  const replacementOptions = (schedule && replacementTarget) 
    ? recommendReplacementTeachers(schedule, replacementTarget.teacherId, replacementTarget.invigilation, teachers, exams)
    : [];

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    const dayEx = exams.filter(e => e.date === date);
    if (dayEx.length > 0) {
      setSelectedExamId(dayEx[0].id);
    } else {
      setSelectedExamId('');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Configuration Sliders & Generator trigger */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-800 font-display">Moteur d'Ordonnancement Intelligent</h2>
            <p className="text-xs text-slate-500">Configurez l'importance des variables d'équité pour optimiser le travail de surveillance.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowWeights(!showWeights)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              <Sliders className="h-3.5 w-3.5" />
              Pondération (Algorithme)
            </button>

            <button
              onClick={handleAutoSchedule}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-505 hover:bg-emerald-500 transition animate-pulse hover:animate-none font-display"
            >
              <Wand2 className="h-4.5 w-4.5" />
              Lancer Planification Auto
            </button>
          </div>
        </div>

        {/* Weights tuning sliders panel */}
        {showWeights && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs text-slate-600">
            <div className="space-y-2">
              <div className="flex justify-between font-bold">
                <span>Équité de Charge (SC1)</span>
                <span className="text-emerald-700">{fairnessWeight}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={fairnessWeight} 
                onChange={e => {
                  const val = parseInt(e.target.value);
                  setFairnessWeight(val);
                }} 
                className="w-full accent-emerald-600" 
              />
              <span className="block text-[10px] text-slate-400">Équilibre le nombre de surveillances global de chaque enseignant.</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-bold">
                <span>Disponibilité Période (SC4)</span>
                <span className="text-emerald-700">{workloadWeight}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={workloadWeight} 
                onChange={e => {
                  const val = parseInt(e.target.value);
                  setWorkloadWeight(val);
                }} 
                className="w-full accent-emerald-600" 
              />
              <span className="block text-[10px] text-slate-400">Tente d'attribuer aux enseignants leurs tranches horaires déclarées préférées.</span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-bold">
                <span>Diversité des Binômes (SC3)</span>
                <span className="text-emerald-700">{diversityWeight}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={diversityWeight} 
                onChange={e => {
                  const val = parseInt(e.target.value);
                  setDiversityWeight(val);
                }} 
                className="w-full accent-emerald-600" 
              />
              <span className="block text-[10px] text-slate-400">Évite d'affecter le même enseignant aux mêmes salles ou partenaires.</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Scheduling View Workspace */}
      {schedule ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Left panel: Exams list and search by Exam Dates */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 gap-4 flex flex-col lg:col-span-1">
            <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider font-heading">Dates des Épreuves</h3>
            
            {/* Filter Date pills */}
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
              {['2026-06-15', '2026-06-16', '2026-06-17'].map(d => (
                <button
                  key={d}
                  onClick={() => handleDateChange(d)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-bold font-display transition text-left flex items-center justify-between border ${
                    selectedDate === d 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 ring-1 ring-emerald-200' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    {d.substring(5)} Juin 2026
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal hidden lg:inline">
                    {d === '2026-06-15' ? 'Jour 1' : d === '2026-06-16' ? 'Jour 2' : 'Jour 3'}
                  </span>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2">
              <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider font-heading">
                Épreuves du {selectedDate.substring(8)} Juin
              </h3>
              {dayExams.length === 0 ? (
                <p className="text-xs text-slate-400">Aucun examen planifié à cette date.</p>
              ) : (
                <div className="space-y-1.5">
                  {dayExams.map(ex => (
                    <button
                      key={ex.id}
                      onClick={() => setSelectedExamId(ex.id)}
                      className={`w-full text-left p-3 rounded-lg text-xs leading-relaxed transition border flex flex-col gap-1 ${
                        (activeExam?.id === ex.id)
                          ? 'bg-emerald-600 text-white border-transparent shadow'
                          : 'bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-bold block truncate">{ex.subject}</span>
                      <span className={`text-[10px] ${activeExam?.id === ex.id ? 'text-emerald-100' : 'text-slate-500'} font-medium truncate`}>
                        {ex.stream}
                      </span>
                      <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-white/10 w-full text-[9px] font-mono">
                        <span>{ex.session === 'Morning' ? 'Matin' : 'Après-midi'}</span>
                        <span>Coef: {ex.coefficient}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Invigilations distribution by Room for chosen Exam */}
          <div className="lg:col-span-3 space-y-4">
            
            {/* Active Exam Header detail card */}
            {activeExam ? (
              <div className="bg-slate-900 rounded-xl p-5 text-white shadow">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="inline-block bg-amber-500/10 text-amber-400 px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase font-mono border border-amber-500/20">
                      {activeExam.level === 'Baccalaureate' ? 'Examen National' : 'Examen Régional'}
                    </span>
                    <h2 className="text-base font-bold mt-2 font-display leading-tight">{activeExam.subject}</h2>
                    <p className="text-xs text-slate-400 mt-1 font-light">{activeExam.stream}</p>
                  </div>

                  <div className="text-left sm:text-right shrink-0 border-t sm:border-t-0 sm:border-l border-slate-800 pt-3 sm:pt-0 sm:pl-5 text-xs font-mono space-y-1 text-slate-400">
                    <div>Date: <span className="font-bold text-slate-100">{activeExam.date}</span></div>
                    <div>Session: <span className="font-bold text-slate-100">{activeExam.session === 'Morning' ? 'Matin (08:00)' : 'A-M (14:00)'}</span></div>
                    <div>Durée: <span className="font-bold text-slate-100">{activeExam.duration} minutes ({activeExam.duration / 60}h)</span></div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Room panels grid */}
            {activeInvigilations.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center border text-slate-400">
                <Users className="h-10 w-10 text-slate-300 stroke-1 mx-auto mb-2" />
                <p className="text-sm font-semibold">Aucun candidat n'est requis de composer pour cette épreuve.</p>
                <p className="text-xs text-slate-400 mt-0.5">La section ne compte aucun candidat correspondant dans la base de données.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeInvigilations.map(inv => {
                  const room = rooms.find(r => r.id === inv.roomId);
                  if (!room) return null;

                  return (
                    <div key={inv.id} className="bg-white rounded-xl shadow-sm border border-slate-150 p-4 flex flex-col justify-between hover:shadow-md transition">
                      
                      {/* Room & candidates metrics */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                          <div>
                            <h4 className="text-sm font-bold text-slate-800 font-display">{room.name}</h4>
                            <span className="text-[10px] text-slate-400 font-mono tracking-wide">{room.building} — {room.floor}</span>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            room.type === 'Special Needs' ? 'bg-purple-100 text-purple-700 ring-1 ring-purple-200' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {room.type === 'Special Needs' ? 'Salle Adaptée (HC10)' : `${room.type}`}
                          </span>
                        </div>

                        {/* Candidates distribution checklist bubble */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          <Users className="h-4 w-4 text-emerald-600" />
                          <div className="font-semibold">
                            Candidats affectés : <span className="font-bold text-slate-800">{inv.candidateIds.length}</span>
                            <span className="text-[10px] text-slate-400 font-normal font-mono block">Code Salle unique: SL-{room.id.substring(5)}</span>
                          </div>
                        </div>

                        {/* Invigilators allocated list */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Surveillants Affectés :</span>
                          {inv.teacherIds.length === 0 ? (
                            <span className="text-xs text-rose-600 font-bold flex items-center gap-1">
                              <AlertOctagon className="h-4 w-4" /> Non attribué (Alerte HC)
                            </span>
                          ) : (
                            <div className="grid gap-1.5">
                              {inv.teacherIds.map((teachId, idx) => {
                                const teach = teachers.find(t => t.id === teachId);
                                if (!teach) return null;

                                return (
                                  <div 
                                    key={teachId}
                                    onClick={() => handleOpenReplacementSelector(inv, teachId, idx)}
                                    className="p-2 border border-slate-150 rounded-lg hover:border-emerald-500 hover:bg-emerald-50/20 cursor-pointer flex items-center justify-between group transition text-xs"
                                    title="Cliquez pour remplacer ce surveillant en urgence"
                                  >
                                    <div className="flex items-center gap-2">
                                      <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-emerald-800 font-mono">
                                        {teach.firstName[0]}{teach.lastName[0]}
                                      </div>
                                      <div>
                                        <div className="font-semibold text-slate-800 group-hover:text-emerald-700">
                                          Pr. {teach.firstName} {teach.lastName}
                                        </div>
                                        <div className="text-[10px] text-slate-400 leading-none">
                                          Matière : {teach.subject} • {teach.grade}
                                        </div>
                                      </div>
                                    </div>

                                    <span className="text-[10px] font-semibold text-slate-400 group-hover:text-emerald-600 flex items-center gap-1">
                                      <RefreshCw className="h-3 w-3 shrink-0 group-hover:animate-spin" />
                                      Remplacer
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>Min requis : {room.type === 'Amphi' ? 3 : room.type === 'Special Needs' ? 1 : 2}</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                          <UserCheck className="h-3.5 w-3.5" /> Affectation Sécurisée
                        </span>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

            {/* Constraints checklist card */}
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800 flex gap-3 leading-relaxed">
              <Info className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-emerald-900 font-display">Aide à la Décision :</span>
                Chaque surveillant affecté fait l'objet d'un calcul de compatibilité. Le click sur <span className="underline font-semibold leading-none">Remplacer</span> charge le module de recours (Auto Repair) qui vérifie les restrictions d'un seul jet et vous soumet uniquement des alternatives d'enseignants n'animant aucune leçon dans la même matière (HC1) ou déjà mobilisés ailleurs (HC3).
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 max-w-2xl mx-auto my-8">
          <Wand2 className="h-12 w-12 text-emerald-600 stroke-1 mx-auto mb-4 animate-bounce" />
          <h3 className="text-lg font-bold text-slate-800 font-display">Planification d'Examens Non Commencée</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            Le planning général des examens nationaux et régionaux de l'épreuve n'est pas encore généré. Cliquez sur le bouton ci-dessous pour déclencher l'algorithme d'optimisation des surveillants.
          </p>
          <button
            onClick={handleAutoSchedule}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-500 transition font-display"
          >
            <Wand2 className="h-4.5 w-4.5" />
            Générer le Planning d'Examens Actuel
          </button>
        </div>
      )}

      {/* Auto Repair Replacement Recommendations Modal */}
      {showReplacementModal && replacementTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-xl max-h-[80vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 font-display">Remplacement & Auto-Repair</h3>
                <p className="text-xs text-slate-500 mt-0.5">Assistance de recours direct pour les surveillants absents</p>
              </div>
              <button 
                onClick={() => setShowReplacementModal(false)}
                className="p-1 px-2 rounded-lg hover:bg-slate-100 text-xs text-slate-400"
              >
                Fermer
              </button>
            </div>

            {/* Target Teacher Profile */}
            <div className="bg-slate-50 p-4 border-b border-slate-150 text-xs">
              <div className="font-semibold text-slate-500">SURVEILLANT IMPLIQUÉ :</div>
              <div className="flex items-center justify-between mt-1">
                <div>
                  <span className="font-bold text-slate-800 font-display text-sm">
                    Pr. {teachers.find(t => t.id === replacementTarget.teacherId)?.firstName} {teachers.find(t => t.id === replacementTarget.teacherId)?.lastName}
                  </span>
                  <span className="block text-slate-500 font-mono">Matière: {teachers.find(t => t.id === replacementTarget.teacherId)?.subject}</span>
                </div>
                <div className="text-right text-slate-500 font-mono">
                  Room: {rooms.find(r => r.id === replacementTarget.invigilation.roomId)?.name}
                </div>
              </div>
            </div>

            {/* List of Recommended Replacements with scoring and conflicts warnings */}
            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-2">Autres Enseignants Disponibles :</span>
              
              {replacementOptions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Aucun enseignant de secours disponible pour ce créneau horaire.</p>
              ) : (
                <div className="space-y-2">
                  {replacementOptions.map(opt => (
                    <div 
                      key={opt.teacher.id}
                      className={`p-3 rounded-xl border flex items-center justify-between text-xs transition ${
                        opt.violatesHC 
                          ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-60' 
                          : 'border-slate-150 bg-white hover:border-emerald-500 hover:bg-emerald-50/20'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold font-display ${opt.violatesHC ? 'text-slate-500' : 'text-slate-800'}`}>
                            Pr. {opt.teacher.firstName} {opt.teacher.lastName}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-500 font-semibold">{opt.teacher.subject}</span>
                          {!opt.violatesHC && (
                            <span className="text-[10px] font-bold text-emerald-600 font-mono">Compatibilité: {opt.score}%</span>
                          )}
                        </div>
                        <p className={`mt-1 text-[11px] ${opt.violatesHC ? 'text-rose-600 font-semibold' : 'text-slate-500 font-light'}`}>
                          {opt.reason}
                        </p>
                      </div>

                      {!opt.violatesHC ? (
                        <button
                          onClick={() => executeReplacement(opt.teacher.id)}
                          className="rounded-lg bg-emerald-600 text-white font-bold px-3 py-1.5 hover:bg-emerald-500 transition shadow-sm font-display text-[11px]"
                        >
                          Remplacer
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-rose-500">
                          <Lock className="h-3 w-3" /> Bloqué
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
