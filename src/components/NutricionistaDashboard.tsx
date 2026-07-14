/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Apple, Utensils, Flame, Scale, Sparkles, Plus, Trash2, Calculator
} from 'lucide-react';
import { User } from '../types';
import AdaptiveLayout, { TabConfig } from './AdaptiveLayout';

interface NutricionistaDashboardProps {
  students: User[];
  onUpdateStudentMetrics: (metrics: { weight: number; height: number; bodyFat: number; muscleMass: number; bodyWater: number }) => void;
}

export default function NutricionistaDashboard({ students, onUpdateStudentMetrics }: NutricionistaDashboardProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'user-aluno-1');
  const [activeTab, setActiveTab] = useState<string>('meal');

  // Meal templates
  const [meals, setMeals] = useState([
    { id: '1', time: '07:30', name: 'Café da Manhã Anabólico', items: '4 Ovos Inteiros, 80g de Aveia, 1 Banana, Canela, 1 Dose de Whey', macros: '45g P | 65g C | 18g G' },
    { id: '2', time: '12:00', name: 'Almoço de Performance', items: '150g de Peito de Frango Grelhado, 200g de Arroz Branco, Brócolis e Salada Verde', macros: '48g P | 55g C | 6g G' },
    { id: '3', time: '16:00', name: 'Pré-Treino de Elite', items: '200g de Batata Doce Cozida, 120g de Patinho Moído', macros: '32g P | 48g C | 8g G' },
    { id: '4', time: '20:00', name: 'Jantar Construtor', items: '180g de Filé de Tilápia, 150g de Mandioca Cozida, Aspargos', macros: '42g P | 42g C | 5g G' }
  ]);

  const [newMealTime, setNewMealTime] = useState('');
  const [newMealName, setNewMealName] = useState('');
  const [newMealItems, setNewMealItems] = useState('');
  const [newMealMacros, setNewMealMacros] = useState('');

  // Bioimpedance input
  const [weight, setWeight] = useState(82.5);
  const [height, setHeight] = useState(1.81);
  const [bodyFat, setBodyFat] = useState(14.8);
  const [muscleMass, setMuscleMass] = useState(42.1);
  const [bodyWater, setBodyWater] = useState(61.3);

  // Calorie target calculator
  const [tmb, setTmb] = useState(1850);
  const [targetCalories, setTargetCalories] = useState(2800);
  const [goal, setGoal] = useState<'cutting' | 'bulking' | 'maintenance'>('bulking');

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0] || { name: 'Wesley Alves', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150', target: 'Hipertrofia' };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMealName || !newMealItems) return;
    const newM = {
      id: Date.now().toString(),
      time: newMealTime || '12:00',
      name: newMealName,
      items: newMealItems,
      macros: newMealMacros || '0g P | 0g C | 0g G'
    };
    setMeals([...meals, newM]);
    setNewMealName('');
    setNewMealTime('');
    setNewMealItems('');
    setNewMealMacros('');
  };

  const handleDeleteMeal = (id: string) => {
    setMeals(meals.filter(m => m.id !== id));
  };

  const handleCalculateCalories = () => {
    // Harris-Benedict formula simulation
    const baseTmb = Math.round(66 + (13.7 * weight) + (5 * height * 100) - (6.8 * 25));
    setTmb(baseTmb);
    if (goal === 'bulking') {
      setTargetCalories(Math.round(baseTmb * 1.5 + 400));
    } else if (goal === 'cutting') {
      setTargetCalories(Math.round(baseTmb * 1.3 - 350));
    } else {
      setTargetCalories(Math.round(baseTmb * 1.4));
    }
  };

  const handleSaveMetrics = () => {
    onUpdateStudentMetrics({
      weight,
      height,
      bodyFat,
      muscleMass,
      bodyWater
    });
    alert(`Métricas de bioimpedância para ${selectedStudent?.name} atualizadas e sincronizadas em tempo real!`);
  };

  // Build high fidelity responsive elements for each tab
  const tabs: TabConfig[] = [
    {
      id: 'meal',
      label: 'Plano Alimentar',
      icon: Utensils,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Student Selector & Form */}
          <div className="lg:col-span-5 space-y-4">
            {/* Multi-Tenant Student Selector */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-4.5 space-y-3">
              <span className="text-[10px] text-gray-500 font-mono block">SELECIONE O ALUNO DE SEU PORTFÓLIO</span>
              <select
                value={selectedStudentId}
                onChange={(e) => {
                  setSelectedStudentId(e.target.value);
                  const currentStud = students.find(s => s.id === e.target.value);
                  if (currentStud) {
                    setWeight(currentStud.weight || 75);
                    setHeight(currentStud.height || 1.75);
                    setBodyFat(currentStud.bodyFat || 15);
                    setMuscleMass(currentStud.muscleMass || 40);
                    setBodyWater(currentStud.bodyWater || 60);
                  }
                }}
                className="w-full bg-[#18181b] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id} className="bg-[#121212]">{s.name} ({s.target || 'Hipertrofia'})</option>
                ))}
              </select>
              
              {selectedStudent && (
                <div className="flex items-center gap-3 pt-3 border-t border-white/[0.04]">
                  <img 
                    src={selectedStudent.avatar} 
                    alt={selectedStudent.name} 
                    className="w-9 h-9 rounded-full border border-pink-500 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="text-xs font-bold block text-gray-200">{selectedStudent.name}</span>
                    <span className="text-[10px] text-pink-400 font-mono block mt-0.5">Objetivo: {selectedStudent.target || 'Hipertrofia'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Meal Adder Form */}
            <form onSubmit={handleAddMeal} className="bg-[#121212] border border-white/5 rounded-2xl p-4.5 space-y-4.5">
              <span className="text-[10px] font-bold text-pink-400 block uppercase tracking-wider font-mono">Adicionar Nova Refeição</span>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-gray-400 block mb-1">Horário</label>
                  <input
                    type="text"
                    placeholder="Ex: 07:30"
                    value={newMealTime}
                    onChange={(e) => setNewMealTime(e.target.value)}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Nome</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Desjejum"
                    value={newMealName}
                    onChange={(e) => setNewMealName(e.target.value)}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="text-gray-400 block mb-1">Alimentos e Gramatura</label>
                <textarea
                  required
                  placeholder="Ex: 4 Ovos inteiros, 80g de Aveia, Canela"
                  value={newMealItems}
                  onChange={(e) => setNewMealItems(e.target.value)}
                  className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500 h-20 resize-none"
                />
              </div>

              <div className="text-xs">
                <label className="text-gray-400 block mb-1">Macros Estimados (Proteína / Carbo / Gordura)</label>
                <input
                  type="text"
                  placeholder="Ex: 35g P | 40g C | 12g G"
                  value={newMealMacros}
                  onChange={(e) => setNewMealMacros(e.target.value)}
                  className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar à Dieta Ativa</span>
              </button>
            </form>
          </div>

          {/* Right Column: Meals Timeline */}
          <div className="lg:col-span-7 bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Utensils className="w-4 h-4 text-pink-400" />
              <span>Plano Nutricional Prescrito ({meals.length})</span>
            </h3>
            
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {meals.map((meal) => (
                <div key={meal.id} className="bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl p-4 hover:border-pink-500/20 transition-all">
                  <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/[0.03]">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold bg-pink-500/10 border border-pink-500/20 text-pink-400 px-2 py-0.5 rounded">
                        {meal.time}
                      </span>
                      <h4 className="text-xs font-bold text-white font-sans">{meal.name}</h4>
                    </div>
                    <button
                      onClick={() => handleDeleteMeal(meal.id)}
                      className="text-gray-500 hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans mb-3">{meal.items}</p>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-pink-400 font-semibold bg-pink-500/[0.03] border border-pink-500/10 px-2.5 py-1 rounded-lg w-fit">
                    <Flame className="w-3.5 h-3.5" />
                    <span>{meal.macros}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'calculator',
      label: 'Gasto Calórico',
      icon: Calculator,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Configurator Form */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
              <Calculator className="w-4 h-4" />
              <span>Calculadora Metabólica Premium</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Calcule com precisão as calorias metabólicas necessárias usando a fórmula clássica de Harris-Benedict ajustada.
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-gray-400 block mb-1.5 font-mono font-bold uppercase tracking-wide text-[10px]">Objetivo Nutricional</label>
                <div className="grid grid-cols-3 gap-1.5 bg-[#18181b] p-1 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setGoal('cutting')}
                    className={`py-2 rounded-lg font-medium text-xs transition-all cursor-pointer ${
                      goal === 'cutting' ? 'bg-pink-500/20 text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Cutting
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoal('maintenance')}
                    className={`py-2 rounded-lg font-medium text-xs transition-all cursor-pointer ${
                      goal === 'maintenance' ? 'bg-pink-500/20 text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Manter
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoal('bulking')}
                    className={`py-2 rounded-lg font-medium text-xs transition-all cursor-pointer ${
                      goal === 'bulking' ? 'bg-pink-500/20 text-pink-400 font-bold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Bulking
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Peso Corporal</span>
                  <span className="text-sm font-bold font-mono text-gray-200 block mt-1">{weight} kg</span>
                </div>
                <div className="p-3 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-gray-400 block">Altura de Cadastro</span>
                  <span className="text-sm font-bold font-mono text-gray-200 block mt-1">{height} m</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCalculateCalories}
                className="w-full py-3 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 font-bold border border-pink-500/20 rounded-xl transition-all cursor-pointer text-xs"
              >
                Calcular Metas Ativas
              </button>
            </div>
          </div>

          {/* Right Column: Calculations & Advice */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Metas Energéticas Calculadas</span>
              
              <div className="space-y-3.5 pt-1">
                <div className="flex justify-between items-center text-xs p-3.5 bg-white/[0.01] border border-white/5 rounded-xl">
                  <span className="text-gray-400">Gasto Basal (TMB):</span>
                  <span className="font-mono font-bold text-white text-sm">{tmb} kcal/dia</span>
                </div>
                <div className="flex justify-between items-center text-xs p-3.5 bg-pink-500/5 border border-pink-500/10 rounded-xl">
                  <span className="text-pink-400 font-semibold">Meta de Treino Recomendada:</span>
                  <span className="font-mono font-bold text-pink-400 text-base">{targetCalories} kcal/dia</span>
                </div>
              </div>
            </div>

            <div className="bg-[#171717] border border-white/5 rounded-xl p-4 space-y-2.5 text-xs leading-relaxed text-gray-400">
              <span className="font-bold text-white flex items-center gap-1.5 font-sans">
                <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                Orientações de Macronutrientes
              </span>
              <p>
                Para {goal === 'bulking' ? 'construção muscular limpa' : 'secagem máxima'}, mantenha a ingestão de proteína em **2.0g a 2.2g por kg de peso**, gorduras em torno de **0.8g a 1.0g por kg**, e ajuste o saldo restante em carboidratos complexos pré/pós-treino para manter a performance esportiva.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'metrics',
      label: 'Bioimpedância',
      icon: Scale,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Form parameters */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
              <Scale className="w-4 h-4" />
              <span>Atualizar Exame de Bioimpedância</span>
            </div>
            
            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 block mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Altura (m)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-gray-400 block mb-1">Gordura %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={bodyFat}
                    onChange={(e) => setBodyFat(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Massa Magra %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={muscleMass}
                    onChange={(e) => setMuscleMass(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="text-gray-400 block mb-1">Água %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={bodyWater}
                    onChange={(e) => setBodyWater(Number(e.target.value))}
                    className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveMetrics}
                className="w-full py-3 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Salvar e Sincronizar Ficha
              </button>
            </div>
          </div>

          {/* Right Column: Outcomes & IMC calculated */}
          <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Índice de Massa Corporal Clínico</span>
              
              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Classificação de IMC</span>
                  <span className="font-sans font-bold text-gray-200 block text-xs mt-0.5">Eutrofia (Peso Saudável)</span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-400 block">IMC Calculado:</span>
                  <span className="font-bold text-pink-400 font-mono text-xl block mt-0.5">
                    {Number((weight / (height * height)).toFixed(1))}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#171717] border border-white/5 rounded-xl p-3 flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <p className="text-[10px] text-gray-400 font-sans">
                As métricas de composição corporal do aluno são persistidas e exibidas instantaneamente no painel mobile do smartphone dele.
              </p>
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
      title="Gestão Nutricional"
      subtitle="Prescreva cardápios dinâmicos, realize exames e calcule calorias de forma prática."
      themeColor="pink"
      brandText="FITFLOW NUTRITION"
      brandIcon={Apple}
      userProfile={{
        name: "Dra. Paula Nutri",
        role: "Nutricionista Esportiva VIP",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150"
      }}
    />
  );
}
