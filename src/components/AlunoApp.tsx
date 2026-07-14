/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { EXERCISE_LIBRARY } from '../data/exercises';
import { User, Workout, SocialPost, MarketplaceProduct, ActivityLog } from '../types';
import { useMobileApp } from './MobileAppWrapper';
import { 
  Flame, Award, Trophy, Users, MessageSquare, Sparkles, ShoppingBag, 
  Dumbbell, Play, Pause, RotateCcw, Check, ChevronRight, Plus, 
  Heart, Send, Star, Activity, PlusCircle, MinusCircle, Gift, Compass,
  Home, User as UserIcon, Camera, MapPin, Apple, Droplet, PlusSquare, 
  Bell, CheckCircle2, ChevronDown, Mic, Volume2, AlertTriangle, ShieldCheck, ShoppingCart
} from 'lucide-react';

interface AlunoAppProps {
  userState: User;
  workouts: Workout[];
  socialPosts: SocialPost[];
  products: MarketplaceProduct[];
  activityLogs: ActivityLog[];
  onCompleteWorkout: (workoutId: string, durationMin: number, loggedExercises: any[]) => void;
  onAddPost: (content: string, imageUrl?: string) => void;
  onLikePost: (postId: string) => void;
  onCommentPost: (postId: string, comment: string) => void;
  onBuyProduct: (productId: string, useCoins: boolean) => void;
  onDailySpin: () => void;
  onOpenMysteryBox: () => void;
  onUpdateMetrics: (metrics: { weight: number; height: number; bodyFat: number; muscleMass: number; bodyWater: number }) => void;
  onLogout?: () => void;
}

