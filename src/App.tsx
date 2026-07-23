import { useState, useEffect } from 'react';
import { User, Gym, Workout, SocialPost, MarketplaceProduct, ActivityLog, UserRole } from './types';
import RoleSwitcher from './components/RoleSwitcher';
import LandingPage from './components/LandingPage';
import AcademiaDashboard from './components/AcademiaDashboard';
import ProfessorDashboard from './components/ProfessorDashboard';
import AlunoApp from './components/AlunoApp';
import AuthPage from './components/AuthPage';
import MobileAppWrapper from './components/MobileAppWrapper';
import AdminGeralDashboard from './components/AdminGeralDashboard';
import NutricionistaDashboard from './components/NutricionistaDashboard';
import PersonalTrainerDashboard from './components/PersonalTrainerDashboard';
import ParceiroDashboard from './components/ParceiroDashboard';
import { Dumbbell, Shield, User as UserIcon, GraduationCap } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('VISITANTE');
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [qrCodeData, setQrCodeData] = useState<{ gymId?: string; unit?: string; target?: string; bonus?: string } | null>(null);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('dark');
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  // Core synchronized full-stack state
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [products, setProducts] = useState<MarketplaceProduct[]>([]);

  // Refetch full state from Express backend to ensure perfect consistency
  const fetchState = async () => {
    try {
      const res = await fetch('/api/state');
      const data = await res.json();
      setGyms(data.gyms);
      setUsers(data.users);
      setWorkouts(data.workouts);
      setSocialPosts(data.socialPosts);
      setActivityLogs(data.activityLogs);
      setProducts(data.products);
    } catch (err) {
      console.error("Failed to load platform state from backend:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    if (typeof window !== 'undefined') {
      (window as any).fitFlowFetchState = fetchState;
    }

    // Check for student registration QR Code parameters
    const params = new URLSearchParams(window.location.search);
    if (params.get('ref') === 'qrcode' || params.get('qr') === 'true') {
      const qd = {
        gymId: params.get('gymId') || 'gym-1',
        unit: params.get('unit') || 'Unidade Jardins',
        target: params.get('target') || 'Hipertrofia',
        bonus: params.get('bonus') || '100'
      };
      setQrCodeData(qd);
      setShowAuth(true);
      setCurrentRole('VISITANTE');
    }

    if (params.get('ref') === 'stripe_success') {
      const plan = params.get('plan') || 'Premium';
      alert(`🎉 Parabéns! Seu upgrade para o plano ${plan} foi processado e confirmado via Stripe com sucesso! Aproveite os limites aumentados e todos os recursos integrados!`);
      // Clean query parameters from URL for a cleaner experience
      if (typeof window !== 'undefined' && window.history) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } else if (params.get('ref') === 'stripe_cancel') {
      alert(`⚠️ O pagamento seguro via Stripe foi cancelado. Você pode tentar novamente quando desejar.`);
      if (typeof window !== 'undefined' && window.history) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

  }, []);

  // Filter lists derived from synchronized database state
  const activeGym = gyms.find(g => g.id === currentUser?.gymId) || gyms[0] || {
    id: "gym-1",
    name: "FitFlow Premium - Unidade Jardins",
    location: "São Paulo, SP",
    plan: "Pro" as const,
    status: "Ativo" as const,
    revenue: 45200,
    membersCount: 384,
    trainersCount: 12,
    units: ["Unidade Jardins", "Unidade Paulista", "Unidade Itaim"]
  };
  
  const studentUser = {
    id: "user-aluno-1",
    name: "Wesley Alves",
    email: "wesleypmalves@gmail.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    role: "ALUNO" as const,
    gymId: "gym-1",
    weight: 82.5,
    height: 1.81,
    imc: 25.2,
    bodyFat: 14.8,
    muscleMass: 42.1,
    bodyWater: 61.3,
    target: "Hipertrofia",
    level: 3,
    xp: 340,
    fitCoins: 480,
    streak: 6,
    league: "Ouro" as const,
    achievements: [],
    missions: [],
    dailySpinUsed: false
  };

  const activeStudent = (currentUser && currentUser.role === 'ALUNO')
    ? (users.find(u => u.id === currentUser.id) || currentUser)
    : (users.find(u => u.role === 'ALUNO') || studentUser);

  const professors = users.filter(u => u.role === 'PROFESSOR');
  const students = users.filter(u => u.role === 'ALUNO');

  // Sincronization Handlers (Trigger state shifts in Express backend and update local UI)
  const handleCompleteWorkout = async (workoutId: string, durationMin: number, loggedExercises: any[]) => {
    // Already logged in AlunoApp via complete api. We just refetch database state.
    await fetchState();
  };

  const handleAddPost = async (content: string, imageUrl?: string) => {
    try {
      const res = await fetch('/api/social/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeStudent.id,
          content,
          imageUrl: imageUrl || 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=500' // Default nice graphic
        })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/social/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: activeStudent.id })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentPost = async (postId: string, content: string) => {
    try {
      const res = await fetch(`/api/social/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: activeStudent.id, content })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBuyProduct = async (productId: string, useCoins: boolean) => {
    try {
      const res = await fetch('/api/marketplace/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: activeStudent.id,
          productId,
          useCoins
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        await fetchState();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProfessor = async (name: string, email: string) => {
    // Simulated add to state
    try {
      const matchedIdx = users.findIndex(u => u.email === email);
      if (matchedIdx > -1) {
        alert("E-mail já cadastrado!");
        return;
      }
      
      const newProf: Omit<User, 'level' | 'xp' | 'fitCoins' | 'streak' | 'league' | 'achievements' | 'missions' | 'dailySpinUsed'> = {
        id: `prof-new-${Date.now()}`,
        name,
        email,
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150",
        role: "PROFESSOR" as const,
        gymId: "gym-1",
        approved: true // Added by owner directly, so already approved!
      };

      // Put to fake db by changing state or posting
      const response = await fetch(`/api/users/${newProf.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProf)
      });
      await fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveProfessor = async (profId: string) => {
    try {
      const res = await fetch(`/api/users/${profId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: true })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectProfessor = async (profId: string) => {
    try {
      const res = await fetch(`/api/users/${profId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveStudent = async (studentId: string) => {
    try {
      const res = await fetch(`/api/users/${studentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: true })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectStudent = async (studentId: string) => {
    try {
      const res = await fetch(`/api/users/${studentId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateGymState = async (updated: Partial<Gym>) => {
    try {
      const res = await fetch(`/api/gyms/${activeGym.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddStudent = async (name: string, email: string, target: string) => {
    // Inject custom student role
    try {
      const newStudent = {
        id: `user-aluno-${Date.now()}`,
        name,
        email,
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
        role: "ALUNO" as const,
        gymId: activeGym.id,
        approved: true,
        weight: 70,
        height: 1.70,
        imc: 24.2,
        bodyFat: 16,
        muscleMass: 38,
        bodyWater: 58,
        target,
        level: 1,
        xp: 0,
        fitCoins: 0,
        streak: 0,
        league: "Bronze" as const,
        achievements: [],
        missions: [
          { id: "m-1", description: "Treinar hoje no seu plano principal", rewardXP: 100, rewardCoins: 25, progress: 0, target: 1, completed: false },
          { id: "m-2", description: "Registrar cargas em pelo menos 3 exercícios", rewardXP: 150, rewardCoins: 40, progress: 0, target: 3, completed: false },
          { id: "m-3", description: "Interagir no Feed Social (dar like ou comentar)", rewardXP: 50, rewardCoins: 15, progress: 0, target: 1, completed: false }
        ],
        dailySpinUsed: false
      };

      const res = await fetch(`/api/users/${newStudent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent)
      });
      await fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStudentMetrics = async (metrics: { weight: number; height: number; bodyFat: number; muscleMass: number; bodyWater: number }) => {
    try {
      const imcVal = Number((metrics.weight / (metrics.height * metrics.height)).toFixed(1));
      const res = await fetch(`/api/users/${activeStudent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...metrics,
          imc: imcVal
        })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Workout builders from Professor Dashboard
  const handleCreateWorkout = async (newWorkout: Omit<Workout, 'id' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/workouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newWorkout)
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicateWorkout = async (id: string) => {
    try {
      const res = await fetch(`/api/workouts/${id}/duplicate`, {
        method: 'POST'
      });
      if (res.ok) {
        alert("Exercício duplicado e adicionado à lista com sucesso!");
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWorkout = async (id: string) => {
    try {
      const res = await fetch(`/api/workouts/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddGym = async (name: string, location: string, plan: 'Basic' | 'Pro' | 'Enterprise') => {
    try {
      const res = await fetch('/api/gyms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, location, plan })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleGymStatus = async (id: string) => {
    const gym = gyms.find(g => g.id === id);
    if (!gym) return;
    const nextStatus = gym.status === 'Ativo' ? 'Inativo' : 'Ativo';
    try {
      const res = await fetch(`/api/gyms/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    if (role === 'VISITANTE') {
      setCurrentUser(null);
    } else {
      const matchedUser = users.find(u => u.role === role);
      if (matchedUser) {
        setCurrentUser(matchedUser);
      }
    }
  };

  if (loading) {
    return (
      <div id="loading-root" className="min-h-screen bg-gray-50 text-gray-900 flex flex-col items-center justify-center p-8">
        <Dumbbell className="w-16 h-16 text-blue-600 animate-bounce mb-4" />
        <span className="text-xl font-bold tracking-widest font-sans">FITFLOW PLATFORM</span>
        <p className="text-gray-500 text-xs mt-2 animate-pulse">Sincronizando tabelas de treino...</p>
      </div>
    );
  }

  return (
    <div 
      id="fitflow-root" 
      className={`min-h-screen transition-colors duration-300 ${
        themeMode === 'light' ? 'bg-gray-50 text-gray-900' : 'bg-[#070708] text-white'
      }`}
    >
      {/* Floating Role Switcher bar */}
      {showRoleSwitcher && (
        <RoleSwitcher 
          currentRole={currentRole} 
          onRoleChange={handleRoleChange} 
          themeMode={themeMode}
          onThemeToggle={() => setThemeMode(prev => prev === 'light' ? 'dark' : 'light')}
        />
      )}

      {/* Main rendering switcher */}
      {currentRole === 'ADMIN_GERAL' ? (
        <AdminGeralDashboard 
          gyms={gyms} 
          users={users} 
          onAddGym={handleAddGym} 
          onToggleGymStatus={handleToggleGymStatus} 
        />
      ) : currentRole === 'ACADEMIA' ? (
        <AcademiaDashboard 
          gymState={activeGym} 
          professors={professors} 
          students={students}
          onAddProfessor={handleAddProfessor}
          onApproveProfessor={handleApproveProfessor}
          onRejectProfessor={handleRejectProfessor}
          onApproveStudent={handleApproveStudent}
          onRejectStudent={handleRejectStudent}
          onUpdateGymState={handleUpdateGymState}
        />
      ) : (
        <MobileAppWrapper 
          currentRole={currentRole}
          themeMode={themeMode}
          setThemeMode={setThemeMode}
        >
          {currentRole === 'VISITANTE' && (
            <LandingPage 
              onEnterApp={() => setShowAuth(true)} 
              onToggleDevSwitcher={() => setShowRoleSwitcher(prev => !prev)}
            />
          )}

          {currentRole === 'PROFESSOR' && (
            <ProfessorDashboard 
              students={students} 
              workouts={workouts}
              onCreateWorkout={handleCreateWorkout}
              onDuplicateWorkout={handleDuplicateWorkout}
              onDeleteWorkout={handleDeleteWorkout}
              onAddStudent={handleAddStudent}
            />
          )}

          {currentRole === 'PERSONAL_TRAINER' && (
            <PersonalTrainerDashboard 
              students={students}
              workouts={workouts}
              onCreateWorkout={handleCreateWorkout}
            />
          )}

          {currentRole === 'ALUNO' && (
            <AlunoApp 
              userState={activeStudent}
              workouts={workouts.filter(w => w.studentId === activeStudent.id)}
              socialPosts={socialPosts}
              products={products}
              activityLogs={activityLogs}
              onCompleteWorkout={handleCompleteWorkout}
              onAddPost={handleAddPost}
              onLikePost={handleLikePost}
              onCommentPost={handleCommentPost}
              onBuyProduct={handleBuyProduct}
              onDailySpin={fetchState}
              onOpenMysteryBox={fetchState}
              onUpdateMetrics={handleUpdateStudentMetrics}
              onLogout={() => handleRoleChange('VISITANTE')}
            />
          )}

          {currentRole === 'NUTRICIONISTA' && (
            <NutricionistaDashboard 
              students={students}
              onUpdateStudentMetrics={handleUpdateStudentMetrics}
            />
          )}

          {currentRole === 'PARCEIRO' && (
            <ParceiroDashboard 
              products={products}
              onBuyProduct={handleBuyProduct}
            />
          )}

        </MobileAppWrapper>
      )}

      {/* Auth page overlay */}
      {showAuth && (
        <AuthPage 
          qrCodeData={qrCodeData}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setCurrentRole(user.role);
            setShowAuth(false);
            setQrCodeData(null);
          }}
          onCancel={() => {
            setShowAuth(false);
            setQrCodeData(null);
          }}
        />
      )}
    </div>
  );
}
