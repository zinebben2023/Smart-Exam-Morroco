/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Building2, 
  Users, 
  Home, 
  GraduationCap, 
  AlertTriangle, 
  CheckCircle, 
  ShieldCheck, 
  Clock, 
  TrendingUp,
  FileText
} from 'lucide-react';
import { Teacher, Room, Exam, Candidate, ExamSchedule, ConflictAlert, ActivityLog } from '../types';
import { calculateScheduleMetrics } from '../engine';

interface DashboardProps {
  teachers: Teacher[];
  rooms: Room[];
  exams: Exam[];
  candidates: Candidate[];
  schedule: ExamSchedule | null;
  alerts: ConflictAlert[];
  logs: ActivityLog[];
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  teachers,
  rooms,
  exams,
  candidates,
  schedule,
  alerts,
  logs,
  onNavigate
}) => {
  const activeTeachersCount = teachers.filter(t => t.active).length;
  const availableRoomsCount = rooms.filter(r => r.available).length;
  const specialNeedsCandidatesCount = candidates.filter(c => c.specialNeeds).length;

  // Compute scheduling engine metrics
  const metrics = schedule 
    ? calculateScheduleMetrics(schedule, teachers) 
    : { qualityScore: 0, fairnessScore: 0, workloadBalance: 0, conflictsCount: 0 };

  const hardConflicts = alerts.filter(a => a.type === 'HC');
  const softConflicts = alerts.filter(a => a.type === 'SC');

  // Compute teacher workload data for our custom SVG chart
  const activeTeachers = teachers.filter(t => t.active);
  const teacherWorkload = activeTeachers.map(t => {
    let count = 0;
    if (schedule) {
      schedule.invigilations.forEach(inv => {
        if (inv.teacherIds.includes(t.id)) count++;
      });
    }
    return { name: `${t.firstName.substring(0, 1)}. ${t.lastName}`, count, subject: t.subject };
  }).sort((a, b) => b.count - a.count).slice(0, 8); // Top 8 teachers by workload

  return (
    <div className="space-y-6">
      {/* Top Banner with Moroccan Branding */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-900 p-6 text-white shadow-lg">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-emerald-700/20 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 h-48 w-48 rounded-full bg-amber-500/10 blur-2xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
              Royaume du Maroc
            </span>
            <h1 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight font-display">
              Portail de Gestion des Examens Classiques
            </h1>
            <p className="mt-1 text-sm text-emerald-100 max-w-2xl font-light">
              Gérez automatiquement la répartition des candidats, la surveillance des salles, les contraintes d'affectation et l'édition des fiches officielles pour les examens régionaux et nationaux du Baccalauréat.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <button
              onClick={() => onNavigate('scheduling')}
              className="rounded-lg bg-amber-500 px-4 py-2 font-medium text-slate-900 hover:bg-amber-400 transition text-sm flex items-center gap-2 shadow"
            >
              <TrendingUp className="h-4 w-4" />
              Générer Planning
            </button>
          </div>
        </div>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Candidats</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">{candidates.length}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-semibold text-amber-600">{specialNeedsCandidatesCount} S. spécifiques</span>
            </p>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="rounded-lg bg-indigo-50 p-3 text-indigo-700">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Enseignants</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">{teachers.length}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-semibold text-emerald-600">{activeTeachersCount} Actifs</span> sur {teachers.length}
            </p>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="rounded-lg bg-amber-50 p-3 text-amber-700">
            <Home className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Salles de Classe</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">{rooms.length}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-semibold text-teal-600">{availableRoomsCount} Prêtes</span> à l'usage
            </p>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition">
          <div className="rounded-lg bg-sky-50 p-3 text-sky-700">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Établissements</p>
            <h3 className="text-xl font-bold text-slate-900 mt-1">3</h3>
            <p className="text-xs text-slate-500 mt-0.5">Région Rabat-Salé</p>
          </div>
        </div>
      </div>

      {/* Scheduling Engine Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quality Score Meter */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800 font-display">Qualité du Planning</h2>
              <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">Diagnostic</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Algorithme d'optimisation des contraintes</p>

            <div className="flex flex-col items-center justify-center my-6">
              {schedule ? (
                <div className="relative flex items-center justify-center">
                  {/* Gauge representation */}
                  <svg className="h-32 w-32">
                    <circle
                      className="text-slate-100"
                      strokeWidth="8"
                      stroke="currentColor"
                      fill="transparent"
                      r="50"
                      cx="64"
                      cy="64"
                    />
                    <circle
                      className={metrics.qualityScore > 80 ? "text-emerald-500" : metrics.qualityScore > 50 ? "text-amber-500" : "text-rose-500"}
                      strokeWidth="8"
                      strokeDasharray={2 * Math.PI * 50}
                      strokeDashoffset={2 * Math.PI * 50 * (1 - metrics.qualityScore / 100)}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="50"
                      cx="64"
                      cy="64"
                      transform="rotate(-90 64 64)"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-slate-900 font-heading">{metrics.qualityScore}%</span>
                    <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">Score</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-32 text-slate-400">
                  <AlertTriangle className="h-8 w-8 stroke-1 text-slate-300 mb-1" />
                  <span className="text-xs text-center">Aucun planning généré</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-50">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Équité de charge (SC1) :</span>
              <span className="font-semibold text-slate-800">{schedule ? `${metrics.fairnessScore}%` : '—'}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Balance matin/soir (SC4) :</span>
              <span className="font-semibold text-slate-800">{schedule ? `${metrics.workloadBalance}%` : '—'}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Statut du Planning :</span>
              <span className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-550 bg-amber-100 text-amber-800">
                {schedule ? schedule.status : 'Non initialisé'}
              </span>
            </div>
          </div>
        </div>

        {/* Workload Custom SVG Bar Chart */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-800 font-display">Équilibre de Charge des Enseignants</h2>
              <p className="text-xs text-slate-500">Heures de surveillances attribuées aux enseignants actifs</p>
            </div>
            <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600">Top 8</span>
          </div>

          {schedule ? (
            <div className="space-y-4">
              {/* Custom responsive lightweight dynamic bar lines */}
              <div className="grid gap-3">
                {teacherWorkload.map((tw, index) => (
                  <div key={index} className="flex items-center text-xs gap-3">
                    <div className="w-24 text-slate-600 font-semibold truncate leading-tight">
                      {tw.name}
                      <span className="block text-[10px] text-slate-400 font-normal truncate">{tw.subject}</span>
                    </div>
                    
                    {/* SVG Representation or pure Tailwind Bar */}
                    <div className="flex-1 bg-slate-100 h-3 rounded-full overflow-hidden relative">
                      <div 
                        className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(12, (tw.count / 4) * 100)}%` }} // normalized max count is 4 for demonstration
                      ></div>
                    </div>

                    <div className="w-20 text-right font-semibold text-slate-700">
                      {tw.count} sessions
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-56 text-slate-400">
              <ShieldCheck className="h-10 w-10 text-slate-200 mb-1" />
              <p className="text-sm">Générez un planning pour voir l'analyse d'indisponibilité et de charge de surveillance.</p>
            </div>
          )}
        </div>

      </div>

      {/* Constraints & Notification Center */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Compliance Conflicts */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 lg:col-span-2 space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-800 font-display">Alertes de Conformité Règlementaire</h2>
            <p className="text-xs text-slate-500 mt-1">Conformité aux règles du Ministère de l'Éducation Nationale</p>
            
            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1">
              {alerts.length > 0 ? (
                alerts.map((al) => (
                  <div 
                    key={al.id} 
                    className={`p-3 rounded-lg flex gap-3 text-xs border ${
                      al.type === 'HC' 
                        ? 'bg-rose-50 border-rose-100 text-rose-800' 
                        : 'bg-amber-50 border-amber-100 text-amber-800'
                    }`}
                  >
                    <AlertTriangle className={`h-5 w-5 shrink-0 ${al.type === 'HC' ? 'text-rose-600' : 'text-amber-600'}`} />
                    <div>
                      <div className="flex items-center gap-2 font-bold font-display">
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono leading-none ${
                          al.type === 'HC' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {al.code}
                        </span>
                        <span>{al.title}</span>
                      </div>
                      <p className="mt-1 text-[11px] font-light leading-relaxed">{al.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-emerald-800 bg-emerald-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-emerald-600 mb-1" />
                  <span className="font-bold text-xs">Contrôle de Conformité Réussi</span>
                  <p className="text-[10px] text-center mt-1">Toutes les contraintes matérielles (HC1-HC13) et d'équité (SC1-SC6) sont pleinement satisfaites.</p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Bloquants prioritaires (Hard) : <span className="font-bold text-rose-600">{hardConflicts.length}</span></span>
            <span className="text-slate-500">Avertissements (Soft) : <span className="font-bold text-amber-600">{softConflicts.length}</span></span>
          </div>
        </div>

        {/* Activity Logs timelines */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 lg:col-span-1">
          <h2 className="text-base font-bold text-slate-800 font-display mb-1">Journal de l'Établissement</h2>
          <p className="text-xs text-slate-500 mb-4">Activités administratives récentes</p>

          <div className="flow-root">
            <ul className="-mb-8">
              {logs.map((log, index) => (
                <li key={log.id}>
                  <div className="relative pb-5">
                    {index !== logs.length - 1 ? (
                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex space-x-3 items-start">
                      <div>
                        <span className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center ring-4 ring-white">
                          <Clock className="h-4 w-4 text-slate-500" />
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 pt-1.5">
                        <p className="text-xs font-semibold text-slate-700 leading-tight">
                          {log.action}
                        </p>
                        <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
                          <span>{log.user}</span>
                          <span>{log.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>

      {/* Moroccan examination calendar checklist */}
      <div className="bg-slate-900 text-white rounded-xl p-5 shadow-inner">
        <h3 className="text-sm font-bold text-amber-500 font-heading tracking-wide uppercase">Sessions Officielles d'Examen Planifiées (Juin 2026)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
          <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
            <span className="text-[10px] font-bold text-emerald-400 font-mono">15 JUIN 2026 • LUNDI</span>
            <h4 className="text-xs font-bold text-slate-100 mt-1">Examen National Bac</h4>
            <p className="text-[10px] text-slate-400 mt-1">Sciences Maths, Physiques & Sciences de la Vie. Surveillance double requise par salle.</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
            <span className="text-[10px] font-bold text-emerald-400 font-mono">16 JUIN 2026 • MARDI</span>
            <h4 className="text-xs font-bold text-slate-100 mt-1">Examen National Bac</h4>
            <p className="text-[10px] text-slate-400 mt-1">Philosophie - Lettres & Humaines. Établis sur Salle Standard et Amphi.</p>
          </div>
          <div className="bg-slate-800 p-3 rounded-lg border border-slate-700">
            <span className="text-[10px] font-bold text-amber-400 font-mono">17 JUIN 2026 • MERCREDI</span>
            <h4 className="text-xs font-bold text-slate-100 mt-1">Examen Régional Unifié</h4>
            <p className="text-[10px] text-slate-400 mt-1">1ère Année Bac - Français et Éducation Islamique. Tous les candidats scientifiques.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
