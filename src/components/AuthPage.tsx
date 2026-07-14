/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { 
  Dumbbell, Shield, GraduationCap, User as UserIcon, 
  Lock, Mail, ArrowRight, ArrowLeft, Sparkles, AlertCircle, CheckCircle, Info,
  Scale, QrCode, Award, Activity, Ruler, Target, HeartPulse, UserCheck, Plus, Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthPageProps {
  onLoginSuccess: (user: User) => void;
  onCancel: () => void;
  qrCodeData?: { gymId?: string; unit?: string; target?: string; bonus?: string } | null;
}

export default function AuthPage({ onLoginSuccess, onCancel, qrCodeData: initialQrCodeData }: AuthPageProps) {
  const [localQrCodeData, setLocalQrCodeData] = useState<{ gymId?: string; unit?: string; target?: string; bonus?: string } | null>(initialQrCodeData || null);
  const [tab, setTab] = useState<'login' | 'register'>(initialQrCodeData ? 'register' : 'login');
  
  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration fields
  const [regStep, setRegStep] = useState<1 | 2 | 3>(1);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('ALUNO');
  
  // Academy Owner registration fields
  const [regGymName, setRegGymName] = useState('');
  const [regGymLocation, setRegGymLocation] = useState('');
  const [regGymId, setRegGymId] = useState('');

  // Gyms cache loaded from backend
  const [gymsList, setGymsList] = useState<any[]>([]);

  // Load gyms on mount
  React.useEffect(() => {
    fetch('/api/state')
      .then(res => res.json())
      .then(data => {
        if (data && data.gyms) {
          setGymsList(data.gyms);
        }
      })
      .catch(err => console.error(err));
  }, []);
  
  // Physical Metrics (if ALUNO)
  const [regWeight, setRegWeight] = useState('78');
  const [regHeight, setRegHeight] = useState('1.75');
  const [regTarget, setRegTarget] = useState(initialQrCodeData?.target || 'Hipertrofia');

  // Professor specific fields
  const [regCref, setRegCref] = useState('');
  const [regSpecialty, setRegSpecialty] = useState('Musculação');
  const [regBio, setRegBio] = useState('');

  // Error/Success state
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showQrSimulator, setShowQrSimulator] = useState(false);

  // Quick select demo users
  const demoUsers = [
    { name: 'Wesley Alves (Aluno)', email: 'wesleypmalves@gmail.com', role: 'ALUNO', icon: UserIcon, desc: 'Ver app de treino' },
    { name: "Carlos Oliveira (Prof. Pendente)", email: "carlos.personal@fitflow.app", role: "PROFESSOR", icon: GraduationCap, desc: 'Professor Aguardando Aprovação' },
    { name: "Prof. Felipe Silva (Aprovado)", email: "felipe.personal@fitflow.app", role: "PROFESSOR", icon: GraduationCap, desc: 'Ver painel de treino' },
    { name: "Mariana Santos (Academia)", email: "mariana.owner@fitflow.app", role: "ACADEMIA", icon: Shield, desc: 'Ver controle de unidades' }
  ];

  const handleDemoLogin = async (email: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/state');
      const data = await res.json();
      const matchedUser = data.users.find((u: User) => u.email === email);
      
      if (matchedUser) {
        // Block unapproved professors
        if (matchedUser.role === 'PROFESSOR' && matchedUser.approved === false) {
          setError(`Acesso Pendente: O cadastro do Prof. ${matchedUser.name} ainda não foi aprovado pelo dono da academia (Mariana Santos). Use a conta de Mariana Santos (Academia) para aprová-lo no painel 'Academia Hub' primeiro.`);
          setLoading(false);
          return;
        }
        setSuccess(`Acesso concedido como ${matchedUser.name}!`);
        setTimeout(() => {
          onLoginSuccess(matchedUser);
        }, 800);
      } else {
        setError('Usuário demo não encontrado.');
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor demo.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    if (!loginEmail || !loginPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    try {
      // Fetch full server users to find match
      const res = await fetch('/api/state');
      const data = await res.json();
      const matchedUser = data.users.find(
        (u: User) => u.email.toLowerCase() === loginEmail.toLowerCase()
      );

      if (matchedUser) {
        // Block unapproved professors
        if (matchedUser.role === 'PROFESSOR' && matchedUser.approved === false) {
          setError(`Acesso Pendente: O cadastro do Prof. ${matchedUser.name} ainda não foi aprovado pelo dono da academia (Mariana Santos). Por favor, peça para Mariana aprovar seu cadastro na aba de 'Professores' no dashboard 'Academia Hub'.`);
          setLoading(false);
          return;
        }
        setSuccess(`Bem-vindo de volta, ${matchedUser.name}!`);
        setTimeout(() => {
          onLoginSuccess(matchedUser);
        }, 1000);
      } else {
        setError('E-mail ou senha incorretos. Dica: use os botões de acesso rápido.');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Step 1: Basic validation
    if (!regName || !regEmail || !regPassword) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (regPassword.length < 6) {
      setError('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    // Wizard step steering logic
    if (regRole === 'ALUNO') {
      if (regStep === 1) {
        setRegStep(2);
        return;
      }
      if (regStep === 2) {
        if (!localQrCodeData) {
          setError('⚠️ Matrícula Pendente: Para continuar, você precisa escanear o QR Code oficial de ativação de uma de nossas unidades.');
          return;
        }
        // Verify if selected gym is active
        const targetGymId = localQrCodeData.gymId || "gym-1";
        const selectedGym = gymsList.find(g => g.id === targetGymId);
        if (selectedGym && selectedGym.status !== 'Ativo') {
          setError(`⚠️ Cadastro Bloqueado: A academia "${selectedGym.name}" ainda não foi ativada pelo proprietário. O cadastro de alunos e professores estará liberado assim que a ativação for concluída via pagamento da taxa única.`);
          return;
        }
        setRegStep(3);
        return;
      }
    } else if (regRole === 'PROFESSOR') {
      if (regStep === 1) {
        setRegStep(2);
        return;
      }
      if (regStep === 2) {
        if (!regCref) {
          setError('⚠️ O registro profissional CREF é obrigatório para cadastrar-se como Professor.');
          return;
        }
        if (!regGymId) {
          setError('⚠️ Por favor, selecione para qual Academia deseja se cadastrar.');
          return;
        }
        // Verify if selected gym is active
        const selectedGym = gymsList.find(g => g.id === regGymId);
        if (selectedGym && selectedGym.status !== 'Ativo') {
          setError(`⚠️ Cadastro Bloqueado: A academia "${selectedGym.name}" ainda não está ativa. O cadastro de professores só estará liberado após o proprietário realizar o pagamento de ativação única.`);
          return;
        }
      }
    } else if (regRole === 'ACADEMIA') {
      if (regStep === 1) {
        setRegStep(2);
        return;
      }
      if (regStep === 2) {
        if (!regGymName) {
          setError('⚠️ O nome da sua academia é obrigatório.');
          return;
        }
        if (!regGymLocation) {
          setError('⚠️ A localização/cidade da sua academia é obrigatória.');
          return;
        }
      }
    }

    setLoading(true);
    try {
      // Calculate IMC if Aluno
      const weightNum = parseFloat(regWeight) || 75;
      const heightNum = parseFloat(regHeight) || 1.75;
      const imcNum = Number((weightNum / (heightNum * heightNum)).toFixed(1)) || 22.5;

      const isProf = regRole === 'PROFESSOR';
      const isOwner = regRole === 'ACADEMIA';

      // Gym ID for newly registered academy owner
      const newGymId = isOwner ? `gym-owner-${Date.now()}` : '';

      const newUser: Partial<User> = {
        id: `user-${regRole.toLowerCase()}-${Date.now()}`,
        name: regName,
        email: regEmail,
        avatar: isProf 
          ? "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"
          : isOwner
          ? "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150"
          : "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
        role: regRole,
        gymId: isOwner ? newGymId : isProf ? regGymId : (localQrCodeData?.gymId || "gym-1"),
        ...(isProf ? {
          approved: false, // NEW PROFESSORS MUST BE APPROVED BY OWNER!
          level: 1,
          xp: 0,
          fitCoins: 0,
          streak: 0,
          league: 'Bronze',
          achievements: [],
          missions: [],
          dailySpinUsed: false,
          cref: regCref,
          specialty: regSpecialty,
          bio: regBio
        } : isOwner ? {
          // Fields passed to custom put user body so server.ts can auto-create the Gym
          gymName: regGymName,
          gymLocation: regGymLocation,
          level: 1,
          xp: 0,
          fitCoins: 0,
          streak: 0,
          league: 'Bronze',
          achievements: [],
          missions: [],
          dailySpinUsed: false
        } : {
          approved: true, // Approved immediately upon scanning owner's QR Code!
          weight: weightNum,
          height: heightNum,
          imc: imcNum,
          bodyFat: 15,
          muscleMass: 40,
          bodyWater: 60,
          target: regTarget,
          gymUnit: localQrCodeData?.unit || "Unidade Jardins",
          level: 1,
          xp: 0,
          fitCoins: 50 + Number(localQrCodeData?.bonus || 0), // Base 50 + QR Code registration bonus!
          streak: 0,
          league: 'Bronze',
          achievements: [],
          missions: [
            { id: "m-1", description: "Treinar hoje no seu plano principal", rewardXP: 100, rewardCoins: 25, progress: 0, target: 1, completed: false },
            { id: "m-2", description: "Registrar cargas em pelo menos 3 exercícios", rewardXP: 150, rewardCoins: 40, progress: 0, target: 3, completed: false },
            { id: "m-3", description: "Interagir no Feed Social (dar like ou comentar)", rewardXP: 50, rewardCoins: 15, progress: 0, target: 1, completed: false }
          ],
          dailySpinUsed: false
        })
      };

      // Call API to put (which now creates user in server.ts)
      const res = await fetch(`/api/users/${newUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      if (res.ok) {
        if (isProf) {
          const matchedGymName = gymsList.find(g => g.id === regGymId)?.name || "sua academia";
          setSuccess(`Cadastro realizado com sucesso! Como Professor, seu perfil está Pendente de Aprovação pelo dono da academia (${matchedGymName}). Entre no painel quando for aprovado.`);
          setTimeout(() => {
            setTab('login');
            setLoginEmail(regEmail);
            setError(null);
            setSuccess(null);
          }, 8000);
        } else if (isOwner) {
          setSuccess(`Cadastro de Gestor realizado com sucesso! Para liberar os acessos de seus alunos e professores, faça o pagamento de ativação única de R$ 299,00 no seu painel. Redirecionando para login...`);
          setTimeout(() => {
            setTab('login');
            setLoginEmail(regEmail);
            setError(null);
            setSuccess(null);
          }, 4000);
        } else {
          setSuccess(`Matrícula realizada via QR Code com sucesso! Você ganhou +${localQrCodeData?.bonus} FitCoins de bônus! Conectando...`);
          setTimeout(() => {
            onLoginSuccess(newUser as User);
          }, 1500);
        }
      } else {
        setError('Erro ao salvar dados de cadastro.');
      }
    } catch (err) {
      setError('Erro ao enviar dados de cadastro.');
    } finally {
      setLoading(false);
    }
  };

  // Live IMC calculations
  const weightNum = parseFloat(regWeight) || 0;
  const heightNum = parseFloat(regHeight) || 0;
  const imcVal = (weightNum > 0 && heightNum > 0) ? (weightNum / (heightNum * heightNum)) : 0;

  let imcCategory = 'Aguardando dados...';
  let imcColor = 'text-gray-400';
  let imcBg = 'bg-gray-500/10';
  let imcPercentage = 50;

  if (imcVal > 0) {
    if (imcVal < 18.5) {
      imcCategory = 'Abaixo do Peso';
      imcColor = 'text-amber-400';
      imcBg = 'bg-amber-400/10';
      imcPercentage = 25;
    } else if (imcVal >= 18.5 && imcVal < 25) {
      imcCategory = 'Peso Ideal (Saudável)';
      imcColor = 'text-emerald-400';
      imcBg = 'bg-emerald-400/10';
      imcPercentage = 50;
    } else if (imcVal >= 25 && imcVal < 30) {
      imcCategory = 'Sobrepeso';
      imcColor = 'text-orange-400';
      imcBg = 'bg-orange-400/10';
      imcPercentage = 75;
    } else {
      imcCategory = 'Obesidade';
      imcColor = 'text-red-500';
      imcBg = 'bg-red-500/10';
      imcPercentage = 95;
    }
  }

  return (
    <div id="auth-page-container" className="absolute inset-0 bg-[#070707] z-50 flex flex-col p-4 md:p-8 overflow-y-auto scrollbar-none justify-center items-center">
      <div className="w-full max-w-4xl bg-[#111112] border border-white/5 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row my-auto">
        
        {/* Left Side: Brand Visuals and Quick Access */}
        <div className="md:w-5/12 bg-gradient-to-b from-blue-950/40 via-[#121212] to-black p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center">
                <Dumbbell className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold tracking-widest text-sm font-sans text-white">FITFLOW PREMIUM</span>
            </div>
            
            <h2 className="text-xl font-bold text-white tracking-tight leading-tight">
              Acesse o ecossistema <br />
              <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                inteligente e gamificado
              </span>
            </h2>
            <p className="text-xs text-gray-400 mt-2">
              Selecione uma conta de teste existente para acesso instantâneo ou crie uma nova conta personalizada.
            </p>

            {/* Quick Demo logins */}
            <div className="mt-6 space-y-2.5">
              <span className="text-[10px] font-mono text-gray-500 block uppercase tracking-wider">Acesso Rápido Demo (1-Click)</span>
              {demoUsers.map((user, idx) => {
                const Icon = user.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleDemoLogin(user.email)}
                    disabled={loading}
                    className="w-full p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-left flex items-center justify-between transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-200">{user.name}</h4>
                        <p className="text-[10px] text-gray-500">{user.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 text-[10px] text-gray-500 flex justify-between items-center">
            <span>FitFlow MVP v1.0</span>
            <button 
              onClick={onCancel}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Voltar ao Site
            </button>
          </div>
        </div>

        {/* Right Side: Form Handler */}
        <div className="md:w-7/12 p-6 sm:p-8 flex flex-col justify-center min-h-[500px]">
          <div className="flex border-b border-white/10 mb-6 pb-0.5">
            <button
              id="auth-tab-login"
              onClick={() => { setTab('login'); setError(null); }}
              className={`pb-3 text-sm font-bold border-b-2 px-4 transition-all cursor-pointer ${
                tab === 'login' 
                  ? 'border-blue-500 text-blue-400' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              Entrar
            </button>
            <button
              id="auth-tab-register"
              onClick={() => { setTab('register'); setError(null); }}
              className={`pb-3 text-sm font-bold border-b-2 px-4 transition-all cursor-pointer ${
                tab === 'register' 
                  ? 'border-blue-500 text-blue-400' 
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              Criar Conta (Cadastro)
            </button>
          </div>

          {/* Step Indicators for Registration */}
          {tab === 'register' && (
            <div className="flex items-center justify-between mb-5 px-1 bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono tracking-wider font-extrabold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded uppercase">
                  Passo {regStep} de {regRole === 'ALUNO' ? 3 : 2}
                </span>
                <span className="text-[10px] text-gray-400 font-sans font-medium">
                  {regStep === 1 && '— Cadastro Inicial'}
                  {regStep === 2 && (regRole === 'ALUNO' ? '— Validação de Matrícula' : '— Informações do CREF')}
                  {regStep === 3 && '— Ficha e Biometria'}
                </span>
              </div>
              <div className="flex gap-1">
                <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${regStep >= 1 ? 'bg-blue-500 scale-110' : 'bg-white/10'}`} />
                <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${regStep >= 2 ? 'bg-blue-500 scale-110' : 'bg-white/10'}`} />
                {regRole === 'ALUNO' && (
                  <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${regStep >= 3 ? 'bg-blue-500 scale-110' : 'bg-white/10'}`} />
                )}
              </div>
            </div>
          )}

          {/* Feedback messages */}
          {error && (
            <div className="p-3 mb-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 mb-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase">Endereço de E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    id="login-email-input"
                    type="email"
                    placeholder="exemplo@fitflow.app"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    disabled={loading}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase">Senha de Acesso</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    id="login-password-input"
                    type="password"
                    placeholder="Sua senha secreta"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    disabled={loading}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  id="submit-login"
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2"
                >
                  {loading ? 'Validando Acesso...' : 'Acessar Plataforma'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <AnimatePresence mode="wait">
                {regStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Nome Completo</label>
                      <div className="relative">
                        <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          id="register-name-input"
                          type="text"
                          placeholder="Ex: Pedro de Souza"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          disabled={loading}
                          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Endereço de E-mail</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            id="register-email-input"
                            type="email"
                            placeholder="seuemail@fitflow.app"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            disabled={loading}
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Senha</label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            id="register-password-input"
                            type="password"
                            placeholder="Mínimo 6 caracteres"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            disabled={loading}
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-2 uppercase tracking-wide">Tipo de Perfil</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setRegRole('ALUNO')}
                          className={`p-2.5 border rounded-xl font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                            regRole === 'ALUNO'
                              ? 'bg-blue-500/10 border-blue-500 text-white shadow-lg shadow-blue-500/5'
                              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <UserIcon className={`w-4 h-4 ${regRole === 'ALUNO' ? 'text-blue-400' : 'text-gray-500'}`} />
                          <span className="text-[10px] text-center whitespace-normal leading-tight">Aluno de Treino</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegRole('PROFESSOR')}
                          className={`p-2.5 border rounded-xl font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                            regRole === 'PROFESSOR'
                              ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/5'
                              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <GraduationCap className={`w-4 h-4 ${regRole === 'PROFESSOR' ? 'text-emerald-400' : 'text-gray-500'}`} />
                          <span className="text-[10px] text-center whitespace-normal leading-tight">Personal / Professor</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegRole('ACADEMIA')}
                          className={`p-2.5 border rounded-xl font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                            regRole === 'ACADEMIA'
                              ? 'bg-purple-500/10 border-purple-500 text-white shadow-lg shadow-purple-500/5'
                              : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <Shield className={`w-4 h-4 ${regRole === 'ACADEMIA' ? 'text-purple-400' : 'text-gray-500'}`} />
                          <span className="text-[10px] text-center whitespace-normal leading-tight">Dono de Academia</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {regStep === 2 && regRole === 'ALUNO' && (
                  <motion.div
                    key="step-2-aluno"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    {localQrCodeData ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 flex flex-col gap-3 text-xs text-emerald-300">
                        <div className="flex items-center gap-2 font-bold text-white">
                          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                          <span>Unidade Validada via QR Code!</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-1.5 text-[10.5px] text-gray-300 font-mono">
                          <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
                            <span className="text-gray-500 block text-[8px] uppercase font-bold">Unidade Vinculada</span>
                            <span className="text-white font-sans font-semibold text-xs">{localQrCodeData.unit}</span>
                          </div>
                          <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/5">
                            <span className="text-gray-500 block text-[8px] uppercase font-bold">Objetivo Original</span>
                            <span className="text-white font-sans font-semibold text-xs">{localQrCodeData.target}</span>
                          </div>
                          <div className="col-span-2 bg-emerald-500/5 p-2.5 rounded-xl border border-emerald-500/10 text-emerald-400 font-sans font-bold flex items-center gap-2">
                            <Award className="w-4 h-4 text-amber-400" />
                            <span>+{localQrCodeData.bonus} FitCoins de Bônus de Boas-vindas Desbloqueados!</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLocalQrCodeData(null)}
                          className="text-[10px] text-red-400 hover:underline mt-1 cursor-pointer font-semibold"
                        >
                          Remover Código / Escanear Outra Unidade
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="relative border border-dashed border-blue-500/30 rounded-2xl p-6 bg-blue-500/[0.02] flex flex-col items-center justify-center overflow-hidden">
                          <div className="absolute inset-0 pointer-events-none bg-radial-gradient from-blue-500/5 to-transparent opacity-50" />
                          <div className="absolute left-0 right-0 h-[2px] bg-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.8)] animate-[bounce_3s_infinite]" />
                          <QrCode className="w-12 h-12 text-blue-400/80 mb-3 animate-pulse" />
                          
                          <span className="text-xs font-bold text-white mb-1">Simulador de Câmera de Matrícula</span>
                          <p className="text-[10px] text-gray-400 text-center max-w-xs mb-4 leading-relaxed">
                            Para garantir a segurança do seu plano, novos alunos entram pelo QR Code exclusivo de recepção. Escolha uma unidade de teste abaixo para simular:
                          </p>

                          <div className="w-full space-y-2 max-w-sm">
                            {gymsList.length > 0 ? (
                              gymsList.map((g) => {
                                const isBlocked = g.status !== 'Ativo';
                                return (
                                  <button
                                    key={g.id}
                                    type="button"
                                    onClick={() => {
                                      if (isBlocked) {
                                        setError(`⚠️ O cadastro de alunos está bloqueado para a academia "${g.name}" porque ela está pendente de ativação pelo proprietário.`);
                                        return;
                                      }
                                      setLocalQrCodeData({ 
                                        gymId: g.id, 
                                        unit: g.units?.[0] || g.name, 
                                        target: 'Hipertrofia', 
                                        bonus: '150' 
                                      });
                                      setRegTarget('Hipertrofia');
                                      setError(null);
                                    }}
                                    className={`w-full text-left p-3 border rounded-xl text-xs font-medium transition-all flex items-center justify-between cursor-pointer group ${
                                      isBlocked 
                                        ? 'bg-red-500/5 border-red-500/15 text-gray-500 hover:border-red-500/30' 
                                        : 'bg-white/5 border-white/5 text-gray-200 hover:bg-white/10 hover:text-white'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <Sparkles className={`w-3.5 h-3.5 ${isBlocked ? 'text-gray-600' : 'text-amber-400 group-hover:scale-110 transition-transform'}`} />
                                      <div>
                                        <span className={`font-bold block ${isBlocked ? 'text-gray-400 line-through' : 'text-white'}`}>{g.name}</span>
                                        <span className="text-[9px] text-gray-400">{g.location} {isBlocked && '• [🔒 BLOQUEADA]'}</span>
                                      </div>
                                    </div>
                                    <span className={`text-[10px] font-bold ${isBlocked ? 'text-red-400' : 'text-blue-400 group-hover:underline'}`}>
                                      {isBlocked ? 'Pendente' : 'Escanear ✓'}
                                    </span>
                                  </button>
                                );
                              })
                            ) : (
                              <div className="text-center py-4 text-xs text-gray-500">Carregando academias...</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {regStep === 2 && regRole === 'PROFESSOR' && (
                  <motion.div
                    key="step-2-professor"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Selecione sua Academia</label>
                      <div className="relative">
                        <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <select
                          value={regGymId}
                          onChange={(e) => {
                            setRegGymId(e.target.value);
                            const selectedGym = gymsList.find(g => g.id === e.target.value);
                            if (selectedGym && selectedGym.status !== 'Ativo') {
                              setError(`⚠️ A academia "${selectedGym.name}" ainda não está ativa. Você só poderá se cadastrar após o pagamento de ativação realizado pelo proprietário.`);
                            } else {
                              setError(null);
                            }
                          }}
                          className="w-full bg-[#111112] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                        >
                          <option value="">-- Escolha uma Academia --</option>
                          {gymsList.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name} ({g.status === 'Ativo' ? 'Ativa' : '🔒 Pendente de Ativação'})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Registro CREF (Conselho Regional)</label>
                      <div className="relative">
                        <Award className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Ex: 012345-G/SP"
                          value={regCref}
                          onChange={(e) => setRegCref(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                      <span className="text-[9px] text-gray-500 block mt-1">Insira seu registro profissional ativo para validação do CREF.</span>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Especialidade Principal</label>
                      <div className="relative">
                        <Dumbbell className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <select
                          value={regSpecialty}
                          onChange={(e) => setRegSpecialty(e.target.value)}
                          className="w-full bg-[#111112] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                        >
                          <option value="Musculação">Musculação & Hipertrofia</option>
                          <option value="Funcional">Funcional & Core Training</option>
                          <option value="Crossfit">Crossfit & LPO</option>
                          <option value="Cardio">Cardio & Alta Performance</option>
                          <option value="Reabilitação">Fisiologia & Reabilitação</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Breve Biografia / Apresentação</label>
                      <textarea
                        placeholder="Escreva uma breve descrição de sua metodologia para os alunos da plataforma..."
                        value={regBio}
                        onChange={(e) => setRegBio(e.target.value)}
                        rows={3}
                        className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                      />
                    </div>
                  </motion.div>
                )}

                {regStep === 2 && regRole === 'ACADEMIA' && (
                  <motion.div
                    key="step-2-academia"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Nome da sua Academia / Studio</label>
                      <div className="relative">
                        <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Ex: FitFlow Academy Unidade Jardins"
                          value={regGymName}
                          onChange={(e) => setRegGymName(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                      <span className="text-[9px] text-gray-500 block mt-1">Este nome será exibido para alunos e professores ao se cadastrarem.</span>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Localização / Cidade e Estado</label>
                      <div className="relative">
                        <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Ex: São Paulo, SP"
                          value={regGymLocation}
                          onChange={(e) => setRegGymLocation(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                      <span className="text-[9px] text-gray-500 block mt-1">Exemplo: Belo Horizonte, MG. Auxilia alunos a localizarem sua unidade.</span>
                    </div>
                  </motion.div>
                )}

                {regStep === 3 && regRole === 'ALUNO' && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Peso Corporal (kg)</label>
                        <div className="relative">
                          <Scale className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="number"
                            step="0.1"
                            value={regWeight}
                            onChange={(e) => setRegWeight(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Altura (m)</label>
                        <div className="relative">
                          <Ruler className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="number"
                            step="0.01"
                            value={regHeight}
                            onChange={(e) => setRegHeight(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] font-mono text-gray-400 block mb-1.5 uppercase tracking-wide">Objetivo Primário</label>
                        <div className="relative">
                          <Target className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <select
                            value={regTarget}
                            onChange={(e) => setRegTarget(e.target.value)}
                            className="w-full bg-[#111112] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                          >
                            <option value="Hipertrofia">Hipertrofia (Ganho de massa)</option>
                            <option value="Emagrecimento">Emagrecimento (Perda de peso)</option>
                            <option value="Condicionamento">Condicionamento Físico & Resistência</option>
                            <option value="Saúde">Qualidade de Vida & Bem Estar</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Real-time Dynamic IMC widget */}
                    {imcVal > 0 && (
                      <div className={`p-4 rounded-2xl border transition-all duration-300 ${imcBg} border-white/5 space-y-3`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                            <Activity className="w-4 h-4 text-blue-400" />
                            <span>Análise Antropométrica (IMC)</span>
                          </div>
                          <span className={`text-xs font-bold font-mono ${imcColor}`}>
                            IMC: {imcVal.toFixed(1)}
                          </span>
                        </div>
                        
                        {/* Visual Slider/Indicator Bar */}
                        <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-amber-400 via-emerald-400 to-red-500 rounded-full transition-all duration-500"
                            style={{ width: `${imcPercentage}%` }}
                          />
                        </div>
                        
                        {/* Descriptions */}
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-gray-400">Classificação: <strong className={imcColor}>{imcCategory}</strong></span>
                          <span className="text-gray-500 font-mono">18.5 - 24.9 Saudável</span>
                        </div>
                        <p className="text-[9px] text-gray-400 leading-relaxed">
                          {imcVal < 18.5 ? "Atenção: Seu índice está abaixo da faixa considerada saudável. Recomendamos acompanhamento nutricional para ajuste calórico superavitário." :
                           imcVal < 25 ? "Excelente! Seu peso está ideal em relação à sua altura. O Coach IA montará uma periodização equilibrada para manter o percentual de gordura controlado." :
                           imcVal < 30 ? "Sobrepeso: Seu índice sugere um leve excesso em relação à estatura. O foco em cardio e treino de resistência auxiliará no ajuste de gordura corporal." :
                           "Obesidade: Seu índice está acima da média recomendada. Recomendamos acompanhamento profissional especializado para treinos adaptados de alto rendimento."}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Actions */}
              <div className="pt-4 flex gap-3">
                {regStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setRegStep((prev) => (prev - 1) as any)}
                    className="flex-1 py-3 border border-white/10 hover:border-white/20 text-gray-300 font-bold text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Voltar
                  </button>
                )}
                
                <button
                  id="submit-register"
                  type="submit"
                  disabled={loading}
                  className="flex-[2] py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    'Enviando...'
                  ) : (
                    <>
                      {regRole === 'ALUNO' ? (
                        regStep < 3 ? 'Avançar Passo' : 'Finalizar & Entrar'
                      ) : regRole === 'ACADEMIA' ? (
                        regStep < 2 ? 'Avançar Passo' : 'Finalizar & Criar Conta'
                      ) : (
                        regStep < 2 ? 'Avançar Passo' : 'Finalizar & Enviar CREF'
                      )}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
