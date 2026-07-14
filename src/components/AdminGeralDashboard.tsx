import React, { useState, useEffect } from 'react';
import { 
  Building2, Users, DollarSign, Activity, Server, Database, Sparkles, 
  Lock, Unlock, Plus, Search, ShieldAlert, CheckCircle2, TrendingUp, Cpu,
  RefreshCw, Layers
} from 'lucide-react';
import { Gym, User } from '../types';

interface AdminGeralDashboardProps {
  gyms: Gym[];
  users: User[];
  onAddGym: (name: string, location: string, plan: 'Basic' | 'Pro' | 'Enterprise') => void;
  onToggleGymStatus: (id: string) => void;
}

export default function AdminGeralDashboard({ 
  gyms, 
  users, 
  onAddGym, 
  onToggleGymStatus 
}: AdminGeralDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGymName, setNewGymName] = useState('');
  const [newGymLocation, setNewGymLocation] = useState('');
  const [newGymPlan, setNewGymPlan] = useState<'Basic' | 'Pro' | 'Enterprise'>('Pro');
  const [serverLogs, setServerLogs] = useState<Array<{ id: string; time: string; msg: string; type: string }>>([]);

  // Generate friendly premium real-time operations log
  useEffect(() => {
    const actions = [
      { msg: 'Matrícula de aluno sincronizada com sucesso', type: 'system' },
      { msg: 'Renovação automática de plano processada', type: 'billing' },
      { msg: 'Novo cronograma de treinos publicado online', type: 'system' },
      { msg: 'Sincronização offline concluída de forma segura', type: 'security' },
      { msg: 'Ficha de acompanhamento atualizada pelo profissional', type: 'system' },
      { msg: 'Comunicação integrada ativa e funcionando', type: 'system' },
      { msg: 'Avaliação biométrica cadastrada com sucesso', type: 'system' },
      { msg: 'Unidade licenciada operando em alta velocidade', type: 'security' }
    ];

    // Seed initial logs
    const initialLogs = Array.from({ length: 6 }).map((_, idx) => {
      const now = new Date();
      now.setSeconds(now.getSeconds() - idx * 15);
      const act = actions[idx % actions.length];
      return {
        id: Math.random().toString(),
        time: now.toLocaleTimeString('pt-BR'),
        msg: act.msg,
        type: act.type
      };
    });
    setServerLogs(initialLogs);

    const interval = setInterval(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('pt-BR');
      const act = actions[Math.floor(Math.random() * actions.length)];
      setServerLogs(prev => [
        { id: Math.random().toString(), time: timeStr, msg: act.msg, type: act.type },
        ...prev.slice(0, 10)
      ]);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const totalARR = gyms.reduce((acc, g) => {
    const multiplier = g.plan === 'Enterprise' ? 2500 : g.plan === 'Pro' ? 1200 : 500;
    return acc + (multiplier * 12);
  }, 0);

  const filteredGyms = gyms.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    g.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGymName || !newGymLocation) return;
    onAddGym(newGymName, newGymLocation, newGymPlan);
    setNewGymName('');
    setNewGymLocation('');
    setNewGymPlan('Pro');
    setShowAddModal(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#0f172a] pt-24 pb-12 px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Upper header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-xs font-semibold mb-3">
              <Cpu className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              <span>SISTEMA DE GESTÃO GLOBAL</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
              Painel Corporativo <span className="text-blue-600 font-black">FitFlow</span>
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Gerencie credenciamentos, planos, faturamento recorrente e métricas operacionais de toda a rede.
            </p>
          </div>
          
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all duration-300 shadow-md shadow-blue-600/10 self-start md:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Nova Unidade</span>
          </button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Card 1 */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 hover:border-blue-500/30 transition-all duration-300 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-400 tracking-wider">FATURAMENTO RECORRENTE</span>
            <div className="p-2 bg-blue-50 rounded-xl">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <span className="text-3xl font-bold text-gray-900">
            R$ {(totalARR / 12).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <p className="text-[11px] text-gray-500 mt-2">Mensal estimado (MRR)</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 hover:border-blue-500/30 transition-all duration-300 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-400 tracking-wider">UNIDADES CREDENCIADAS</span>
            <div className="p-2 bg-blue-50 rounded-xl">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <span className="text-3xl font-bold text-gray-900">{gyms.length}</span>
          <p className="text-[11px] text-gray-500 mt-2">Academias integradas</p>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 hover:border-blue-500/30 transition-all duration-300 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-400 tracking-wider">USUÁRIOS TOTAIS</span>
            <div className="p-2 bg-blue-50 rounded-xl">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <span className="text-3xl font-bold text-gray-900">{users.length}</span>
          <p className="text-[11px] text-gray-500 mt-2">Alunos e profissionais ativos</p>
        </div>

        {/* Card 4 */}
        <div className="bg-white border border-gray-200/60 rounded-2xl p-5 hover:border-blue-500/30 transition-all duration-300 relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-gray-400 tracking-wider">ESTADO DE OPERAÇÃO</span>
            <div className="p-2 bg-emerald-50 rounded-xl">
              <Activity className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xl font-bold text-gray-900">Operacional</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-2">● Conectividade e bancos estáveis</p>
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Academias Tenants List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-200/60 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Unidades Credenciadas</h3>
                <p className="text-xs text-gray-500">Dados protegidos e criptografados em conformidade com a LGPD.</p>
              </div>
              
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar unidade..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-48 pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 pb-3">
                    <th className="py-3 px-2">Academia / Unidade</th>
                    <th className="py-3 px-2">Localização</th>
                    <th className="py-3 px-2">Plano Contratado</th>
                    <th className="py-3 px-2">Status Licença</th>
                    <th className="py-3 px-2 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredGyms.map((gym) => (
                    <tr key={gym.id} className="hover:bg-gray-50/50 transition-all">
                      <td className="py-4 px-2">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 rounded-xl">
                            <Building2 className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block">{gym.name}</span>
                            <span className="text-[10px] text-gray-400 block">Licença: #{gym.id.slice(0, 5).toUpperCase()}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-2 text-gray-600">{gym.location}</td>
                      <td className="py-4 px-2">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          gym.plan === 'Enterprise' 
                            ? 'bg-amber-50 text-amber-700 border border-amber-100' 
                            : gym.plan === 'Pro' 
                              ? 'bg-purple-50 text-purple-700 border border-purple-100' 
                              : 'bg-blue-50 text-blue-700 border border-blue-100'
                        }`}>
                          {gym.plan}
                        </span>
                      </td>
                      <td className="py-4 px-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          gym.status === 'Ativo' 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : 'bg-red-50 text-red-700'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${gym.status === 'Ativo' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                          {gym.status}
                        </span>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <button
                          onClick={() => onToggleGymStatus(gym.id)}
                          className={`p-1.5 rounded-lg border transition-all ${
                            gym.status === 'Ativo'
                              ? 'bg-red-50 border-red-100 text-red-600 hover:bg-red-100'
                              : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100'
                          }`}
                          title={gym.status === 'Ativo' ? "Suspender Licença" : "Reativar Licença"}
                        >
                          {gym.status === 'Ativo' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Live Infrastructure Logs & Databases */}
        <div className="space-y-4">
          {/* Server status monitor */}
          <div className="bg-white border border-gray-200/60 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Server className="w-4 h-4 text-blue-600" />
              <span>Infraestrutura Integrada</span>
            </h3>

            <div className="space-y-3.5 text-xs">
              <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-blue-600" />
                  <div>
                    <span className="font-bold block text-gray-900">Armazenamento Central</span>
                    <span className="text-[10px] text-gray-500">Garantia de isolamento e alta velocidade</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 text-[9px] font-bold">Cloud</span>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  <div>
                    <span className="font-bold block text-gray-900">Segurança de Mídia</span>
                    <span className="text-[10px] text-gray-500">Fotos e arquivos criptografados</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[9px] font-bold">Ativo</span>
              </div>

              <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Activity className="w-4 h-4 text-purple-600" />
                  <div>
                    <span className="font-bold block text-gray-900">Canal de Sincronização</span>
                    <span className="text-[10px] text-gray-500">Transição em tempo real instantânea</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-600 text-[9px] font-bold">OTA</span>
              </div>
            </div>
          </div>

          {/* Real-time event monitor */}
          <div className="bg-white border border-gray-200/60 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-gray-400 tracking-wider">ATIVIDADES RECENTES DAS UNIDADES</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            <div className="h-64 overflow-y-auto text-[10px] text-gray-500 space-y-2.5 bg-gray-50 p-3.5 rounded-xl border border-gray-100 scrollbar-thin">
              {serverLogs.length === 0 ? (
                <p className="text-gray-400 animate-pulse">Aguardando atividades na rede FitFlow...</p>
              ) : (
                serverLogs.map(log => (
                  <div key={log.id} className="border-b border-gray-200/40 pb-1.5 last:border-0">
                    <span className="text-gray-400 mr-1.5">[{log.time}]</span>
                    <span className="text-gray-800 font-medium">{log.msg}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cadastrar Academia Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-gray-100 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Cadastrar Unidade</h2>
            <p className="text-xs text-gray-500 mb-4">Cadastre uma nova credenciada na rede e configure o plano correspondente.</p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Nome da Unidade</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: FitFlow Jardins"
                  value={newGymName}
                  onChange={(e) => setNewGymName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Localização</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: São Paulo - SP"
                  value={newGymLocation}
                  onChange={(e) => setNewGymLocation(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Plano Contratado</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Basic', 'Pro', 'Enterprise'] as const).map((plan) => (
                    <button
                      type="button"
                      key={plan}
                      onClick={() => setNewGymPlan(plan)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                        newGymPlan === plan
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/10 transition-all cursor-pointer"
                >
                  Confirmar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