export default function AlunoApp({
  userState,
  workouts,
  socialPosts,
  products,
  activityLogs,
  onCompleteWorkout,
  onAddPost,
  onLikePost,
  onCommentPost,
  onBuyProduct,
  onDailySpin,
  onOpenMysteryBox,
  onUpdateMetrics,
  onLogout
}: AlunoAppProps) {
  
  // Access the Premium Mobile Simulator Environment
  const { 
    isOffline, 
    addToQueue, 
    triggerHaptic, 
    triggerNotification, 
    themeMode, 
    openCamera, 
    capturedPhotos, 
    addCapturedPhoto,
    simulateGpsCheckIn,
    gpsCheckedIn,
    simulateNfcCheckIn,
    isNfcScanning
  } = useMobileApp();

  // Tab State - exclusively mobile navigation bar (no bulky desktop sidebars inside phone viewport)
  const [activeTab, setActiveTab] = useState<'home' | 'treino' | 'nutri' | 'social' | 'chat'>('home');
  const [homeSubTab, setHomeSubTab] = useState<'resumo' | 'fotos' | 'loja'>('resumo');
  const [treinoSubTab, setTreinoSubTab] = useState<'execucao' | 'biblioteca'>('execucao');

  // Workout state controllers
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(workouts[0] || null);
  const [trackedExercises, setTrackedExercises] = useState<any[]>([]);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [duration, setDuration] = useState(0); // in seconds
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Rest countdown controller
  const [restTimeLeft, setRestTimeLeft] = useState(60);
  const [isRestTimerRunning, setIsRestTimerRunning] = useState(false);
  const restTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Hydration state
  const [waterLogged, setWaterLogged] = useState(1250); // ml
  const waterTarget = 3000;

  // Social feed states
  const [newPostContent, setNewPostContent] = useState('');
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Voice AI Record Simulators
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceWaveform, setVoiceWaveform] = useState<number[]>([]);

  // Gamification Spinning Lucky Roleta & Mystery box
  const [spinDegree, setSpinDegree] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [mysteryBoxState, setMysteryBoxState] = useState<'closed' | 'opening' | 'open'>('closed');
  const [lastReward, setLastReward] = useState<any>(null);

  // Biometrics metrics
  const [weight, setWeight] = useState(userState.weight || 82.5);
  const [height, setHeight] = useState(userState.height || 1.81);
  const [bodyFat, setBodyFat] = useState(userState.bodyFat || 14.8);
  const [muscleMass, setMuscleMass] = useState(userState.muscleMass || 42.1);
  const [bodyWater, setBodyWater] = useState(userState.bodyWater || 61.3);

  // Exercise filters
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [exerciseGroup, setExerciseGroup] = useState<string>('Todos');
  const [exerciseLevel, setExerciseLevel] = useState<string>('Todos');

  // Check-In rewards unlock
  const [checkedInToday, setCheckedInToday] = useState(false);

  // Coach IA chat system
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>([
    { 
      id: '1', 
      sender: 'coach', 
      text: `Salve, **${userState.name}**! Sou o seu **Coach IA FitFlow**. Notei que você treinou dorsais ontem e hoje sua planilha sugere o *${selectedWorkout?.name || 'Treino A - Peito, Ombro & Tríceps'}*. Pronto para detonar? Peça conselhos de biomecânica, treinos substitutos ou receitas fitness!`, 
      timestamp: new Date().toLocaleTimeString().slice(0, 5) 
    }
  ]);
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  // Nutrition IA states
  const [nutriSubTab, setNutriSubTab] = useState<'plano' | 'chat'>('plano');
  const [nutriInput, setNutriInput] = useState('');
  const [nutriMessages, setNutriMessages] = useState<any[]>([
    {
      id: 'n-1',
      sender: 'nutri',
      text: `Olá, **${userState.name}**! Sou o seu **Nutricionista IA FitFlow**. Com base no seu objetivo de **${userState.target || 'Hipertrofia'}** e suas métricas atuais, elaborei seu plano alimentar.\n\nQuer saber como substituir algum alimento por opções vegetais, planejar refeições baratas, ou tirar dúvidas de suplementação? Pergunte-me qualquer coisa! 🥦`,
      timestamp: new Date().toLocaleTimeString().slice(0, 5)
    }
  ]);
  const [isNutriLoading, setIsNutriLoading] = useState(false);

  // Auto-sync workouts exercises list on change
  useEffect(() => {
    if (selectedWorkout) {
      setTrackedExercises(
        selectedWorkout.exercises.map(ex => ({
          ...ex,
          completed: false
        }))
      );
    }
  }, [selectedWorkout]);

  // Workout stopwatch
  useEffect(() => {
    if (isWorkoutActive) {
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isWorkoutActive]);

  // Rest Timer count down
  useEffect(() => {
    if (isRestTimerRunning && restTimeLeft > 0) {
      restTimerRef.current = setInterval(() => {
        setRestTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (restTimeLeft === 0) {
      setIsRestTimerRunning(false);
      triggerNotification('Fim do Descanso! 🔔', 'Hora de iniciar a próxima série com intensidade total!');
      triggerHaptic('success');
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    } else {
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    }
    return () => {
      if (restTimerRef.current) clearInterval(restTimerRef.current);
    };
  }, [isRestTimerRunning, restTimeLeft]);

  // Handle water logs
  const handleAddWater = (amount: number) => {
    setWaterLogged(prev => Math.min(waterTarget, prev + amount));
    triggerHaptic('click');
    if (waterLogged + amount >= waterTarget) {
      triggerNotification('Meta de Hidratação batida! 💧', 'Você completou os 3 litros diários. Seu corpo agradece!');
      triggerHaptic('success');
    }
  };

  // Workout stopwatch controls
  const handleStartWorkout = () => {
    setIsWorkoutActive(true);
    setDuration(0);
    triggerHaptic('heavy');
    triggerNotification('Cronômetro Iniciado ⏱️', `Treino "${selectedWorkout?.name}" está ativo.`);
  };

  const handleToggleExerciseCheck = (index: number) => {
    const updated = [...trackedExercises];
    const isCompleted = !updated[index].completed;
    updated[index].completed = isCompleted;
    setTrackedExercises(updated);
    triggerHaptic('click');

    // Trigger Rest timer if completed
    if (isCompleted) {
      setRestTimeLeft(60);
      setIsRestTimerRunning(true);
      triggerHaptic('success');
    }
  };

  const handleUpdateExerciseLoad = (index: number, increment: boolean) => {
    const updated = [...trackedExercises];
    const curLoad = updated[index].load || 10;
    updated[index].load = increment ? curLoad + 2 : Math.max(0, curLoad - 2);
    setTrackedExercises(updated);
    triggerHaptic('click');
  };

  const handleUpdateExerciseReps = (index: number, increment: boolean) => {
    const updated = [...trackedExercises];
    const numericReps = parseInt(updated[index].reps) || 10;
    const newReps = increment ? numericReps + 1 : Math.max(1, numericReps - 1);
    updated[index].reps = String(newReps);
    setTrackedExercises(updated);
    triggerHaptic('click');
  };

  const handleFinishWorkout = async () => {
    if (!selectedWorkout) return;
    setIsWorkoutActive(false);
    triggerHaptic('success');

    const durationMin = Math.round(duration / 60) || 45;

    if (isOffline) {
      // Queue offline complete
      addToQueue('COMPLETE_WORKOUT', {
        workoutId: selectedWorkout.id,
        durationMin,
        studentId: userState.id
      }, `Conclusão: ${selectedWorkout.name}`);
      
      // Simulate completed experience in mock
      triggerNotification('Treino Salvo Offline! 💾', 'O treino foi registrado localmente e sincronizará de forma automática assim que sua internet voltar!');
      return;
    }

    try {
      const response = await fetch(`/api/workouts/${selectedWorkout.id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          durationMin,
          studentId: userState.id
        })
      });
      const data = await response.json();
      if (data.success) {
        onCompleteWorkout(selectedWorkout.id, durationMin, trackedExercises);
        triggerNotification('Treino Concluído! 🏆', `Parabéns! Você ganhou +${data.xpEarned} XP e +${data.coinsEarned} FitCoins!`);
      }
    } catch (err) {
      console.error("Failed to post workout completion online", err);
    }
  };

  // Perform Physical check-in via GPS or NFC QR code
  const triggerMobileCheckIn = async () => {
    triggerHaptic('heavy');
    
    // Scan camera or trigger GPS
    const success = await simulateGpsCheckIn();
    if (success) {
      setCheckedInToday(true);
      triggerHaptic('success');
      // Grant +100 fitcoins mock bonus
      userState.fitCoins += 100;
      triggerNotification('Recompensa de Check-In! 🏷️', 'Você ganhou +100 FitCoins por frequentar a FitFlow hoje.');
    }
  };

  // Capture evolution photos
  const handleCaptureEvolutionPhoto = () => {
    openCamera((photoUrl) => {
      // Append photoUrl to local gallery state
      addCapturedPhoto(photoUrl);
      if (isOffline) {
        addToQueue('UPDATE_METRICS', { photoUrl }, 'Nova Foto de Evolução');
      } else {
        // Optimistically updated
        triggerNotification('Mural Atualizado! 📸', 'Foto enviada com sucesso para sua galeria biológica.');
      }
    });
  };

  // Spin Roleta lucky wheel
  const handleSpinRoletta = async () => {
    if (userState.dailySpinUsed || isSpinning) return;
    setIsSpinning(true);
    triggerHaptic('heavy');
    setSpinDegree(prev => prev + 1800 + Math.floor(Math.random() * 360));

    setTimeout(async () => {
      setIsSpinning(false);
      triggerHaptic('success');

      if (isOffline) {
        const prizes = ["Camiseta FitFlow", "Whey Protein Cupom", "50 XP Bônus", "200 FitCoins"];
        const selectedPrize = prizes[Math.floor(Math.random() * prizes.length)];
        setLastReward({ label: selectedPrize });
        triggerNotification('Giro Offline Concluído! 🎁', `Você ganhou: ${selectedPrize}. Sincronize para validar.`);
        userState.dailySpinUsed = true;
        return;
      }

      try {
        const res = await fetch('/api/gamification/spin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: userState.id })
        });
        const data = await res.json();
        if (data.success) {
          setLastReward(data.prize);
          onDailySpin();
          triggerNotification('Roleta Premiada! 🎉', `Você faturou o prêmio: ${data.prize.label}!`);
        }
      } catch (err) {
        console.error(err);
      }
    }, 3000);
  };

  // Buy products with cash/coins
  const handleStorePurchase = (productId: string, useCoins: boolean) => {
    triggerHaptic('click');
    const matched = products.find(p => p.id === productId);
    if (!matched) return;

    if (useCoins && userState.fitCoins < matched.priceInCoins) {
      triggerNotification('Erro de Resgate ❌', 'Saldo de FitCoins insuficiente para resgatar este item.');
      triggerHaptic('error');
      return;
    }

    if (isOffline) {
      addToQueue('BUY_PRODUCT', { userId: userState.id, productId, useCoins }, `Compra: ${matched.name}`);
      triggerNotification('Compra em Espera 💾', 'Seu pedido foi registrado em fila offline. Sincronize para finalizar!');
      return;
    }

    onBuyProduct(productId, useCoins);
  };

  // Open Mystery Box
  const handleOpenMysteryBox = async () => {
    if (userState.fitCoins < 100) {
      triggerNotification('Saldo Insuficiente ❌', 'Você precisa de 100 FitCoins para abrir a Caixa Misteriosa.');
      triggerHaptic('error');
      return;
    }
    setMysteryBoxState('opening');
    triggerHaptic('heavy');
    
    setTimeout(async () => {
      if (isOffline) {
        setMysteryBoxState('open');
        setLastReward({ label: 'Suplemento Shaker Rara (+150 XP)' });
        userState.fitCoins -= 100;
        triggerNotification('Caixa Aberta Offline! 📦', 'Você ganhou uma coqueteleira rara de +150 XP!');
        return;
      }

      try {
        const res = await fetch('/api/gamification/mysterybox', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: userState.id })
        });
        const data = await res.json();
        if (data.success) {
          setMysteryBoxState('open');
          setLastReward(data.prize);
          onOpenMysteryBox();
          triggerNotification('Caixa Misteriosa Premium! ✨', `Prêmio desbloqueado: ${data.prize.label}!`);
        }
      } catch (err) {
        console.error(err);
        setMysteryBoxState('closed');
      }
    }, 2000);
  };

  // Coach AI Message submit
  const handleSendToCoach = async (presetText?: string) => {
    const textToSend = presetText || chatInput;
    if (!textToSend.trim() || isCoachLoading) return;

    triggerHaptic('click');
    const userMessage = { id: `msg-${Date.now()}`, sender: 'user', text: textToSend, timestamp: new Date().toLocaleTimeString().slice(0, 5) };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsCoachLoading(true);

    if (isOffline) {
      setTimeout(() => {
        setChatMessages(prev => [...prev, {
          id: `msg-offline-${Date.now()}`,
          sender: 'coach',
          text: "Estou operando no **Modo Offline**! Quando você sincronizar com a internet, usarei o **Gemini Pro** para analisar com profundidade seu progresso e elaborar sua periodização.",
          timestamp: new Date().toLocaleTimeString().slice(0, 5)
        }]);
        setIsCoachLoading(false);
        triggerHaptic('success');
      }, 1000);
      return;
    }

    try {
      const res = await fetch('/api/ai/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatMessages, userMessage],
          userProfile: userState
        })
      });
      const data = await res.json();
      if (data.text) {
        setChatMessages(prev => [...prev, {
          id: `msg-coach-${Date.now()}`,
          sender: 'coach',
          text: data.text,
          timestamp: new Date().toLocaleTimeString().slice(0, 5)
        }]);
        triggerHaptic('success');
        
        // Premium Voice TTS Read aloud back
        if ('speechSynthesis' in window) {
          const cleanText = data.text.replace(/[*#]/g, '');
          const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 180));
          utterance.lang = 'pt-BR';
          window.speechSynthesis.speak(utterance);
        }
      }
    } catch (err) {
      setChatMessages(prev => [...prev, {
        id: `msg-err-${Date.now()}`,
        sender: 'coach',
        text: "Desculpe, mestre! Meu sinal oscilou aqui na esteira. Faça a pergunta de novo!",
        timestamp: new Date().toLocaleTimeString().slice(0, 5)
      }]);
    } finally {
      setIsCoachLoading(false);
    }
  };

  // Nutrition AI Message submit
  const handleSendToNutri = async (presetText?: string) => {
    const textToSend = presetText || nutriInput;
    if (!textToSend.trim() || isNutriLoading) return;

    triggerHaptic('click');
    const userMessage = { id: `nmsg-${Date.now()}`, sender: 'user', text: textToSend, timestamp: new Date().toLocaleTimeString().slice(0, 5) };
    setNutriMessages(prev => [...prev, userMessage]);
    setNutriInput('');
    setIsNutriLoading(true);

    if (isOffline) {
      setTimeout(() => {
        setNutriMessages(prev => [...prev, {
          id: `nmsg-offline-${Date.now()}`,
          sender: 'nutri',
          text: "Estou operando no **Modo Offline**! Quando você se conectar à rede, poderei recalcular sua planilha e responder a dúvidas com inteligência de ponta.",
          timestamp: new Date().toLocaleTimeString().slice(0, 5)
        }]);
        setIsNutriLoading(false);
        triggerHaptic('success');
      }, 1000);
      return;
    }

    try {
      const res = await fetch('/api/ai/nutrition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...nutriMessages, userMessage],
          userProfile: {
            ...userState,
            weight,
            height,
            bodyFat,
            muscleMass,
            bodyWater
          },
          preferences: {
            restrictions: "Nenhuma",
            budget: "Moderado",
            mealsCount: 4,
            avoidFoods: "Nenhum"
          }
        })
      });
      const data = await res.json();
      if (data.text) {
        setNutriMessages(prev => [...prev, {
          id: `nmsg-reply-${Date.now()}`,
          sender: 'nutri',
          text: data.text,
          timestamp: new Date().toLocaleTimeString().slice(0, 5)
        }]);
        triggerHaptic('success');

        // Text-to-Speech (TTS) for Premium voice feedback
        if ('speechSynthesis' in window) {
          const cleanText = data.text.replace(/[*#]/g, '');
          const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 180));
          utterance.lang = 'pt-BR';
          window.speechSynthesis.speak(utterance);
        }
      }
    } catch (err) {
      setNutriMessages(prev => [...prev, {
        id: `nmsg-err-${Date.now()}`,
        sender: 'nutri',
        text: "Opa, campeão! Meu sinal na cozinha falhou um pouco. Pode reenviar sua dúvida?",
        timestamp: new Date().toLocaleTimeString().slice(0, 5)
      }]);
    } finally {
      setIsNutriLoading(false);
    }
  };

  // Voice AI message recorder simulation
  const startVoiceRecording = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      triggerHaptic('success');
      // Send simulated voice transcript query
      handleSendToCoach("Como otimizar a amplitude de movimento no agachamento búlgaro para focar em glúteos?");
    } else {
      setIsRecordingVoice(true);
      triggerHaptic('heavy');
      // Generate dynamic sound wave animations
      setVoiceWaveform([10, 40, 20, 80, 50, 90, 30, 70, 40, 10]);
    }
  };

  // Feed Social submission
  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    triggerHaptic('click');
    if (isOffline) {
      addToQueue('ADD_POST', { userId: userState.id, content: newPostContent }, `Post: "${newPostContent.slice(0, 20)}..."`);
      setNewPostContent('');
      return;
    }

    onAddPost(newPostContent);
    setNewPostContent('');
    triggerNotification('Post enviado ✓', 'Seu comentário foi registrado no feed social.');
  };

  const handleCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    triggerHaptic('click');
    if (isOffline) {
      triggerNotification('Offline 💾', 'Comentários serão guardados offline.');
      setNewCommentText('');
      return;
    }

    onCommentPost(postId, newCommentText);
    setNewCommentText('');
  };

  // Metrics update
  const handleSaveMetrics = () => {
    triggerHaptic('success');
    onUpdateMetrics({ weight, height, bodyFat, muscleMass, bodyWater });
    triggerNotification('Métricas Biológicas Salvas!', 'Os dados foram atualizados e processados pelo Coach IA.');
  };

  // Formatter for MM:SS
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Dynamic Theme Colors configuration
  const isLight = themeMode === 'light';
  const bgClass = isLight ? 'bg-white' : 'bg-[#070708]';
  const textClass = isLight ? 'text-gray-900' : 'text-white';
  const cardBgClass = isLight ? 'bg-gray-100 border-gray-200' : 'bg-[#121215] border-white/5';
  const textMutedClass = isLight ? 'text-gray-500' : 'text-gray-400';

  return (
    <div className={`flex flex-col flex-1 h-full min-h-screen ${bgClass} ${textClass} pb-20 relative select-none font-sans transition-colors duration-300`}>
      
      {/* Immersive Top App bar showing User Avatar title */}
      <header className={`px-4 py-3 border-b shrink-0 flex items-center justify-between sticky top-0 z-30 ${isLight ? 'bg-white/90 border-gray-100' : 'bg-[#070708]/90 border-white/5'} backdrop-blur-xl`}>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img 
              src={userState.avatar} 
              alt={userState.name} 
              className="w-9 h-9 rounded-full border-2 border-blue-500 object-cover"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-blue-500 text-white rounded-full text-[8px] font-bold flex items-center justify-center font-mono shadow">
              {userState.level}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <h2 className="text-xs font-black tracking-tight">{userState.name.split(' ')[0]}</h2>
              <span className="text-[8px] font-mono px-1 bg-blue-500/10 text-blue-400 rounded">PRO</span>
            </div>
            <p className="text-[9px] text-gray-500 leading-none">{userState.avatarTitle || 'Foco Hipertrofia'}</p>
          </div>
        </div>

        {/* Dynamic header sensors actions */}
        <div className="flex items-center gap-2">
          
          {/* Simulated Active Location/GPS alert check-in trigger */}
          <button
            onClick={triggerMobileCheckIn}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
              checkedInToday || gpsCheckedIn
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : 'bg-blue-500 hover:bg-blue-600 text-white shadow shadow-blue-500/10'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{checkedInToday || gpsCheckedIn ? "Checked-In" : "Check-In"}</span>
          </button>

          {/* Quick theme feedback badge */}
          {isOffline && (
            <div className="p-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-lg animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          )}
        </div>
      </header>

      {/* Main scrolling core contents inside smartphone shell */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        
        {/* TAB 1: HOME DASHBOARD */}
        {activeTab === 'home' && (
          <div className="space-y-5">
            
            {/* Horizontal subtabs bar */}
            <div className={`p-0.5 rounded-lg flex border ${isLight ? 'bg-gray-100 border-gray-200' : 'bg-[#121215] border-white/5'}`}>
              {[
                { id: 'resumo', label: 'Resumo', icon: Activity },
                { id: 'fotos', label: 'Evolução', icon: Camera },
                { id: 'loja', label: 'Store (FC)', icon: ShoppingBag }
              ].map(sub => {
                const isSelected = homeSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => { setHomeSubTab(sub.id as any); triggerHaptic('click'); }}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-black transition-all ${
                      isSelected 
                        ? 'bg-blue-500 text-white shadow' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <sub.icon className="w-3 h-3" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SUBTAB 1.1: SUMMARY DIARIO */}
            {homeSubTab === 'resumo' && (
              <div className="space-y-5">
                
                {/* Gamified streaks card (Duolingo Style) */}
                <div className={`p-4 rounded-2xl border ${cardBgClass} flex items-center justify-between`}>
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono tracking-widest text-blue-500 uppercase font-black">Meta de Consistência</span>
                    <h3 className="text-sm font-black tracking-tight flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
                      {userState.streak} DIAS SEGUIDOS
                    </h3>
                    <p className="text-[10px] text-gray-500">Mantenha a sequência ativa para dobrar seus FitCoins!</p>
                  </div>
                  
                  {/* Dynamic circular percentage bar */}
                  <div className="relative w-12 h-12 flex items-center justify-center text-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="24" cy="24" r="20" stroke={isLight ? '#e5e7eb' : '#222226'} strokeWidth="4" fill="transparent" />
                      <circle cx="24" cy="24" r="20" stroke="#3b82f6" strokeWidth="4" fill="transparent" strokeDasharray={125} strokeDashoffset={125 - (userState.streak / 10) * 125} />
                    </svg>
                    <span className="absolute text-[10px] font-mono font-bold text-blue-400">{userState.streak * 10}%</span>
                  </div>
                </div>

                {/* Main workout entry launcher */}
                <div className={`p-4 rounded-2xl border relative overflow-hidden bg-gradient-to-tr ${
                  isLight 
                    ? 'from-blue-50 to-cyan-50 border-blue-100 text-gray-900' 
                    : 'from-blue-950/20 via-[#121215] to-cyan-950/10 border-white/5'
                }`}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
                  
                  <span className="text-[9px] font-mono font-bold text-blue-400 uppercase">Ficha do Dia</span>
                  <h3 className="text-base font-black tracking-tight mt-1">{selectedWorkout?.name || 'Selecione uma Planilha'}</h3>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-[240px] leading-relaxed">
                    {selectedWorkout?.description || 'Carregando plano de treino de força do mestre.'}
                  </p>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => { setActiveTab('treino'); setTreinoSubTab('execucao'); triggerHaptic('click'); }}
                      className="flex-1 py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-black text-xs rounded-xl tracking-wider uppercase transition-all shadow shadow-blue-500/20 flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Iniciar Planilha</span>
                    </button>
                    
                    {/* Compact stats badge inside the card */}
                    <div className="px-3 py-2 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center font-mono text-[10px] font-bold text-cyan-400">
                      {selectedWorkout?.exercises.length || 0} EX
                    </div>
                  </div>
                </div>

                {/* Quick Hydration logger (Satisfies Calorie / Water requirement) */}
                <div className={`p-4 rounded-2xl border ${cardBgClass} space-y-3`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Metabolismo Ativo</span>
                      <h4 className="text-xs font-bold tracking-tight">Registro de Água Diário</h4>
                    </div>
                    <div className="text-right">
                      <strong className="text-xs font-mono text-blue-400 block">{waterLogged}ml</strong>
                      <span className="text-[8px] text-gray-500 font-mono block">Meta: {waterTarget}ml</span>
                    </div>
                  </div>

                  {/* Water bar gauge indicator */}
                  <div className={`w-full h-2 rounded-full overflow-hidden ${isLight ? 'bg-gray-200' : 'bg-white/5'}`}>
                    <div className="h-full bg-blue-400 transition-all duration-300" style={{ width: `${(waterLogged / waterTarget) * 100}%` }} />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: '+250ml', amount: 250 },
                      { label: '+500ml', amount: 500 },
                      { label: '+1L', amount: 1000 }
                    ].map(btn => (
                      <button
                        key={btn.label}
                        onClick={() => handleAddWater(btn.amount)}
                        className={`py-1.5 rounded-lg border text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                          isLight 
                            ? 'bg-white border-gray-200 text-blue-500 hover:bg-blue-50' 
                            : 'bg-white/[0.02] border-white/5 text-blue-400 hover:bg-white/5'
                        }`}
                      >
                        <Droplet className="w-3 h-3 text-blue-400 fill-blue-400" />
                        <span>{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Daily Challenges list */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-mono text-gray-500 tracking-wider uppercase block">Missões Rápidas</span>
                  <div className="space-y-2">
                    {userState.missions.slice(0, 2).map(m => (
                      <div key={m.id} className={`p-3 rounded-xl border flex items-center justify-between ${cardBgClass}`}>
                        <div>
                          <p className="text-[11px] font-extrabold text-gray-200">{m.description}</p>
                          <span className="text-[9px] text-gray-500 font-mono">{m.progress}/{m.target} Concluídos</span>
                        </div>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${m.completed ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-gray-500'}`}>
                          {m.completed ? "Concluído" : "Fazer"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* SUBTAB 1.2: PROGRESS PHOTOS EVOLUTION */}
            {homeSubTab === 'fotos' && (
              <div className="space-y-4 text-center">
                <div className={`p-4 rounded-2xl border ${cardBgClass} flex flex-col items-center justify-center py-6`}>
                  <Camera className="w-8 h-8 text-blue-500 mb-2" />
                  <h4 className="text-xs font-bold">Câmera de Evolução Biométrica</h4>
                  <p className="text-[10px] text-gray-500 max-w-[240px] mt-1">Registre fotos do seu corpo periodicamente. Nossa IA analisa e calcula o IMC visualmente.</p>
                  
                  <button
                    onClick={handleCaptureEvolutionPhoto}
                    className="mt-4 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-all shadow flex items-center justify-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Tirar Foto de Hoje</span>
                  </button>
                </div>

                {/* Photos timeline display */}
                <div className="space-y-2.5 text-left">
                  <span className="text-[10px] font-mono text-gray-500 uppercase block">Linha do Tempo de Imagens</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    
                    {/* New Captured Photos */}
                    {capturedPhotos.map((photo, pIdx) => (
                      <div key={pIdx} className="rounded-xl overflow-hidden aspect-square relative border border-blue-500/30">
                        <img src={photo} alt="Selfie" className="w-full h-full object-cover" />
                        <span className="absolute bottom-2 left-2 bg-blue-500 text-white font-mono text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">Hoje</span>
                      </div>
                    ))}

                    <div className="rounded-xl overflow-hidden aspect-square relative border border-white/5 bg-white/5">
                      <img src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=250" alt="Evolucao" className="w-full h-full object-cover opacity-80" />
                      <span className="absolute bottom-2 left-2 bg-black/60 text-white font-mono text-[8px] px-1.5 py-0.5 rounded">1 Semana atrás</span>
                    </div>

                    <div className="rounded-xl overflow-hidden aspect-square relative border border-white/5 bg-white/5">
                      <img src="https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=250" alt="Evolucao" className="w-full h-full object-cover opacity-80" />
                      <span className="absolute bottom-2 left-2 bg-black/60 text-white font-mono text-[8px] px-1.5 py-0.5 rounded">1 Mês atrás</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 1.3: INTEGRATED MARKETPLACE PREVIEW */}
            {homeSubTab === 'loja' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-gray-500 uppercase">Trocar FitCoins por Prêmios</span>
                  <div className="px-2.5 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[10px] rounded-full font-bold flex items-center gap-1">
                    <ShoppingBag className="w-3 h-3 text-cyan-400" />
                    <span>{userState.fitCoins} FC</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {products.slice(0, 3).map(prod => (
                    <div key={prod.id} className={`p-3 rounded-xl border flex gap-3 items-center justify-between ${cardBgClass}`}>
                      <img src={prod.image} alt={prod.name} className="w-12 h-12 rounded-lg object-cover shrink-0 border border-white/10" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-gray-200 truncate">{prod.name}</h4>
                        <span className="text-[9px] text-gray-500 font-mono block">{prod.priceInCoins} FitCoins • {prod.category}</span>
                      </div>
                      
                      <div className="flex flex-col gap-1 text-right">
                        <button
                          onClick={() => handleStorePurchase(prod.id, true)}
                          className="px-2 py-1 bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 text-cyan-400 font-black text-[9px] rounded-lg transition-all"
                        >
                          Trocar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: WORKOUT PLANNER */}
        {activeTab === 'treino' && (
          <div className="space-y-5">
            
            {/* Workout Sub-tabs */}
            <div className={`p-0.5 rounded-lg flex border ${isLight ? 'bg-gray-100 border-gray-200' : 'bg-[#121215] border-white/5'}`}>
              {[
                { id: 'execucao', label: 'Minhas Planilhas', icon: Dumbbell },
                { id: 'biblioteca', label: 'Biblioteca Biomecânica', icon: Compass }
              ].map(sub => {
                const isSelected = treinoSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => { setTreinoSubTab(sub.id as any); triggerHaptic('click'); }}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-black transition-all ${
                      isSelected 
                        ? 'bg-blue-500 text-white shadow' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <sub.icon className="w-3 h-3" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SUBTAB 2.1: CURRENT ACTIVE PLANILHA SCRIPT */}
            {treinoSubTab === 'execucao' && (
              <div className="space-y-4">
                
                {/* Timer chronometer box */}
                {isWorkoutActive && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                      </span>
                      <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono">CRONÔMETRO ATIVO</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-base font-extrabold text-blue-400">{formatTime(duration)}</span>
                      <button
                        onClick={handleFinishWorkout}
                        className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-[10px] rounded-lg transition-all"
                      >
                        Concluir
                      </button>
                    </div>
                  </div>
                )}

                {/* Workout Select slider */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {workouts.map(w => (
                    <button
                      key={w.id}
                      onClick={() => { setSelectedWorkout(w); triggerHaptic('click'); }}
                      className={`px-3 py-1.5 border rounded-lg text-[10px] font-bold transition-all whitespace-nowrap shrink-0 ${
                        selectedWorkout?.id === w.id 
                          ? 'bg-blue-500/10 border-blue-500 text-blue-400' 
                          : 'bg-white/5 border-transparent text-gray-400'
                      }`}
                    >
                      {w.name.split(' - ')[0]}
                    </button>
                  ))}
                </div>

                {/* Workout Launcher switch */}
                {!isWorkoutActive && (
                  <button
                    onClick={handleStartWorkout}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 rounded-xl font-bold text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2 shadow shadow-blue-500/10"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Iniciar Treino de Hoje</span>
                  </button>
                )}

                {/* Rest countdown bar */}
                {isRestTimerRunning && (
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-center">
                    <span className="text-[8px] font-mono uppercase text-gray-500 tracking-wider">Intervalo de Descanso Biológico</span>
                    <strong className="text-xl font-mono text-emerald-400 block mt-1">{formatTime(restTimeLeft)}</strong>
                    <div className="flex justify-center gap-2 mt-2">
                      <button
                        onClick={() => { setIsRestTimerRunning(false); triggerHaptic('click'); }}
                        className="p-1 bg-white/5 rounded hover:bg-white/10 text-gray-400 hover:text-white"
                      >
                        <Pause className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => { setRestTimeLeft(60); triggerHaptic('click'); }}
                        className="p-1 bg-white/5 rounded hover:bg-white/10 text-gray-400 hover:text-white"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Exercises list */}
                <div className="space-y-3">
                  {trackedExercises.map((ex, idx) => (
                    <div 
                      key={ex.id} 
                      className={`p-3.5 rounded-xl border flex flex-col gap-2.5 transition-all ${
                        ex.completed 
                          ? 'bg-blue-950/15 border-blue-500/20 opacity-85' 
                          : cardBgClass
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-start gap-2.5">
                          <button
                            onClick={() => handleToggleExerciseCheck(idx)}
                            disabled={!isWorkoutActive}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all mt-0.5 ${
                              ex.completed 
                                ? 'bg-blue-500 border-blue-500 text-white' 
                                : 'border-white/20 hover:border-white/40 bg-transparent text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </button>
                          <div>
                            <h4 className="text-xs font-black text-gray-100">{idx + 1}. {ex.exerciseName}</h4>
                            <p className="text-[9px] text-gray-500 mt-0.5">Foco: {ex.notes}</p>
                          </div>
                        </div>
                        
                        <span className="text-[9px] font-mono text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                          {ex.sets}x{ex.reps}
                        </span>
                      </div>

                      {/* Interactive Regulators: load & reps */}
                      <div className="flex items-center justify-end gap-3.5 pt-1.5 border-t border-white/5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-mono text-gray-500 uppercase">Carga</span>
                          <div className="flex items-center bg-[#18181f]/40 rounded-lg border border-white/5">
                            <button 
                              onClick={() => handleUpdateExerciseLoad(idx, false)}
                              disabled={!isWorkoutActive}
                              className="p-1 hover:text-white text-gray-500"
                            >
                              <MinusCircle className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono text-[10px] text-center w-8 text-gray-200 font-bold">{ex.load}kg</span>
                            <button 
                              onClick={() => handleUpdateExerciseLoad(idx, true)}
                              disabled={!isWorkoutActive}
                              className="p-1 hover:text-white text-gray-500"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-mono text-gray-500 uppercase">Reps</span>
                          <div className="flex items-center bg-[#18181f]/40 rounded-lg border border-white/5">
                            <button 
                              onClick={() => handleUpdateExerciseReps(idx, false)}
                              disabled={!isWorkoutActive}
                              className="p-1 hover:text-white text-gray-500"
                            >
                              <MinusCircle className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-mono text-[10px] text-center w-6 text-gray-200 font-bold">{ex.reps}</span>
                            <button 
                              onClick={() => handleUpdateExerciseReps(idx, true)}
                              disabled={!isWorkoutActive}
                              className="p-1 hover:text-white text-gray-500"
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* SUBTAB 2.2: EXERCISE LIBRARY */}
            {treinoSubTab === 'biblioteca' && (
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Buscar exercício (ex: supino)..."
                  value={exerciseSearch}
                  onChange={(e) => setExerciseSearch(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs border focus:outline-none focus:border-blue-500 ${
                    isLight ? 'bg-gray-100 border-gray-200 text-gray-900' : 'bg-white/5 border-white/10 text-white'
                  }`}
                />

                <div className="space-y-3">
                  {EXERCISE_LIBRARY.filter(ex => {
                    const match = ex.name.toLowerCase().includes(exerciseSearch.toLowerCase());
                    return match;
                  }).slice(0, 4).map(ex => (
                    <div key={ex.id} className={`p-4 rounded-xl border ${cardBgClass} space-y-2`}>
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-black text-white">{ex.name}</h4>
                        <span className="text-[8px] font-mono font-bold bg-blue-500/15 text-blue-400 px-1.5 rounded">{ex.targetGroup}</span>
                      </div>
                      
                      <div className="p-2.5 bg-emerald-500/5 border border-emerald-500/10 rounded-lg text-[10px] text-gray-300">
                        <strong className="text-emerald-400 block font-mono uppercase text-[8px]">✓ Biomecânica Correta</strong>
                        <p className="mt-0.5 leading-relaxed">{ex.executionCorrect}</p>
                      </div>

                      <div className="p-2.5 bg-red-500/5 border border-red-500/10 rounded-lg text-[10px] text-gray-300">
                        <strong className="text-red-400 block font-mono uppercase text-[8px]">✗ Erro comum a evitar</strong>
                        <p className="mt-0.5 leading-relaxed">{ex.executionIncorrect}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: DIET & NUTRITION PLAN */}
        {activeTab === 'nutri' && (
          <div className="space-y-5">
            
            {/* Nutrition Sub-tabs */}
            <div className={`p-0.5 rounded-lg flex border ${isLight ? 'bg-gray-100 border-gray-200' : 'bg-[#121215] border-white/5'}`}>
              {[
                { id: 'plano', label: 'Plano Alimentar', icon: Apple },
                { id: 'chat', label: 'Nutricionista IA', icon: Sparkles }
              ].map(sub => {
                const isSelected = nutriSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => { setNutriSubTab(sub.id as any); triggerHaptic('click'); }}
                    className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-md text-[10px] font-black transition-all ${
                      isSelected 
                        ? 'bg-blue-500 text-white shadow' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <sub.icon className="w-3 h-3" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SUBTAB 3.1: DIET MEAL PLAN */}
            {nutriSubTab === 'plano' && (
              <div className="space-y-5">
                {/* Daily Macros gauges (Protein, Carbs, Fats, Calories) */}
                <div className={`p-4 rounded-2xl border ${cardBgClass} space-y-4`}>
                  <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
                    <div>
                      <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block">Metabolismo Nutricional</span>
                      <h3 className="text-xs font-bold tracking-tight">Macro-Nutrientes de Hoje</h3>
                    </div>
                    <div className="text-right">
                      <strong className="text-sm font-mono text-emerald-400 block">2.450 kcal</strong>
                      <span className="text-[8px] text-gray-500 block font-mono">Meta: 2.800 kcal</span>
                    </div>
                  </div>

                  {/* Grid indicators for Protein, Carbs, Fats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Proteína</span>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full" style={{ width: '82%' }} />
                      </div>
                      <strong className="text-xs font-mono text-blue-400 block">164g / 200g</strong>
                    </div>

                    <div className="text-center space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Carbos</span>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-yellow-500 h-full" style={{ width: '65%' }} />
                      </div>
                      <strong className="text-xs font-mono text-yellow-400 block">230g / 350g</strong>
                    </div>

                    <div className="text-center space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Gordura</span>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full" style={{ width: '58%' }} />
                      </div>
                      <strong className="text-xs font-mono text-red-400 block">52g / 90g</strong>
                    </div>
                  </div>
                </div>

                {/* Dietitian Assigned Meals timeline */}
                <div className="space-y-2.5">
                  <span className="text-[10px] font-mono text-gray-500 tracking-wider uppercase block">Refeições Planejadas</span>
                  
                  <div className="space-y-3">
                    {[
                      { id: 'm1', title: 'Refeição 1: Café da Manhã', time: '07:30', desc: '4 Ovos mexidos + 2 fatias de pão integral com creme de ricota light + café preto sem açúcar.', icon: Apple },
                      { id: 'm2', title: 'Refeição 2: Almoço Anabólico', time: '12:30', desc: '200g de arroz branco + 180g de peito de frango grelhado + legumes e salada à vontade.', icon: Apple },
                      { id: 'm3', title: 'Refeição 3: Pré-Treino Especial', time: '17:00', desc: '100g de aveia em flocos + 1 banana grande picada + 30g de Whey Protein Isolado.', icon: Apple },
                      { id: 'm4', title: 'Refeição 4: Jantar / Ceia', time: '21:00', desc: '150g de patinho moído + 150g de batata doce cozida + brócolis cozido no vapor.', icon: Apple }
                    ].map(meal => (
                      <div key={meal.id} className={`p-3.5 rounded-xl border flex gap-3 items-start ${cardBgClass}`}>
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                          <meal.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex justify-between items-center w-full">
                            <strong className="text-xs font-black text-gray-100">{meal.title}</strong>
                            <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">{meal.time}</span>
                          </div>
                          <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{meal.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 3.2: INTERACTIVE NUTRITION IA CHAT */}
            {nutriSubTab === 'chat' && (
              <div className="space-y-4">
                <div className={`p-4 rounded-2xl border ${cardBgClass} flex flex-col h-[400px] justify-between overflow-hidden relative`}>
                  
                  {/* Message stream */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
                    {nutriMessages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                          msg.sender === 'user' 
                            ? 'bg-blue-500 text-white rounded-tr-none' 
                            : 'bg-white/5 border border-white/5 text-gray-200 rounded-tl-none'
                        }`}>
                          {msg.text}
                          <span className="block text-[8px] text-right font-mono text-gray-500 mt-1">{msg.timestamp}</span>
                        </div>
                      </div>
                    ))}
                    {isNutriLoading && (
                      <div className="flex justify-start items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                        <span className="text-[10px] text-gray-500 animate-pulse">Sintetizando valor nutricional ideal...</span>
                      </div>
                    )}
                  </div>

                  {/* Quick-reply chips slider */}
                  <div className="flex gap-1.5 overflow-x-auto py-1.5 border-t border-white/5">
                    {[
                      { l: "Substituir Frango", q: "Como posso substituir o peito de frango por uma proteína vegetal na mesma proporção?" },
                      { l: "Receita Fit Rápida", q: "Me dê uma receita de panqueca de aveia proteica bem fácil e rápida." },
                      { l: "Dieta Econômica", q: "Como montar uma dieta de hipertrofia gastando pouco no mercado?" },
                      { l: "Suplementos Base", q: "Qual o melhor horário para tomar Creatina, Whey e Multivitamínico?" }
                    ].map((item, index) => (
                      <button
                        key={index}
                        onClick={() => handleSendToNutri(item.q)}
                        className="px-2.5 py-1 bg-white/5 border border-white/5 rounded-lg text-[9px] text-gray-400 hover:text-white whitespace-nowrap transition-colors"
                      >
                        {item.l}
                      </button>
                    ))}
                  </div>

                  {/* Send panel */}
                  <div className="flex gap-2 pt-2 border-t border-white/5">
                    <input
                      type="text"
                      placeholder="Tire suas dúvidas nutricionais..."
                      value={nutriInput}
                      onChange={(e) => setNutriInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleSendToNutri(); }}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 text-white"
                    />
                    <button
                      onClick={() => handleSendToNutri()}
                      disabled={!nutriInput.trim() || isNutriLoading}
                      className="px-4 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs rounded-xl disabled:opacity-50 transition-colors"
                    >
                      Mandar
                    </button>
                  </div>

                </div>

                {/* Micro metrics bio-adjuster info helper */}
                <div className={`p-3.5 rounded-xl border ${cardBgClass} flex items-start gap-2.5`}>
                  <Volume2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-[10px] font-black text-gray-100 uppercase">Áudio TTS Integrado</h5>
                    <p className="text-[9px] text-gray-500 leading-normal mt-0.5">As respostas nutricionais são lidas em voz alta por síntese de áudio premium do dispositivo para maior conforto!</p>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 4: WALL & GAMIFIED SOCIAL FEED */}
        {activeTab === 'social' && (
          <div className="space-y-4">
            
            {/* Gamification center: spinning wheel roleta or mystery box toggle */}
            <div className={`p-4 rounded-2xl border ${cardBgClass} space-y-4`}>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <div>
                  <h4 className="text-xs font-black">Giro da Sorte Diário (FitCoins)</h4>
                  <p className="text-[9px] text-gray-500">Tente a sorte e conquiste bônus épicos de XP.</p>
                </div>
                
                <Gift className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>

              {/* Display reward block */}
              {lastReward && (
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10px] font-bold text-center">
                  🎁 Recompensa Ativada: {lastReward.label}!
                </div>
              )}

              {/* Simulated spin wheel trigger */}
              <div className="flex gap-2">
                <button
                  onClick={handleSpinRoletta}
                  disabled={userState.dailySpinUsed || isSpinning}
                  className="flex-1 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold text-[10px] rounded-lg disabled:opacity-50"
                >
                  {isSpinning ? "Girando..." : userState.dailySpinUsed ? "Giro Diário OK ✓" : "Girar Gratuitamente"}
                </button>

                <button
                  onClick={handleOpenMysteryBox}
                  className="flex-1 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-[10px] rounded-lg"
                >
                  Caixa Misteriosa (100 FC)
                </button>
              </div>
            </div>

            {/* Post composer */}
            <div className={`p-4 rounded-2xl border ${cardBgClass}`}>
              <form onSubmit={handlePostSubmit} className="space-y-3">
                <div className="flex gap-2.5">
                  <img src={userState.avatar} alt="Me" className="w-8 h-8 rounded-full object-cover border border-white/10 shrink-0" />
                  <textarea
                    placeholder="Mande uma foto ou motive a galera do box hoje!"
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    rows={1}
                    className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none resize-none pt-1"
                  />
                </div>
                <div className="flex justify-end border-t border-white/5 pt-2">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-blue-500 text-white rounded-lg text-[10px] font-black flex items-center gap-1 uppercase"
                  >
                    <Send className="w-3 h-3" />
                    <span>Mandar</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Competitive gold leagues scoreboard list */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">LIGA OURO - TOP COMENTADO</span>
              
              <div className="space-y-3">
                {socialPosts.map(post => (
                  <div key={post.id} className={`p-4 rounded-xl border ${cardBgClass} space-y-3`}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <img src={post.userAvatar} alt={post.userName} className="w-8 h-8 rounded-full object-cover shrink-0" />
                        <div>
                          <strong className="text-xs font-black block text-gray-100">{post.userName}</strong>
                          <span className="text-[8px] font-mono text-gray-500 block leading-none">{post.userRole} • Unidade Jardins</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-gray-300 leading-relaxed">{post.content}</p>

                    {post.imageUrl && (
                      <div className="rounded-lg overflow-hidden border border-white/5 aspect-video relative max-h-[140px]">
                        <img src={post.imageUrl} alt="post-img" className="w-full h-full object-cover" />
                      </div>
                    )}

                    {/* Action icons bar */}
                    <div className="flex gap-4 border-t border-white/5 pt-2.5 text-[10px] text-gray-400">
                      <button
                        onClick={() => onLikePost(post.id)}
                        className={`flex items-center gap-1 ${post.likes.includes(userState.id) ? 'text-red-500 font-bold' : ''}`}
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>{post.likes.length} Curtidas</span>
                      </button>

                      <button
                        onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                        className="flex items-center gap-1 hover:text-blue-400"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{post.comments.length} Comentários</span>
                      </button>
                    </div>

                    {/* Comments expandable form block */}
                    {activeCommentPostId === post.id && (
                      <div className="space-y-2 bg-black/20 p-2 rounded-xl">
                        <div className="space-y-1.5 max-h-[100px] overflow-y-auto">
                          {post.comments.map(c => (
                            <div key={c.id} className="text-[10px] leading-tight flex gap-1 bg-white/[0.01] p-1.5 rounded">
                              <strong className="text-gray-300">{c.userName}:</strong>
                              <span className="text-gray-400">{c.content}</span>
                            </div>
                          ))}
                        </div>

                        <form onSubmit={(e) => handleCommentSubmit(e, post.id)} className="flex gap-1">
                          <input
                            type="text"
                            placeholder="Comente..."
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            className="flex-1 bg-white/5 text-[10px] rounded px-2 focus:outline-none"
                          />
                          <button type="submit" className="px-2 py-1 bg-blue-500 text-white rounded text-[10px]">OK</button>
                        </form>
                      </div>
                    )}

                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: COACH IA CHAT COMPACTED WITH SPEECH SIMULATOR */}
        {activeTab === 'chat' && (
          <div className="space-y-4">
            
            <div className={`p-4 rounded-2xl border ${cardBgClass} flex flex-col h-[400px] justify-between overflow-hidden relative`}>
              
              {/* Messages viewport panel */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs">
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-blue-500 text-white rounded-tr-none' 
                        : 'bg-white/5 border border-white/5 text-gray-200 rounded-tl-none font-sans'
                    }`}>
                      {msg.text}
                      <span className="block text-[8px] text-right font-mono text-gray-500 mt-1">{msg.timestamp}</span>
                    </div>
                  </div>
                ))}
                {isCoachLoading && (
                  <div className="flex justify-start items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                    <span className="text-[10px] text-gray-500 animate-pulse">Formulando periodização biomecânica...</span>
                  </div>
                )}
              </div>

              {/* Simulated sound waves recording overlay */}
              {isRecordingVoice && (
                <div className="absolute inset-x-0 bottom-16 bg-black/85 p-3 text-center space-y-2 border-t border-blue-500/30">
                  <span className="text-[9px] font-mono text-blue-400 animate-pulse block">GRAVANDO ÁUDIO...</span>
                  <div className="flex justify-center items-center gap-1.5 h-6">
                    {voiceWaveform.map((h, i) => (
                      <span key={i} className="w-1 bg-blue-400 rounded-full animate-pulse" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                  <span className="text-[8px] text-gray-500 block">Fale sua pergunta biomecânica para o Coach</span>
                </div>
              )}

              {/* Preset queries list slider */}
              <div className="flex gap-1.5 overflow-x-auto py-1.5 border-t border-white/5">
                {[
                  { l: "Treino Costas", q: "Me sugira um treino completo para dorsais focando em espessura utilizando halteres e polia." },
                  { l: "Substituto agachamento", q: "Machuquei de leve a patela. Quais exercícios substitutos mais seguros para quadríceps posso fazer?" },
                  { l: "Nutrição ganho", q: "Como bater meus macros de proteína gastando pouco na dieta?" }
                ].map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendToCoach(item.q)}
                    className="px-2.5 py-1 bg-white/5 border border-white/5 rounded-lg text-[9px] text-gray-400 whitespace-nowrap"
                  >
                    {item.l}
                  </button>
                ))}
              </div>

              {/* Voice and Text chat controller inputs */}
              <div className="flex gap-2 pt-2 border-t border-white/5">
                <input
                  type="text"
                  placeholder="Pergunte ao Coach IA..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                
                {/* Voice recording mic trigger */}
                <button
                  onClick={startVoiceRecording}
                  className={`p-2 rounded-xl border transition-all flex items-center justify-center ${
                    isRecordingVoice 
                      ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse' 
                      : 'bg-[#18181f]/40 border-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleSendToCoach()}
                  disabled={!chatInput.trim() && !isRecordingVoice}
                  className="px-3 bg-blue-500 text-white font-bold text-xs rounded-xl"
                >
                  Mandar
                </button>
              </div>

            </div>

            {/* Profile physical metrics adjustment editor */}
            <div className={`p-4 rounded-2xl border ${cardBgClass} space-y-3.5`}>
              <h4 className="text-xs font-black">Regulador Biológico de IA</h4>
              <p className="text-[9px] text-gray-500 leading-tight">Calibre seus dados para a IA readequar suas calorias e volume de treino.</p>
              
              <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                <div>
                  <span className="text-gray-500 block">PESO ATUAL (KG)</span>
                  <input type="number" step="0.5" value={weight} onChange={e => setWeight(parseFloat(e.target.value))} className="w-full bg-white/5 rounded p-1.5 mt-1 focus:outline-none focus:border-blue-500" />
                </div>
                <div>
                  <span className="text-gray-500 block">GORDURA (%)</span>
                  <input type="number" step="0.1" value={bodyFat} onChange={e => setBodyFat(parseFloat(e.target.value))} className="w-full bg-white/5 rounded p-1.5 mt-1 focus:outline-none focus:border-blue-500" />
                </div>
              </div>

              <button
                onClick={handleSaveMetrics}
                className="w-full py-2 bg-blue-500 text-white font-extrabold text-[10px] tracking-widest uppercase rounded-lg"
              >
                Salvar Parâmetros
              </button>
            </div>

          </div>
        )}

      </main>

      {/* 4. IMMERSIVE MOBILE NAVIGATION TAB BAR (Perfect layout alignment for phone screens) */}
      <nav className={`fixed bottom-0 left-0 w-full border-t flex justify-around items-center py-2 z-40 ${
        isLight ? 'bg-white border-gray-100 shadow-md' : 'bg-[#0a0a0c]/90 border-white/5 shadow-xl'
      } backdrop-blur-2xl`}>
        {[
          { id: 'home', label: 'Início', icon: Home },
          { id: 'treino', label: 'Treinos', icon: Dumbbell },
          { id: 'nutri', label: 'Dieta', icon: Apple },
          { id: 'social', label: 'Social', icon: Users },
          { id: 'chat', label: 'Coach IA', icon: Sparkles }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); triggerHaptic('click'); }}
              className="flex flex-col items-center justify-center py-1 px-3.5 rounded-xl relative transition-all active:scale-95"
            >
              <tab.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-blue-500' : 'text-gray-500 hover:text-white'}`} />
              <span className={`text-[9px] mt-0.5 font-black transition-colors ${isActive ? (isLight ? 'text-blue-500' : 'text-white') : 'text-gray-500'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}
