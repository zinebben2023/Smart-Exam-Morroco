/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  GraduationCap, 
  Home, 
  CalendarDays, 
  Users, 
  X, 
  Check, 
  AlertCircle
} from 'lucide-react';
import { Teacher, Room, Exam, Candidate, Institution } from '../types';

interface DataCRUDProps {
  institutions: Institution[];
  teachers: Teacher[];
  rooms: Room[];
  exams: Exam[];
  candidates: Candidate[];
  onUpdateTeachers: (teachers: Teacher[]) => void;
  onUpdateRooms: (rooms: Room[]) => void;
  onUpdateExams: (exams: Exam[]) => void;
  onUpdateCandidates: (candidates: Candidate[]) => void;
  onAddLog: (action: string, icon: string) => void;
}

export const DataCRUD: React.FC<DataCRUDProps> = ({
  institutions,
  teachers,
  rooms,
  exams,
  candidates,
  onUpdateTeachers,
  onUpdateRooms,
  onUpdateExams,
  onUpdateCandidates,
  onAddLog
}) => {
  const [activeTab, setActiveTab] = useState<'teachers' | 'rooms' | 'exams' | 'candidates'>('teachers');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOption, setFilterOption] = useState('All');

  // Modal control states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form States
  // Teacher form states
  const [tFirstName, setTFirstName] = useState('');
  const [tLastName, setTLastName] = useState('');
  const [tGender, setTGender] = useState<'M' | 'F'>('M');
  const [tSubject, setTSubject] = useState('');
  const [tInst, setTInst] = useState('inst-1');
  const [tPhone, setTPhone] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tGrade, setTGrade] = useState<'Secondary' | 'Agrégé' | 'Middle'>('Secondary');
  const [tMaxSessions, setTMaxSessions] = useState(2);
  const [tUnavailDates, setTUnavailDates] = useState<string[]>([]);
  const [tPrefPeriods, setTPrefPeriods] = useState<('Morning' | 'Afternoon')[]>([]);
  const [tBannedRooms, setTBannedRooms] = useState<string[]>([]);
  const [tActive, setTActive] = useState(true);

  // Room form states
  const [rName, setRName] = useState('');
  const [rBuilding, setRBuilding] = useState('Bloc A');
  const [rFloor, setRFloor] = useState('Rez-de-chaussée');
  const [rCapacity, setRCapacity] = useState(20);
  const [rType, setRType] = useState<'Standard' | 'Amphi' | 'Special Needs'>('Standard');
  const [rAvailable, setRAvailable] = useState(true);

  // Exam form states
  const [eTitle, setETitle] = useState('');
  const [eLevel, setELevel] = useState<'Baccalaureate' | 'Regional'>('Baccalaureate');
  const [eStream, setEStream] = useState('');
  const [eSubject, setESubject] = useState('');
  const [eDuration, setEDuration] = useState(120);
  const [eDate, setEDate] = useState('2026-06-15');
  const [eSession, setESession] = useState<'Morning' | 'Afternoon'>('Morning');
  const [eCoef, setECoef] = useState(4);

  // Candidate form states
  const [cMassar, setCMassar] = useState('');
  const [cFirst, setCFirst] = useState('');
  const [cLast, setCLast] = useState('');
  const [cGender, setCGender] = useState<'M' | 'F'>('M');
  const [cStream, setCStream] = useState('');
  const [cLevel, setCLevel] = useState<'Baccalaureate' | 'Regional'>('Baccalaureate');
  const [cInst, setCInst] = useState('inst-1');
  const [cSpecial, setCSpecial] = useState(false);
  const [cType, setCType] = useState<'Regular' | 'Free (Ahrar)'>('Regular');

  const openAddModal = () => {
    setEditingId(null);
    clearForms();
    setShowModal(true);
  };

  const clearForms = () => {
    // Teachers
    setTFirstName('');
    setTLastName('');
    setTGender('M');
    setTSubject('');
    setTInst('inst-1');
    setTPhone('');
    setTEmail('');
    setTGrade('Secondary');
    setTMaxSessions(2);
    setTUnavailDates([]);
    setTPrefPeriods([]);
    setTBannedRooms([]);
    setTActive(true);

    // Rooms
    setRName('');
    setRBuilding('Bloc A');
    setRFloor('Rez-de-chaussée');
    setRCapacity(20);
    setRType('Standard');
    setRAvailable(true);

    // Exams
    setETitle('');
    setELevel('Baccalaureate');
    setEStream('');
    setESubject('');
    setEDuration(120);
    setEDate('2026-06-15');
    setESession('Morning');
    setECoef(4);

    // Candidates
    setCMassar('');
    setCFirst('');
    setCLast('');
    setCGender('M');
    setCStream('');
    setCLevel('Baccalaureate');
    setCInst('inst-1');
    setCSpecial(false);
    setCType('Regular');
  };

  const openEditModal = (id: string) => {
    setEditingId(id);
    if (activeTab === 'teachers') {
      const match = teachers.find(t => t.id === id);
      if (match) {
        setTFirstName(match.firstName);
        setTLastName(match.lastName);
        setTGender(match.gender);
        setTSubject(match.subject);
        setTInst(match.institutionId);
        setTPhone(match.phone);
        setTEmail(match.email);
        setTGrade(match.grade);
        setTMaxSessions(match.maxSessionsPerDay);
        setTUnavailDates(match.unavailableDates);
        setTPrefPeriods(match.preferredPeriods);
        setTBannedRooms(match.bannedRooms);
        setTActive(match.active);
      }
    } else if (activeTab === 'rooms') {
      const match = rooms.find(r => r.id === id);
      if (match) {
        setRName(match.name);
        setRBuilding(match.building);
        setRFloor(match.floor);
        setRCapacity(match.capacity);
        setRType(match.type);
        setRAvailable(match.available);
      }
    } else if (activeTab === 'exams') {
      const match = exams.find(e => e.id === id);
      if (match) {
        setETitle(match.title);
        setELevel(match.level);
        setEStream(match.stream);
        setESubject(match.subject);
        setEDuration(match.duration);
        setEDate(match.date);
        setESession(match.session);
        setECoef(match.coefficient);
      }
    } else if (activeTab === 'candidates') {
      const match = candidates.find(c => c.id === id);
      if (match) {
        setCMassar(match.massarCode);
        setCFirst(match.firstName);
        setCLast(match.lastName);
        setCGender(match.gender);
        setCStream(match.stream);
        setCLevel(match.level);
        setCInst(match.institutionId);
        setCSpecial(match.specialNeeds);
        setCType(match.candidateType);
      }
    }
    setShowModal(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Voulez-vous vraiment supprimer "${name}" ?`)) return;

    if (activeTab === 'teachers') {
      onUpdateTeachers(teachers.filter(t => t.id !== id));
      onAddLog(`Suppression de l'enseignant: ${name}`, 'Trash2');
    } else if (activeTab === 'rooms') {
      onUpdateRooms(rooms.filter(r => r.id !== id));
      onAddLog(`Suppression de la salle: ${name}`, 'Trash2');
    } else if (activeTab === 'exams') {
      onUpdateExams(exams.filter(e => e.id !== id));
      onAddLog(`Suppression de l'examen: ${name}`, 'Trash2');
    } else if (activeTab === 'candidates') {
      onUpdateCandidates(candidates.filter(c => c.id !== id));
      onAddLog(`Suppression du candidat: ${name}`, 'Trash2');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'teachers') {
      if (!tFirstName || !tLastName || !tSubject) {
        alert('Veuillez remplir les champs obligatoires.');
        return;
      }

      if (editingId) {
        // Edit Teacher
        const updated = teachers.map(t => {
          if (t.id === editingId) {
            return {
              ...t,
              firstName: tFirstName,
              lastName: tLastName,
              gender: tGender,
              subject: tSubject,
              institutionId: tInst,
              phone: tPhone,
              email: tEmail,
              grade: tGrade,
              maxSessionsPerDay: tMaxSessions,
              unavailableDates: tUnavailDates,
              preferredPeriods: tPrefPeriods,
              bannedRooms: tBannedRooms,
              active: tActive
            };
          }
          return t;
        });
        onUpdateTeachers(updated);
        onAddLog(`Modification de l'enseignant: PR. ${tLastName}`, 'Edit');
      } else {
        // Add Teacher
        const newTeacher: Teacher = {
          id: `teach-${Date.now()}`,
          firstName: tFirstName,
          lastName: tLastName,
          gender: tGender,
          subject: tSubject,
          institutionId: tInst,
          phone: tPhone,
          email: tEmail,
          grade: tGrade,
          maxSessionsPerDay: tMaxSessions,
          unavailableDates: tUnavailDates,
          preferredPeriods: tPrefPeriods,
          bannedRooms: tBannedRooms,
          bannedPartners: [],
          active: tActive
        };
        onUpdateTeachers([...teachers, newTeacher]);
        onAddLog(`Ajout de l'enseignant: PR. ${tLastName}`, 'Plus');
      }
    } else if (activeTab === 'rooms') {
      if (!rName || !rCapacity) {
        alert('Champs obligatoires manquants.');
        return;
      }
      if (editingId) {
        const updated = rooms.map(r => {
          if (r.id === editingId) {
            return { ...r, name: rName, building: rBuilding, floor: rFloor, capacity: rCapacity, type: rType, available: rAvailable };
          }
          return r;
        });
        onUpdateRooms(updated);
        onAddLog(`Modification de la salle: ${rName}`, 'Edit');
      } else {
        const newRoom: Room = {
          id: `room-${Date.now()}`,
          name: rName,
          building: rBuilding,
          floor: rFloor,
          capacity: rCapacity,
          type: rType,
          available: rAvailable
        };
        onUpdateRooms([...rooms, newRoom]);
        onAddLog(`Ajout de la salle: ${rName}`, 'Plus');
      }
    } else if (activeTab === 'exams') {
      if (!eTitle || !eSubject || !eStream) {
        alert('Champs obligatoires manquants.');
        return;
      }
      if (editingId) {
        const updated = exams.map(ex => {
          if (ex.id === editingId) {
            return { ...ex, title: eTitle, level: eLevel, stream: eStream, subject: eSubject, duration: eDuration, date: eDate, session: eSession, coefficient: eCoef };
          }
          return ex;
        });
        onUpdateExams(updated);
        onAddLog(`Modification de l'épreuve: ${eSubject}`, 'Edit');
      } else {
        const newExam: Exam = {
          id: `exam-${Date.now()}`,
          title: eTitle,
          level: eLevel,
          stream: eStream,
          subject: eSubject,
          duration: eDuration,
          date: eDate,
          session: eSession,
          coefficient: eCoef
        };
        onUpdateExams([...exams, newExam]);
        onAddLog(`Ajout de l'épreuve: ${eSubject}`, 'Plus');
      }
    } else if (activeTab === 'candidates') {
      if (!cMassar || !cFirst || !cLast || !cStream) {
        alert('Champs obligatoires manquants.');
        return;
      }
      if (editingId) {
        const updated = candidates.map(c => {
          if (c.id === editingId) {
            return { ...c, massarCode: cMassar, firstName: cFirst, lastName: cLast, gender: cGender, stream: cStream, level: cLevel, institutionId: cInst, specialNeeds: cSpecial, candidateType: cType };
          }
          return c;
        });
        onUpdateCandidates(updated);
        onAddLog(`Modification du candidat: ${cFirst} ${cLast}`, 'Edit');
      } else {
        const newCand: Candidate = {
          id: `cand-${Date.now()}`,
          massarCode: cMassar,
          firstName: cFirst,
          lastName: cLast,
          gender: cGender,
          stream: cStream,
          level: cLevel,
          institutionId: cInst,
          specialNeeds: cSpecial,
          candidateType: cType
        };
        onUpdateCandidates([...candidates, newCand]);
        onAddLog(`Ajout de l'élève: ${cFirst} ${cLast}`, 'Plus');
      }
    }

    setShowModal(false);
  };

  const handleUnavailableToggle = (date: string) => {
    if (tUnavailDates.includes(date)) {
      setTUnavailDates(tUnavailDates.filter(d => d !== date));
    } else {
      setTUnavailDates([...tUnavailDates, date]);
    }
  };

  const handlePrefToggle = (period: 'Morning' | 'Afternoon') => {
    if (tPrefPeriods.includes(period)) {
      setTPrefPeriods(tPrefPeriods.filter(p => p !== period));
    } else {
      setTPrefPeriods([...tPrefPeriods, period]);
    }
  };

  // Filters candidates, teachers, rooms, exams
  const getFilteredData = () => {
    const q = searchQuery.toLowerCase();
    if (activeTab === 'teachers') {
      return teachers.filter(t => {
        const matchesSearch = t.firstName.toLowerCase().includes(q) || t.lastName.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
        if (filterOption === 'All') return matchesSearch;
        if (filterOption === 'Active') return matchesSearch && t.active;
        if (filterOption === 'Inactive') return matchesSearch && !t.active;
        return matchesSearch && t.subject === filterOption;
      });
    }

    if (activeTab === 'rooms') {
      return rooms.filter(r => {
        const matchesSearch = r.name.toLowerCase().includes(q) || r.building.toLowerCase().includes(q) || r.type.toLowerCase().includes(q);
        if (filterOption === 'All') return matchesSearch;
        if (filterOption === 'Special') return matchesSearch && r.type === 'Special Needs';
        if (filterOption === 'Unavailable') return matchesSearch && !r.available;
        return matchesSearch;
      });
    }

    if (activeTab === 'exams') {
      return exams.filter(e => {
        const matchesSearch = e.subject.toLowerCase().includes(q) || e.stream.toLowerCase().includes(q) || e.title.toLowerCase().includes(q);
        if (filterOption === 'All') return matchesSearch;
        if (filterOption === 'Baccalaureate') return matchesSearch && e.level === 'Baccalaureate';
        if (filterOption === 'Regional') return matchesSearch && e.level === 'Regional';
        return matchesSearch;
      });
    }

    if (activeTab === 'candidates') {
      return candidates.filter(c => {
        const matchesSearch = c.firstName.toLowerCase().includes(q) || c.lastName.toLowerCase().includes(q) || c.massarCode.toLowerCase().includes(q) || c.stream.toLowerCase().includes(q);
        if (filterOption === 'All') return matchesSearch;
        if (filterOption === 'SpecialNeeds') return matchesSearch && c.specialNeeds;
        if (filterOption === 'Free') return matchesSearch && c.candidateType === 'Free (Ahrar)';
        return matchesSearch;
      });
    }
    return [];
  };

  const filteredItems = getFilteredData();

  return (
    <div className="space-y-6">
      {/* Tab Selector Header */}
      <div className="flex border-b border-slate-200 bg-white p-2 rounded-xl shadow-sm gap-2">
        <button
          onClick={() => { setActiveTab('teachers'); setSearchQuery(''); setFilterOption('All'); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold font-display transition ${
            activeTab === 'teachers' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          Enseignants ({teachers.length})
        </button>
        <button
          onClick={() => { setActiveTab('rooms'); setSearchQuery(''); setFilterOption('All'); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold font-display transition ${
            activeTab === 'rooms' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Home className="h-4 w-4" />
          Locaux ({rooms.length})
        </button>
        <button
          onClick={() => { setActiveTab('exams'); setSearchQuery(''); setFilterOption('All'); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold font-display transition ${
            activeTab === 'exams' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          Épreuves ({exams.length})
        </button>
        <button
          onClick={() => { setActiveTab('candidates'); setSearchQuery(''); setFilterOption('All'); }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold font-display transition ${
            activeTab === 'candidates' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4 w-4" />
          Élèves ({candidates.length})
        </button>
      </div>

      {/* Database Filters bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div className="flex flex-1 items-center gap-2 max-w-md bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Rechercher un ${
              activeTab === 'teachers' ? 'enseignant, classe...' : 
              activeTab === 'rooms' ? 'local, bâtiment...' : 
              activeTab === 'exams' ? 'sujet, niveau...' : 'élève, Massar...'
            }`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <Filter className="h-3.5 w-3.5" />
            Filtrer par :
          </div>
          <select
            value={filterOption}
            onChange={(e) => setFilterOption(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 outline-none hover:border-slate-350"
          >
            <option value="All">Tous les dossiers</option>
            {activeTab === 'teachers' && (
              <>
                <option value="Active">Uniquement Actifs</option>
                <option value="Inactive">Inactifs / En Congé</option>
                <option value="Mathématiques">Mathématiques</option>
                <option value="Physique-Chimie">Physique-Chimie</option>
                <option value="Philosophie">Philosophie</option>
              </>
            )}
            {activeTab === 'rooms' && (
              <>
                <option value="Special">Besoins Spécifiques (Adaptés)</option>
                <option value="Unavailable">Salles Indisponibles</option>
              </>
            )}
            {activeTab === 'exams' && (
              <>
                <option value="Baccalaureate">Contrôle National (BACCALAURÉAT)</option>
                <option value="Regional">Contrôle Régional Unifié</option>
              </>
            )}
            {activeTab === 'candidates' && (
              <>
                <option value="SpecialNeeds">Besoins Spécifiques</option>
                <option value="Free">Candidats Libres (Ahrar)</option>
              </>
            )}
          </select>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-500 transition font-display"
          >
            <Plus className="h-4 w-4" />
            Ajouter Nouveau
          </button>
        </div>
      </div>

      {/* Main Responsive Tables Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <AlertCircle className="h-10 w-10 text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-medium">Aucun résultat ne correspond à vos filtres.</p>
            <p className="text-xs text-slate-400 mt-1">Vous pouvez réinitialiser la recherche ou ajouter une nouvelle fiche.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {activeTab === 'teachers' && (
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 font-semibold font-display text-slate-705 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-6 py-4">Nom Complet</th>
                    <th className="px-6 py-4">Matière Enseignée</th>
                    <th className="px-6 py-4">Grade & Quota Max</th>
                    <th className="px-6 py-4">Établissement</th>
                    <th className="px-6 py-4">Indisponibilités</th>
                    <th className="px-6 py-4">Statut</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredItems.map((item) => {
                    const t = item as Teacher;
                    const instName = institutions.find(i => i.id === t.institutionId)?.name || 'Inconnu';
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${
                              t.gender === 'M' ? 'bg-indigo-50 text-indigo-700' : 'bg-rose-50 text-rose-700'
                            }`}>
                              {t.firstName[0]}{t.lastName[0]}
                            </div>
                            <div>
                              <span className="font-semibold text-slate-800">Pr. {t.firstName} {t.lastName}</span>
                              <span className="block text-[11px] text-slate-500 font-mono">{t.email} • {t.phone}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                            {t.subject}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          <span className="font-semibold text-slate-800 block">{t.grade}</span>
                          <span className="text-slate-500 font-mono">Max: {t.maxSessionsPerDay} fois/jour</span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-600">{instName}</td>
                        <td className="px-6 py-4">
                          {t.unavailableDates.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {t.unavailableDates.map((d, index) => (
                                <span key={index} className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 font-mono">
                                  {d.substring(5)}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-emerald-600 flex items-center gap-1 font-semibold leading-none">
                              <Check className="h-3.5 w-3.5 stroke-[3]" /> Toujours Dispo
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                            t.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${t.active ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                            {t.active ? 'Actif' : 'Indisposé'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => openEditModal(t.id)} className="p-1 px-2 text-xs rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition flex items-center gap-1.5 font-semibold">
                              <Edit className="h-3.5 w-3.5" /> Éditer
                            </button>
                            <button onClick={() => handleDelete(t.id, `Pr. ${t.lastName}`)} className="p-1 px-2 text-xs rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition flex items-center gap-1.5 font-semibold">
                              <Trash2 className="h-3.5 w-3.5" /> Suppr
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {activeTab === 'rooms' && (
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 font-semibold font-display text-slate-705 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-6 py-4">Nom de la Salle</th>
                    <th className="px-6 py-4">Emplacement (Bâtiment)</th>
                    <th className="px-6 py-4">Capacité Maximum (HC8)</th>
                    <th className="px-6 py-4">Type de Local</th>
                    <th className="px-6 py-4">Disponibilité</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredItems.map((item) => {
                    const r = item as Room;
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4 font-semibold text-slate-800">{r.name}</td>
                        <td className="px-6 py-4 text-xs text-slate-600">{r.building} — {r.floor}</td>
                        <td className="px-6 py-4">
                          <span className="font-mono text-xs font-semibold bg-slate-100 px-2.5 py-0.5 rounded text-slate-700">
                            {r.capacity} élèves
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                            r.type === 'Special Needs' ? 'bg-purple-100 text-purple-700' :
                            r.type === 'Amphi' ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {r.type === 'Special Needs' ? 'Adaptée (Besoins sp.)' : r.type}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                            r.available ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-500'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${r.available ? 'bg-emerald-500' : 'bg-rose-400'}`}></span>
                            {r.available ? 'Disponible' : 'Indisponible'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => openEditModal(r.id)} className="p-1 px-2 text-xs rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition flex items-center gap-1.5 font-semibold">
                              <Edit className="h-3.5 w-3.5" /> Éditer
                            </button>
                            <button onClick={() => handleDelete(r.id, r.name)} className="p-1 px-2 text-xs rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition flex items-center gap-1.5 font-semibold">
                              <Trash2 className="h-3.5 w-3.5" /> Suppr
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {activeTab === 'exams' && (
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 font-semibold font-display text-slate-705 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-6 py-4">Matière examinate</th>
                    <th className="px-6 py-4">Section / Filière</th>
                    <th className="px-6 py-4">Niveau de contrôle</th>
                    <th className="px-6 py-4">Date planifiée</th>
                    <th className="px-6 py-4">Période & Durée</th>
                    <th className="px-6 py-4 font-mono text-center">Coef</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredItems.map((item) => {
                    const e = item as Exam;
                    return (
                      <tr key={e.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">{e.subject}</td>
                        <td className="px-6 py-4 text-xs text-slate-600 font-medium">{e.stream}</td>
                        <td className="px-6 py-4 text-xs font-bold uppercase">
                          <span className={`px-2 py-0.5 rounded ${
                            e.level === 'Baccalaureate' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {e.level === 'Baccalaureate' ? 'BACCALAURÉAT' : 'RÉGIONAL'}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-slate-600 font-bold">{e.date}</td>
                        <td className="px-6 py-4 text-xs">
                          <span className="block font-semibold text-slate-700">{e.session}</span>
                          <span className="text-slate-400 font-mono">Durée: {e.duration} min ({(e.duration/60).toFixed(1)}h)</span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700 text-center">{e.coefficient}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => openEditModal(e.id)} className="p-1 px-2 text-xs rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition flex items-center gap-1.5 font-semibold">
                              <Edit className="h-3.5 w-3.5" /> Éditer
                            </button>
                            <button onClick={() => handleDelete(e.id, e.subject)} className="p-1 px-2 text-xs rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition flex items-center gap-1.5 font-semibold">
                              <Trash2 className="h-3.5 w-3.5" /> Suppr
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {activeTab === 'candidates' && (
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 font-semibold font-display text-slate-705 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-6 py-4">Nom Complet</th>
                    <th className="px-6 py-4">Code MASSAR (Officiel)</th>
                    <th className="px-6 py-4">Filière / Stream</th>
                    <th className="px-6 py-4">Niveau</th>
                    <th className="px-6 py-4">Type Candidat</th>
                    <th className="px-6 py-4">Aménagements</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredItems.map((item) => {
                    const c = item as Candidate;
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4 font-semibold text-slate-800">{c.firstName} {c.lastName}</td>
                        <td className="px-6 py-4 font-mono text-xs text-rose-700 font-bold tracking-wide">{c.massarCode}</td>
                        <td className="px-6 py-4 text-xs text-slate-600 font-medium">{c.stream}</td>
                        <td className="px-6 py-4 text-xs text-slate-500 font-semibold">{c.level}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded ${
                            c.candidateType === 'Regular' ? 'bg-slate-100 text-slate-700' : 'bg-teal-50 text-teal-700 ring-1 ring-teal-650'
                          }`}>
                            {c.candidateType}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {c.specialNeeds ? (
                            <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-bold text-purple-700 animate-pulse">
                              BESOINS SPÉCIFIQUES
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => openEditModal(c.id)} className="p-1 px-2 text-xs rounded hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition flex items-center gap-1.5 font-semibold">
                              <Edit className="h-3.5 w-3.5" /> Éditer
                            </button>
                            <button onClick={() => handleDelete(c.id, `${c.firstName} ${c.lastName}`)} className="p-1 px-2 text-xs rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition flex items-center gap-1.5 font-semibold">
                              <Trash2 className="h-3.5 w-3.5" /> Suppr
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Slide-Over or Centered Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-xl max-h-[85vh] overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-slate-150">
              <h3 className="text-base font-extrabold text-slate-900 font-display">
                {editingId ? 'Modifier l\'enregistrement existant' : 'Créer un nouvel enregistrement'}
              </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
              
              {/* TEACHERS FORM */}
              {activeTab === 'teachers' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Prénom *</label>
                    <input type="text" value={tFirstName} onChange={e => setTFirstName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Nom *</label>
                    <input type="text" value={tLastName} onChange={e => setTLastName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Genre</label>
                    <select value={tGender} onChange={e => setTGender(e.target.value as 'M' | 'F')} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                      <option value="M">Homme</option>
                      <option value="F">Femme</option>
                    </select>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Matière *</label>
                    <input type="text" value={tSubject} onChange={e => setTSubject(e.target.value)} placeholder="e.g. Mathématiques" className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Grade</label>
                    <select value={tGrade} onChange={e => setTGrade(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                      <option value="Secondary">Moyen / Secondaire</option>
                      <option value="Agrégé">Agrégé</option>
                      <option value="Middle">Collège</option>
                    </select>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Établissement Attachement</label>
                    <select value={tInst} onChange={e => setTInst(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                      {institutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Téléphone</label>
                    <input type="text" value={tPhone} onChange={e => setTPhone(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" />
                  </div>

                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">E-mail</label>
                    <input type="email" value={tEmail} onChange={e => setTEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Quota sessions max par jour</label>
                    <input type="number" min="1" max="4" value={tMaxSessions} onChange={e => setTMaxSessions(parseInt(e.target.value) || 2)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" />
                  </div>

                  <div className="col-span-2 space-y-2 border-t border-slate-100 pt-3">
                    <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Dates d'Indisponibilité d'Impératif</span>
                    <div className="flex gap-3">
                      {['2026-06-15', '2026-06-16', '2026-06-17'].map(d => (
                        <label key={d} className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 p-2 rounded border border-slate-200 flex-1">
                          <input type="checkbox" checked={tUnavailDates.includes(d)} onChange={() => handleUnavailableToggle(d)} className="accent-emerald-600" />
                          <span>{d.substring(5)} Juin</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2 space-y-2 border-t border-slate-100 pt-3">
                    <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Période Préférée de Surveillance</span>
                    <div className="flex gap-3">
                      {['Morning', 'Afternoon'].map(p => (
                        <label key={p} className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 p-2 rounded border border-slate-200 flex-1">
                          <input type="checkbox" checked={tPrefPeriods.includes(p as any)} onChange={() => handlePrefToggle(p as any)} className="accent-emerald-600" />
                          <span>{p === 'Morning' ? 'Matin' : 'Après-midi'}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-2 space-y-2 border-t border-slate-100 pt-3 flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-bold text-slate-800">Compte Enseignant Actif</span>
                      <p className="text-[11px] text-slate-400">Si décoché, l'enseignant ne sera jamais affecté (congé maternité, détachement)</p>
                    </div>
                    <input type="checkbox" checked={tActive} onChange={e => setTActive(e.target.checked)} className="h-5 w-5 accent-emerald-600 cursor-pointer" />
                  </div>
                </div>
              )}

              {/* ROOMS FORM */}
              {activeTab === 'rooms' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Nom de la Salle *</label>
                      <input type="text" value={rName} onChange={e => setRName(e.target.value)} placeholder="e.g. Salle B102" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Bâtiment *</label>
                      <input type="text" value={rBuilding} onChange={e => setRBuilding(e.target.value)} placeholder="e.g. Bloc A" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Étage</label>
                      <input type="text" value={rFloor} onChange={e => setRFloor(e.target.value)} placeholder="e.g. 1er Étage" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" />
                    </div>
                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Capacité (HC8) *</label>
                      <input type="number" min="5" max="100" value={rCapacity} onChange={e => setRCapacity(parseInt(e.target.value) || 20)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Catégorie du Local d'Examen</label>
                      <select value={rType} onChange={e => setRType(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="Standard">Standard (Salle classique)</option>
                        <option value="Amphi">Amphithéâtre (Amphi)</option>
                        <option value="Special Needs">Spécifique (Salle candidats besoins physiques)</option>
                      </select>
                    </div>

                    <div className="col-span-2 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <span className="block text-xs font-bold text-slate-800">Salle Fonctionnelle</span>
                        <p className="text-[11px] text-slate-400">Si indisponible, l'algorithme sautera cette salle pour héberger les candidats</p>
                      </div>
                      <input type="checkbox" checked={rAvailable} onChange={e => setRAvailable(e.target.checked)} className="h-5 w-5 accent-emerald-600 cursor-pointer" />
                    </div>
                  </div>
                </div>
              )}

              {/* EXAMS FORM */}
              {activeTab === 'exams' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Intitulé Officiel du Certificat *</label>
                      <input type="text" value={eTitle} onChange={e => setETitle(e.target.value)} placeholder="Examen National du Baccalauréat" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Niveau d'Épreuve</label>
                      <select value={eLevel} onChange={e => setELevel(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="Baccalaureate">Contrôle National (BACCALAURÉAT)</option>
                        <option value="Regional">Contrôle Régional Unifié</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Section / Série d'Élèves *</label>
                      <input type="text" value={eStream} onChange={e => setEStream(e.target.value)} placeholder="e.g. Sciences Mathématiques" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Matière examinated *</label>
                      <input type="text" value={eSubject} onChange={e => setESubject(e.target.value)} placeholder="e.g. Mathématiques" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Date Prévue</label>
                      <select value={eDate} onChange={e => setEDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="2026-06-15">15 Juin 2026 (Jour 1 )</option>
                        <option value="2026-06-16">16 Juin 2026 (Jour 2 )</option>
                        <option value="2026-06-17">17 Juin 2026 (Jour 3 )</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Horaire Session</label>
                      <select value={eSession} onChange={e => setESession(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="Morning">Matinée (08:00 - 12:00)</option>
                        <option value="Afternoon">Après-midi (14:00 - 18:00)</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Durée (minutes) *</label>
                      <input type="number" min="30" max="360" value={eDuration} onChange={e => setEDuration(parseInt(e.target.value) || 120)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Coefficient Épreuve</label>
                      <input type="number" min="1" max="20" value={eCoef} onChange={e => setECoef(parseInt(e.target.value) || 4)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>
                  </div>
                </div>
              )}

              {/* CANDIDATES FORM */}
              {activeTab === 'candidates' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Code National MASSAR (Officiel) *</label>
                      <input type="text" value={cMassar} onChange={e => setCMassar(e.target.value)} placeholder="e.g. K130102435" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none font-mono" required />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Prénom *</label>
                      <input type="text" value={cFirst} onChange={e => setCFirst(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Nom de Famille *</label>
                      <input type="text" value={cLast} onChange={e => setCLast(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Genre</label>
                      <select value={cGender} onChange={e => setCGender(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="M">Masculin</option>
                        <option value="F">Féminin</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Catégorie Candidat</label>
                      <select value={cType} onChange={e => setCType(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="Regular">Régulier (Scolarisé)</option>
                        <option value="Free (Ahrar)">Candidat Libre (Ahrar)</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Niveau d'Épreuves d'Appartenance</label>
                      <select value={cLevel} onChange={e => setCLevel(e.target.value as any)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        <option value="Baccalaureate">Classe Terminale (Baccalauréat)</option>
                        <option value="Regional">Première Année Bac (Régional)</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Filière d'Étude *</label>
                      <input type="text" value={cStream} onChange={e => setCStream(e.target.value)} placeholder="e.g. Sciences Mathématiques" className="mt-1 w-full rounded-lg border border-slate-50 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none" required />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Établissement de Scolarisation Origine</label>
                      <select value={cInst} onChange={e => setCInst(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none">
                        {institutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                      </select>
                    </div>

                    <div className="col-span-2 flex items-center justify-between border-t border-slate-100 pt-3">
                      <div>
                        <span className="block text-xs font-bold text-slate-800">Candidat à Besoins Spécifiques</span>
                        <p className="text-[11px] text-slate-400">Si coché, l'élève sera orienté vers une salle adaptée (type 'Special Needs' HC10)</p>
                      </div>
                      <input type="checkbox" checked={cSpecial} onChange={e => setCSpecial(e.target.checked)} className="h-5 w-5 accent-emerald-600 cursor-pointer" />
                    </div>
                  </div>
                </div>
              )}

              {/* ACTION FOOTER */}
              <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-md hover:bg-emerald-500 transition"
                >
                  {editingId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};
