/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Home, 
  Database, 
  Calendar, 
  Printer, 
  UserCheck, 
  School, 
  ExternalLink,
  Github,
  BookOpen,
  Info
} from 'lucide-react';
import { Institution, Teacher, Room, Exam, Candidate, ExamSchedule, ConflictAlert, ActivityLog } from './types';
import { 
  INITIAL_INSTITUTIONS, 
  INITIAL_TEACHERS, 
  INITIAL_ROOMS, 
  INITIAL_EXAMS, 
  INITIAL_CANDIDATES, 
  INITIAL_LOGS 
} from './data';
import { Dashboard } from './components/Dashboard';
import { DataCRUD } from './components/DataCRUD';
import { SchedulingTab } from './components/SchedulingTab';
import { ReportsTab } from './components/ReportsTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [userRole, setUserRole] = useState<'Admin' | 'School Principal' | 'Academic Supervisor' | 'Teacher'>('Admin');

  // Load state from localStorage or fallback to high-fidelity seed seeds
  const [institutions, setInstitutions] = useState<Institution[]>(() => {
    const saved = localStorage.getItem('sme_institutions');
    return saved ? JSON.parse(saved) : INITIAL_INSTITUTIONS;
  });

  const [teachers, setTeachers] = useState<Teacher[]>(() => {
    const saved = localStorage.getItem('sme_teachers');
    return saved ? JSON.parse(saved) : INITIAL_TEACHERS;
  });

  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('sme_rooms');
    return saved ? JSON.parse(saved) : INITIAL_ROOMS;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const saved = localStorage.getItem('sme_exams');
    return saved ? JSON.parse(saved) : INITIAL_EXAMS;
  });

  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const saved = localStorage.getItem('sme_candidates');
    return saved ? JSON.parse(saved) : INITIAL_CANDIDATES;
  });

  const [schedule, setSchedule] = useState<ExamSchedule | null>(() => {
    const saved = localStorage.getItem('sme_schedule');
    return saved ? JSON.parse(saved) : null;
  });

  const [alerts, setAlerts] = useState<ConflictAlert[]>(() => {
    const saved = localStorage.getItem('sme_alerts');
    return saved ? JSON.parse(saved) : [];
  });

  const [logs, setLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('sme_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  // Sync state to localStorage on modification
  useEffect(() => {
    localStorage.setItem('sme_institutions', JSON.stringify(institutions));
  }, [institutions]);

  useEffect(() => {
    localStorage.setItem('sme_teachers', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('sme_rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    localStorage.setItem('sme_exams', JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem('sme_candidates', JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    localStorage.setItem('sme_schedule', JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem('sme_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('sme_logs', JSON.stringify(logs));
  }, [logs]);

  // Helper function to append log records
  const handleAddLog = (action: string, icon: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      user: `Directeur LMY (${userRole})`,
      action,
      icon
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50)); // limit to last 50 logs of this node
  };

  return (
    <div className="min-h-screen flex text-slate-800 bg-slate-50">
      
      {/* 1. LEFT NAVIGATION BAR (Hidden completely during Print layouts) */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 no-print border-r border-slate-900">
        <div className="space-y-6">
          
          {/* Brand header */}
          <div className="p-5 border-b border-slate-800 flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center font-bold text-white shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-400">
              🇲🇦
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white font-display uppercase tracking-widest">
                Smart Exam
              </h2>
              <span className="text-[10px] text-emerald-400 font-mono tracking-wide">
                MOROCCO • PORTAL
              </span>
            </div>
          </div>

          {/* Navigation Tab Links */}
          <nav className="px-3 space-y-1 text-xs">
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold font-display transition ${
                activeTab === 'dashboard' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-slate-100 text-slate-400'
              }`}
            >
              <Home className="h-4.5 w-4.5" />
              Tableau de Bord
            </button>

            <button
              onClick={() => setActiveTab('db')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold font-display transition ${
                activeTab === 'db' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-slate-100 text-slate-400'
              }`}
            >
              <Database className="h-4.5 w-4.5" />
              Bases de Données
            </button>

            <button
              onClick={() => setActiveTab('scheduling')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold font-display transition ${
                activeTab === 'scheduling' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-slate-100 text-slate-400'
              }`}
            >
              <Calendar className="h-4.5 w-4.5" />
              Surveillance & Planning
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold font-display transition ${
                activeTab === 'reports' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-slate-100 text-slate-400'
              }`}
            >
              <Printer className="h-4.5 w-4.5" />
              Rapports PDF & Print
            </button>

            <button
              onClick={() => setActiveTab('about')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-bold font-display transition ${
                activeTab === 'about' 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'hover:bg-slate-800 hover:text-slate-100 text-slate-400'
              }`}
            >
              <Info className="h-4.5 w-4.5" />
              À propos / Informations
            </button>

          </nav>
        </div>

        {/* Demo role choosing tools and system state footer */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="bg-slate-800/55 p-3 rounded-lg space-y-2">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider block uppercase">Compte Simulés (Demo) :</span>
            <select
              value={userRole}
              onChange={(e) => {
                const role = e.target.value as any;
                setUserRole(role);
                handleAddLog(`Changement de session utilisateur vers : ${role}`, 'UserCheck');
              }}
              className="w-full bg-slate-900 border border-slate-700 text-xs text-slate-300 p-1.5 rounded outline-none cursor-pointer"
            >
              <option value="Admin">Administrateur Régional</option>
              <option value="School Principal">Directeur Lycée (Principal)</option>
              <option value="Academic Supervisor">Inspecteur Académique</option>
              <option value="Teacher">Enseignant Surveillant</option>
            </select>
          </div>

          <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between">
            <span>Rabat Academy v1.0</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        </div>
      </aside>

      {/* 2. ACTIVE SYSTEM PAGE CONTAINER */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top bar (only visible when not printing) */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <School className="h-5 w-5 text-emerald-800" />
            <h1 className="text-sm font-bold text-slate-800 font-display">
              Centre Lycée Moulay Youssef — Académie Régionale de Rabat
            </h1>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="text-slate-400 font-normal">Rôle :</span>
            <span className="rounded bg-emerald-50 px-2.5 py-1 text-emerald-800 font-bold uppercase tracking-wider text-[10px]">
              {userRole}
            </span>
          </div>
        </header>

        {/* Dynamic page switches */}
        <div className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && (
            <Dashboard 
              teachers={teachers}
              rooms={rooms}
              exams={exams}
              candidates={candidates}
              schedule={schedule}
              alerts={alerts}
              logs={logs}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'db' && (
            <DataCRUD 
              institutions={institutions}
              teachers={teachers}
              rooms={rooms}
              exams={exams}
              candidates={candidates}
              onUpdateTeachers={(newT) => setTeachers(newT)}
              onUpdateRooms={(newR) => setRooms(newR)}
              onUpdateExams={(newE) => setExams(newE)}
              onUpdateCandidates={(newC) => setCandidates(newC)}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'scheduling' && (
            <SchedulingTab 
              teachers={teachers}
              rooms={rooms}
              exams={exams}
              candidates={candidates}
              schedule={schedule}
              onUpdateSchedule={(newS) => setSchedule(newS)}
              onUpdateAlerts={(newA) => setAlerts(newA)}
              onAddLog={handleAddLog}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsTab 
              teachers={teachers}
              rooms={rooms}
              exams={exams}
              candidates={candidates}
              schedule={schedule}
            />
          )}

          {activeTab === 'about' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 max-w-3xl mx-auto space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h1 className="text-2xl font-black text-slate-800 font-display">Smart Exam Morocco</h1>
                <p className="text-sm text-slate-500 mt-1">Conformité et gestion scientifique des examens d'État selon l'Académie de Rabat</p>
              </div>

              <div className="space-y-4 text-xs leading-relaxed text-slate-600 font-light text-justify">
                <p>
                  Ce portail a été conçu pour répondre spécifiquement aux défis opérationnels des centres d'examen de l'enseignement au Maroc, lors des épreuves critiques : l'Examen National du Baccalauréat, l'Examen Régional Unifié de première année bac, et les sessions provinciales ou de rattrapage d'Ahrar.
                </p>

                <h3 className="text-sm font-bold text-slate-800 font-display mt-4 uppercase tracking-wide">Règles Métier Intégrées (Contraintes de Surveillance)</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="p-3 bg-rose-50/50 rounded-lg border border-rose-100">
                    <span className="font-bold text-rose-700 font-mono text-[10px] uppercase">Contraintes Majeures (Hard Constraints) :</span>
                    <ul className="list-disc pl-4 mt-2 font-semibold text-slate-700 space-y-1">
                      <li>HC1 : Exclusion d'un enseignant sur sa propre matière.</li>
                      <li>HC3 : Protection stricte contre la double attribution simultanée de créneau.</li>
                      <li>HC4 : Respect absolu du quota de séances quotidiennes de surveillance.</li>
                      <li>HC5 : Respect automatique des calendriers d'indisponibilité physique.</li>
                      <li>HC8 : Capping strict à 20 candidats maximum par salle pour le Baccalauréat.</li>
                      <li>HC10 : Isolation prioritaire des élèves à besoins d'adaptations physiques.</li>
                    </ul>
                  </div>

                  <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-100">
                    <span className="font-bold text-amber-800 font-mono text-[10px] uppercase">Règles d'Équité (Soft Constraints) :</span>
                    <ul className="list-disc pl-4 mt-2 font-semibold text-slate-700 space-y-1">
                      <li>SC1 : Distribution équitable de charge (écarts minimes de surveillance).</li>
                      <li>SC2 : Diversification des locaux (ne pas affecter le même prof à la même salle).</li>
                      <li>SC3 : Diversification des binômes (re-jumelage filtré).</li>
                      <li>SC4 : Respect prioritaire de la préférence de tranche (Matin ou Après-Midi).</li>
                      <li>SC6 : Écarter si possible les enseignants d'élèves de leur propre école.</li>
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <span className="font-extrabold text-slate-800 text-xs block">Conçu et développé pour les Administrateurs d'AREF</span>
                  <p className="mt-1 text-slate-400">
                    Rabat-Salé-Kénitra, Département des examens et concours. Code de déploiement sécurisé pour usage de production.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

      </main>

    </div>
  );
}
