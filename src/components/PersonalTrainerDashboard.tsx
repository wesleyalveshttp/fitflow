/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Flame, Users, Calendar, MessageSquare, Smartphone, CheckCircle, Sparkles, Trophy
} from 'lucide-react';
import { User, Workout } from '../types';
import AdaptiveLayout, { TabConfig } from './AdaptiveLayout';

interface PersonalTrainerDashboardProps {
  students: User[];
  workouts: Workout[];
  onCreateWorkout: (newW: any) => void;
}

export default function PersonalTrainerDashboard({ students, workouts, onCreateWorkout }: PersonalTrainerDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>('agenda');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'user-aluno-1');
  const [agenda, setAgenda] = useState([
    { id: '1', time: '08:00', student: 'Wesley Alves', type: 'Treino A - Força Máxima', status: 'Confirmado' },
    { id: '2', time: '10:30', student: 'Ana Paula (VIP)', type: 'Avaliação Física', status: 'Pendente' },
    { id: '3', time: '14:00', student: 'Lucas Mendes', type: 'Treino B - Hipertrofia', status: 'Confirmado' },
    { id: '4', time: '18:00', student: 'Mariana Santos', type: 'Funcional Cross', status: 'Confirmado' }
  ]);

  const [chatTemplate, setChatTemplate] = useState('Fala guerreiro! Seu treino já está montado na plataforma com as cargas ajustadas para hoje. Rumo à consistência máxima! 🔥🦾');
  const [copied, setCopied] = useState(false);

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0] || { name: 'Wesley Alves' };

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(chatTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs: TabConfig[] = [
    {
      id: 'agenda',
      label: 'Agenda e Alunos',
      icon: Calendar,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Stats & Client Quick Selector */}
          <div className="lg:col-span-1 space-y-4">
            {/* Stats Board */}
            <div className="grid grid-cols-2 gap-3 text-xs font-sans">
              <div className="bg-[#121212] border border-white/5 rounded-xl p-3.5 flex flex-col justify-between">
                <span className="text-gray-400 block text-[10px] uppercase font-mono">CLIENTES ATIVOS</span>
                <span className="text-base font-bold block mt-1.5">{students.length} Alunos</span>
              </div>
              <div className="bg-[#121212] border border-white/5 rounded-xl p-3.5 flex flex-col justify-between">
                <span className="text-gray-400 block text-[10px] uppercase font-mono">AULAS HOJE</span>
                <span className="text-base font-bold block mt-1.5">4 Sessões</span>
              </div>
            </div>

            {/* Clients selector list */}
            <div className="bg-[#121212] border border-white/5 rounded-xl p-4 space-y-3">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Selecione o Aluno VIP</span>
              <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
                {students.map(stud => (
                  <button
                    key={stud.id}
                    onClick={() => {
                      setSelectedStudentId(stud.id);
                      setChatTemplate(`E aí ${stud.name.split(' ')[0]}! Tudo pronto para nosso treino VIP hoje? Preparei uma super periodização de força. Nos vemos no horário marcado! 🦾🔥`);
                    }}
                    className={`w-full p-2.5 rounded-lg border text-left transition-all flex items-center gap-2.5 text-xs font-medium cursor-pointer ${
                      selectedStudentId === stud.id 
                        ? 'bg-orange-500/10 border-orange-500/30 text-white' 
                        : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    <img 
                      src={stud.avatar} 
                      alt={stud.name} 
                      className="w-7 h-7 rounded-full object-cover border border-white/10"
                    />
                    <span className="truncate">{stud.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2 & 3: Daily Agenda Timeline */}
          <div className="lg:col-span-2 bg-[#121212] border border-white/5 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-orange-400" />
                <span>Cronograma Diário das Sessões VIP</span>
              </h3>
              <span className="px-2.5 py-1 rounded bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[10px] font-mono uppercase font-bold">Hoje</span>
            </div>

            <div className="space-y-3">
              {agenda.map((item) => (
                <div key={item.id} className="p-4 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl flex items-center justify-between transition-all">
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2.5 py-1.5 rounded-lg">
                      {item.time}
                    </span>
                    <div>
                      <span className="text-xs font-bold block text-gray-200">{item.student}</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">{item.type}</span>
                    </div>
                  </div>
                  
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold ${
                    item.status === 'Confirmado' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'comunicacao',
      label: 'Mensagens e Dicas',
      icon: MessageSquare,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Column 1: WhatsApp template generator */}
          <div className="bg-[#121212] border border-white/5 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-orange-400">
              <MessageSquare className="w-4 h-4" />
              <span>Acelerador de Comunicação do Coach</span>
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Escreva ou modifique um template de acompanhamento rápido abaixo e envie para o WhatsApp ou chat do seu aluno selecionado ({selectedStudent.name}).
            </p>
            
            <textarea
              value={chatTemplate}
              onChange={(e) => setChatTemplate(e.target.value)}
              className="w-full bg-[#161616] border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 h-24 leading-relaxed resize-none"
            />

            <button
              onClick={handleCopyTemplate}
              className={`w-full py-3 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                copied 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' 
                  : 'bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-500/10'
              }`}
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Copiado com Sucesso!</span>
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4" />
                  <span>Copiar para Área de Transferência</span>
                </>
              )}
            </button>
          </div>

          {/* Column 2: Periodization and AI Coach Suggestions */}
          <div className="bg-[#121212] border border-white/5 rounded-xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2 text-amber-400">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Sugestão de Periodização Inteligente</span>
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Seu grupo de alunos com objetivo de **Hipertrofia** está completando a 4ª semana no bloco de acúmulo de volume.
              </p>
              
              <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-xl">
                <span className="text-[10px] font-mono text-orange-400 font-bold uppercase block tracking-wider mb-1">RECOMENDAÇÃO DO SISTEMA</span>
                <p className="text-xs text-gray-300 leading-relaxed font-sans">
                  Recomenda-se disparar um treino de **Resistência Metabólica (Séries Gigantes de 15 a 20 repetições)** pelas próximas 2 semanas para restabelecer a sensibilidade dos receptores miofibrilares à tensão mecânica antes do próximo bloco de força.
                </p>
              </div>
            </div>

            <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex items-center gap-3">
              <Trophy className="w-5 h-5 text-yellow-500 shrink-0" />
              <span className="text-[10px] text-gray-400">
                Lembrete: Mantenha os streaks de consistência dos seus alunos em alta interagindo com eles pelo chat.
              </span>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <AdaptiveLayout
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title="Personal Trainer VIP"
      subtitle="Foco no aluno, agenda diária automatizada e templates de atração rápida."
      themeColor="orange"
      brandText="FITFLOW PERSONAL"
      brandIcon={Flame}
      userProfile={{
        name: "Prof. Felipe Silva",
        role: "Personal Trainer VIP",
        avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150"
      }}
    />
  );
}
