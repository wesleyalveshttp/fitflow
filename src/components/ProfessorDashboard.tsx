/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Workout, WorkoutExercise } from '../types';
import { EXERCISE_LIBRARY } from '../data/exercises';
import { 
  Users, Plus, Dumbbell, Sparkles, Copy, Trash2, BookOpen, UserPlus, CheckCircle, GraduationCap 
} from 'lucide-react';
import AdaptiveLayout, { TabConfig } from './AdaptiveLayout';

interface ProfessorDashboardProps {
  students: User[];
  workouts: Workout[];
  onCreateWorkout: (workout: Omit<Workout, 'id' | 'createdAt'>) => void;
  onDuplicateWorkout: (id: string) => void;
  onDeleteWorkout: (id: string) => void;
  onAddStudent: (name: string, email: string, target: string) => void;
}

export default function ProfessorDashboard({
  students,
  workouts,
  onCreateWorkout,
  onDuplicateWorkout,
  onDeleteWorkout,
  onAddStudent
}: ProfessorDashboardProps) {
  const [selectedStudent, setSelectedStudent] = useState<User>(students[0] || {
    id: "user-aluno-1",
    name: "Wesley Alves",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
  });
  const [activeTab, setActiveTab] = useState<string>('alunos');

  // Workout Builder State
  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [newWorkoutDesc, setNewWorkoutDesc] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<WorkoutExercise[]>([]);
  
  // Single exercise configuration state
  const [currentExId, setCurrentExId] = useState(EXERCISE_LIBRARY[0]?.id || '');
  const [currentSets, setCurrentSets] = useState(4);
  const [currentReps, setCurrentReps] = useState('10');
  const [currentLoad, setCurrentLoad] = useState(20);
  const [currentNotes, setCurrentNotes] = useState('');

  // Exercise library search
  const [searchEx, setSearchEx] = useState('');
  const [filterTarget, setFilterTarget] = useState('Todos');

  // Add student form
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [studName, setStudName] = useState('');
  const [studEmail, setStudEmail] = useState('');
  const [studTarget, setStudTarget] = useState('Hipertrofia');

  const handleAddExerciseToBuilder = () => {
    const matchedEx = EXERCISE_LIBRARY.find(e => e.id === currentExId);
    if (!matchedEx) return;

    const newExInWorkout: WorkoutExercise = {
      id: `we-temp-${Date.now()}`,
      exerciseId: matchedEx.id,
      exerciseName: matchedEx.name,
      sets: currentSets,
      reps: currentReps,
      load: currentLoad,
      notes: currentNotes
    };

    setSelectedExercises([...selectedExercises, newExInWorkout]);
    setCurrentNotes(''); // Reset notes
  };

  const handleRemoveExerciseFromBuilder = (id: string) => {
    setSelectedExercises(selectedExercises.filter(e => e.id !== id));
  };

  const handleSaveWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkoutName || selectedExercises.length === 0) return;

    onCreateWorkout({
      gymId: selectedStudent.gymId || 'gym-1',
      studentId: selectedStudent.id,
      trainerId: 'user-professor-1',
      trainerName: "Prof. Felipe Silva",
      name: newWorkoutName,
      description: newWorkoutDesc,
      exercises: selectedExercises
    });

    // Reset Builder
    setNewWorkoutName('');
    setNewWorkoutDesc('');
    setSelectedExercises([]);
    alert("Treino salvo e atribuído com sucesso ao aluno! O app dele já está sincronizado.");
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studName || !studEmail) return;
    onAddStudent(studName, studEmail, studTarget);
    setStudName('');
    setStudEmail('');
    setShowAddStudentModal(false);
    alert("Aluno cadastrado com sucesso!");
  };

  // Filter exercises
  const filteredExercises = EXERCISE_LIBRARY.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchEx.toLowerCase()) || 
                          ex.targetGroup.toLowerCase().includes(searchEx.toLowerCase());
    const matchesFilter = filterTarget === 'Todos' || ex.targetGroup === filterTarget;
    return matchesSearch && matchesFilter;
  });

  const targets = ['Todos', 'Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Cardio'];

  // Configure premium tabs element matching AdaptiveLayout API
  const tabs: TabConfig[] = [
    {
      id: 'alunos',
      label: 'Alunos',
      icon: Users,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* List panel */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Alunos Sincronizados</span>
              </h3>
              <button 
                id="prof-add-student-trigger"
                onClick={() => setShowAddStudentModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Matricular Aluno</span>
              </button>
            </div>
            
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {students.map((stud) => {
                const isActive = stud.id === selectedStudent.id;
                return (
                  <button
                    key={stud.id}
                    id={`select-student-${stud.id}`}
                    onClick={() => {
                      setSelectedStudent(stud);
                      setSelectedExercises([]);
                    }}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center gap-4 cursor-pointer ${
                      isActive 
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-white' 
                        : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    <img 
                      src={stud.avatar} 
                      alt={stud.name} 
                      className="w-11 h-11 rounded-full border border-white/10 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-gray-200">{stud.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Objetivo: {stud.target}</p>
                      <span className="text-[10px] font-mono font-bold text-emerald-400 block mt-1">Lvl {stud.level || 1} • Streak {stud.streak || 0}d</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Details panel */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-3 border-b border-white/5 pb-3">
              <img 
                src={selectedStudent.avatar} 
                alt={selectedStudent.name} 
                className="w-8 h-8 rounded-full object-cover border border-emerald-500"
              />
              <h4 className="text-sm font-bold text-gray-200">Ficha Técnica: {selectedStudent.name}</h4>
            </div>

            <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Composição de Bio-Impedância</span>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] text-gray-400">Peso Corporal</span>
                <span className="font-mono font-bold text-gray-200 text-lg mt-1">{selectedStudent.weight || 75} kg</span>
              </div>
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] text-gray-400">Altura</span>
                <span className="font-mono font-bold text-gray-200 text-lg mt-1">{selectedStudent.height || 1.75} m</span>
              </div>
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] text-gray-400">IMC</span>
                <span className="font-mono font-bold text-emerald-400 text-lg mt-1">{selectedStudent.imc || 24.5}</span>
              </div>
              <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl flex flex-col justify-between">
                <span className="text-[10px] text-gray-400">Gordura Corporal</span>
                <span className="font-mono font-bold text-emerald-400 text-lg mt-1">{selectedStudent.bodyFat || 14} %</span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('montar')}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Montar Treino para {selectedStudent.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'montar',
      label: 'Montar Treino',
      icon: Plus,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Builder Form */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-emerald-400">
              <Plus className="w-4 h-4" />
              <span>Criar Rotina Digital</span>
            </h3>
            <p className="text-xs text-gray-400">Defina a rotina de exercícios que será enviada para o smartphone de {selectedStudent.name}.</p>
            
            <form onSubmit={handleSaveWorkout} className="space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1.5 uppercase font-mono">Título do Treino</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Treino C - Pernas"
                  value={newWorkoutName}
                  onChange={(e) => setNewWorkoutName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1.5 uppercase font-mono">Observações / Foco</label>
                <textarea
                  placeholder="Ex: Ênfase em quadríceps. Descanso ativo."
                  value={newWorkoutDesc}
                  onChange={(e) => setNewWorkoutDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none resize-none"
                />
              </div>

              {/* Exercise Adder */}
              <div className="border border-white/5 p-4 rounded-xl bg-white/[0.01] space-y-3">
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase block">Inserir Exercício</span>
                
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Catálogo</label>
                  <select
                    value={currentExId}
                    onChange={(e) => setCurrentExId(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {EXERCISE_LIBRARY.map(ex => (
                      <option key={ex.id} value={ex.id}>{ex.name} ({ex.targetGroup})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px]">
                  <div>
                    <label className="text-gray-400 block mb-1 text-center font-mono">SÉRIES</label>
                    <input
                      type="number"
                      value={currentSets}
                      onChange={(e) => setCurrentSets(parseInt(e.target.value) || 4)}
                      className="w-full bg-[#121212] border border-white/10 rounded-xl py-1.5 text-center font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1 text-center font-mono font-bold uppercase">Reps</label>
                    <input
                      type="text"
                      value={currentReps}
                      onChange={(e) => setCurrentReps(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-xl py-1.5 text-center font-mono text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1 text-center font-mono font-bold uppercase">Carga kg</label>
                    <input
                      type="number"
                      value={currentLoad}
                      onChange={(e) => setCurrentLoad(parseInt(e.target.value) || 0)}
                      className="w-full bg-[#121212] border border-white/10 rounded-xl py-1.5 text-center font-mono text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Orientação técnica</label>
                  <input
                    type="text"
                    placeholder="Ex: Executar excêntrica lenta"
                    value={currentNotes}
                    onChange={(e) => setCurrentNotes(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <button
                  type="button"
                  id="btn-add-exercise-to-builder"
                  onClick={handleAddExerciseToBuilder}
                  className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  + Adicionar na Ficha
                </button>
              </div>

              <button
                type="submit"
                disabled={selectedExercises.length === 0}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg disabled:opacity-40 cursor-pointer"
              >
                Sincronizar Treino S/Fios
              </button>
            </form>
          </div>

          {/* Training Draft list & Active student workout list */}
          <div className="space-y-6">
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold">Rascunho do Plano ({selectedExercises.length})</h3>
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {selectedExercises.length === 0 ? (
                  <div className="py-8 text-center text-gray-500 flex flex-col items-center gap-1.5 border border-dashed border-white/10 rounded-xl bg-white/[0.01]">
                    <Dumbbell className="w-6 h-6 text-gray-600 animate-bounce" />
                    <span className="text-[11px]">Sem exercícios no rascunho ainda.</span>
                  </div>
                ) : (
                  selectedExercises.map((ex, idx) => (
                    <div key={ex.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-gray-200">{idx + 1}. {ex.exerciseName}</span>
                        <div className="flex gap-3.5 text-[10px] text-gray-400 mt-1 font-mono">
                          <span>Séries: <strong className="text-emerald-400">{ex.sets}</strong></span>
                          <span>Reps: <strong className="text-emerald-400">{ex.reps}</strong></span>
                          <span>Carga: <strong className="text-emerald-400">{ex.load}kg</strong></span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveExerciseFromBuilder(ex.id)}
                        className="p-1.5 text-red-400 hover:bg-white/15 rounded-lg transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-gray-200">Treinos Atuais ({workouts.filter(w => w.studentId === selectedStudent.id).length})</h3>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {workouts.filter(w => w.studentId === selectedStudent.id).map(work => (
                  <div key={work.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold text-gray-300 block truncate">{work.name}</span>
                      <span className="text-[10px] text-gray-500 block">{work.exercises.length} exercícios</span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => onDuplicateWorkout(work.id)}
                        className="p-1.5 hover:bg-white/10 text-blue-400 rounded-lg transition-all flex items-center gap-1 text-[10px]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Duplicar</span>
                      </button>
                      <button
                        onClick={() => onDeleteWorkout(work.id)}
                        className="p-1.5 hover:bg-white/10 text-red-400 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'biblioteca',
      label: 'Biblioteca',
      icon: BookOpen,
      element: (
        <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex-1 w-full">
              <input
                type="text"
                placeholder="Buscar exercício no catálogo..."
                value={searchEx}
                onChange={(e) => setSearchEx(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Muscle targets filter */}
            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none select-none max-w-full">
              {targets.map(tg => (
                <button
                  key={tg}
                  onClick={() => setFilterTarget(tg)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all shrink-0 ${
                    filterTarget === tg 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {tg}
                </button>
              ))}
            </div>
          </div>

          {/* Exercises grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
            {filteredExercises.map(ex => (
              <div key={ex.id} className="p-4 bg-white/[0.01] border border-white/5 rounded-xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{ex.targetGroup}</span>
                    <span className="text-[9px] text-gray-500 font-mono">Nível: {ex.level}</span>
                  </div>
                  <h4 className="text-xs font-bold font-sans mt-2 text-gray-200">{ex.name}</h4>
                  <p className="text-[10px] text-gray-400 mt-1">Equipamento: <strong>{ex.equipment}</strong></p>
                  
                  <div className="mt-3 space-y-2 text-[11px]">
                    <div className="p-2.5 bg-emerald-950/10 border border-emerald-500/15 rounded-xl text-emerald-400">
                      <strong className="block text-[9px] font-mono font-bold">EXECUÇÃO CORRETA:</strong>
                      <p className="mt-1 leading-relaxed">{ex.executionCorrect}</p>
                    </div>
                    <div className="p-2.5 bg-red-950/10 border border-red-500/15 rounded-xl text-red-400">
                      <strong className="block text-[9px] font-mono font-bold">ERRO COMUM:</strong>
                      <p className="mt-1 leading-relaxed">{ex.executionIncorrect}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }
  ];

  return (
    <>
      <AdaptiveLayout
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        title="Painel do Treinador"
        subtitle="Periodização, gestão de alunos e catálogo biomecânico em tempo real."
        themeColor="emerald"
        brandText="FITFLOW PRO"
        brandIcon={GraduationCap}
        userProfile={{
          name: "Prof. Felipe Silva",
          role: "Professor de Educação Física",
          avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150"
        }}
      />

      {/* Floating Add Student Modal */}
      {showAddStudentModal && (
        <div id="add-student-modal" className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-white/10 rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-sm font-bold font-sans text-white">Matricular Novo Aluno</h3>
            <p className="text-gray-400 text-[10px] mt-1 leading-relaxed">Configure o perfil inicial do aluno no multi-tenant.</p>
            <form onSubmit={handleCreateStudent} className="mt-4 space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={studName}
                  onChange={(e) => setStudName(e.target.value)}
                  placeholder="Ex: João Roberto"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={studEmail}
                  onChange={(e) => setStudEmail(e.target.value)}
                  placeholder="Ex: joao@gmail.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Objetivo de Foco</label>
                <select
                  value={studTarget}
                  onChange={(e) => setStudTarget(e.target.value)}
                  className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="Hipertrofia" className="bg-[#121212]">Hipertrofia</option>
                  <option value="Emagrecimento" className="bg-[#121212]">Emagrecimento</option>
                  <option value="Condicionamento" className="bg-[#121212]">Condicionamento</option>
                  <option value="Saúde" className="bg-[#121212]">Saúde / Qualidade de Vida</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded-xl text-xs font-bold transition-colors"
                >
                  Matricular
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
