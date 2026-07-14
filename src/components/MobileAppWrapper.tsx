/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, Wifi, WifiOff, RefreshCw, Send, CheckCircle, Bell, 
  Camera, MapPin, Tablet, BookOpen, ChevronRight, Folder, FileCode, 
  Moon, Sun, Award, Info, AlertTriangle, Play, Check, Flame, MessageSquare, Volume2, Sparkles
} from 'lucide-react';

// Create the context for mobile app simulation
export interface SyncItem {
  id: string;
  type: 'COMPLETE_WORKOUT' | 'UPDATE_METRICS' | 'ADD_POST' | 'BUY_PRODUCT';
  timestamp: string;
  data: any;
  label: string;
}

interface MobileAppContextProps {
  isOffline: boolean;
  setIsOffline: (v: boolean) => void;
  offlineQueue: SyncItem[];
  addToQueue: (type: SyncItem['type'], data: any, label: string) => void;
  triggerSync: () => Promise<void>;
  notifications: Array<{ id: string; title: string; body: string; timestamp: string }>;
  triggerNotification: (title: string, body: string) => void;
  triggerHaptic: (type?: 'success' | 'error' | 'click' | 'heavy') => void;
  selectedDevice: 'iphone15' | 'pixel' | 'iphonese' | 'tablet' | 'foldable';
  setSelectedDevice: (v: 'iphone15' | 'pixel' | 'iphonese' | 'tablet' | 'foldable') => void;
  themeMode: 'light' | 'dark';
  setThemeMode: (v: 'light' | 'dark') => void;
  isNfcScanning: boolean;
  setIsNfcScanning: (v: boolean) => void;
  isCameraOpen: boolean;
  setIsCameraOpen: (v: boolean) => void;
  cameraCallback: ((imgUrl: string) => void) | null;
  openCamera: (callback: (imgUrl: string) => void) => void;
  capturedPhotos: string[];
  addCapturedPhoto: (p: string) => void;
  isGpsLocating: boolean;
  setIsGpsLocating: (v: boolean) => void;
  gpsCheckedIn: boolean;
  setGpsCheckedIn: (v: boolean) => void;
  gpsCoordinates: { lat: number; lng: number } | null;
  simulateGpsCheckIn: () => Promise<boolean>;
}

export const MobileAppContext = createContext<MobileAppContextProps | undefined>(undefined);

export const useMobileApp = () => {
  const context = useContext(MobileAppContext);
  if (!context) throw new Error('useMobileApp must be used within a MobileAppProvider');
  return context;
};

interface MobileAppWrapperProps {
  children: React.ReactNode;
  currentRole: string;
  themeMode?: 'light' | 'dark';
  setThemeMode?: (v: 'light' | 'dark') => void;
}

export default function MobileAppWrapper({ 
  children, 
  currentRole,
  themeMode: propThemeMode,
  setThemeMode: propSetThemeMode
}: MobileAppWrapperProps) {
  // Device layout settings
  const [selectedDevice, setSelectedDevice] = useState<'iphone15' | 'pixel' | 'iphonese' | 'tablet' | 'foldable'>('iphone15');
  const [localThemeMode, setLocalThemeMode] = useState<'light' | 'dark'>('dark');

  const themeMode = propThemeMode || localThemeMode;
  const setThemeMode = propSetThemeMode || setLocalThemeMode;
  const [isOffline, setIsOffline] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<SyncItem[]>([]);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string; timestamp: string }>>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Hardware states
  const [isNfcScanning, setIsNfcScanning] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraCallback, setCameraCallback] = useState<((imgUrl: string) => void) | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [isGpsLocating, setIsGpsLocating] = useState(false);
  const [gpsCheckedIn, setGpsCheckedIn] = useState(false);
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  // Architecture Tree Active file
  const [selectedArchFile, setSelectedArchFile] = useState<string>('app/index.tsx');

  // Load offline queue from localStorage on start
  useEffect(() => {
    const saved = localStorage.getItem('fitflow_offline_queue');
    if (saved) {
      try {
        setOfflineQueue(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse offline queue", err);
      }
    }
  }, []);

  // Sync state helper
  const saveQueueToLocalStorage = (queue: SyncItem[]) => {
    setOfflineQueue(queue);
    localStorage.setItem('fitflow_offline_queue', JSON.stringify(queue));
  };

  // Synthesize soft feedback click / haptic beep via Web Audio API
  const triggerHaptic = (type: 'success' | 'error' | 'click' | 'heavy' = 'click') => {
    // 1. Try real device vibration
    if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
      window.navigator.vibrate(type === 'success' ? [30, 50, 30] : type === 'error' ? [100, 50, 100] : type === 'heavy' ? 40 : 15);
    }

    // 2. Synthesize audio feedback for web previewers
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (type === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.06);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.06);
      } else if (type === 'success') {
        [240, 360, 480].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.04);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.2, ctx.currentTime + idx * 0.04 + 0.12);
          gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.04 + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + idx * 0.04);
          osc.stop(ctx.currentTime + idx * 0.04 + 0.12);
        });
      } else if (type === 'error') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(55, ctx.currentTime + 0.22);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      } else if (type === 'heavy') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(80, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      }
    } catch (e) {
      // Audio context might be blocked on first load, degrade gracefully
    }
  };

  // Append a transaction to the offline synchronization queue
  const addToQueue = (type: SyncItem['type'], data: any, label: string) => {
    const newItem: SyncItem = {
      id: `sync-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type,
      timestamp: new Date().toLocaleTimeString(),
      data,
      label
    };
    const updated = [...offlineQueue, newItem];
    saveQueueToLocalStorage(updated);
    triggerNotification('Offline-First Actived 💾', `Ação "${label}" salva localmente na fila offline.`);
    triggerHaptic('heavy');
  };

  // Sync queue back online
  const triggerSync = async () => {
    if (offlineQueue.length === 0 || isSyncing) return;
    setIsSyncing(true);
    triggerHaptic('click');

    // Simulate real database processing delays per queued item
    for (let i = 0; i < offlineQueue.length; i++) {
      const item = offlineQueue[i];
      // Simulate endpoint request depending on task
      try {
        let endpoint = '/api/state';
        let body: any = {};
        if (item.type === 'COMPLETE_WORKOUT') {
          endpoint = `/api/workouts/${item.data.workoutId}/complete`;
          body = { durationMin: item.data.durationMin, studentId: item.data.studentId };
        } else if (item.type === 'UPDATE_METRICS') {
          endpoint = `/api/users/user-aluno-1`; // Target default student
          body = { metrics: item.data };
        } else if (item.type === 'ADD_POST') {
          endpoint = `/api/social/posts`;
          body = { userId: item.data.userId, content: item.data.content, imageUrl: item.data.imageUrl };
        } else if (item.type === 'BUY_PRODUCT') {
          endpoint = `/api/marketplace/buy`;
          body = { userId: item.data.userId, productId: item.data.productId, useCoins: item.data.useCoins };
        }

        await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
      } catch (err) {
        console.warn("Failed to synchronize item back online:", item, err);
      }
      // Stagger
      await new Promise(resolve => setTimeout(resolve, 600));
    }

    // Refresh parents page state
    try {
      // Force trigger state reload on app window
      if ((window as any).fitFlowFetchState) {
        await (window as any).fitFlowFetchState();
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.warn("Refetch error during synchronization", err);
    }

    // Done syncing
    setIsSyncing(false);
    saveQueueToLocalStorage([]);
    triggerNotification('Sincronização Concluída ✓', `Todos os ${offlineQueue.length} registros offline foram integrados ao ecossistema!`);
    triggerHaptic('success');
  };

  // Push notifications generator helper
  const triggerNotification = (title: string, body: string) => {
    const id = `notif-${Date.now()}`;
    const newNotif = { id, title, body, timestamp: new Date().toLocaleTimeString() };
    setNotifications(prev => [newNotif, ...prev]);
    triggerHaptic('click');

    // Clear alert after 4.5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4500);
  };

  // Camera capture photo trigger helper
  const openCamera = (callback: (imgUrl: string) => void) => {
    setCameraCallback(() => callback);
    setIsCameraOpen(true);
    triggerHaptic('click');
  };

  // GPS Simulating Coordinates locator
  const simulateGpsCheckIn = async () => {
    setIsGpsLocating(true);
    triggerHaptic('heavy');
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Choose Sao Paulo coordinates near premium gym
    setGpsCoordinates({ lat: -23.5615, lng: -46.6623 });
    setGpsCheckedIn(true);
    setIsGpsLocating(false);
    triggerHaptic('success');
    triggerNotification('Check-In GPS Concluído!', 'Localizado com sucesso na Unidade Jardins da rede FitFlow Premium.');
    return true;
  };

  // Simulate NFC tags connection
  const simulateNfcCheckIn = async () => {
    setIsNfcScanning(true);
    triggerHaptic('heavy');
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsNfcScanning(false);
    triggerHaptic('success');
    triggerNotification('Tag NFC Conectada ✓', 'Dispositivo detectou receptor NFC no portão principal da FitFlow. Acesso Liberado!');
    return true;
  };

  // Clean single notification item
  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Architecture files list index definition
  const expoArchitectureFiles: Record<string, { desc: string; title: string; code: string }> = {
    'app/index.tsx': {
      title: 'app/index.tsx (Entry route with Splash & Auth guards)',
      desc: 'Expo Router entry point that controls auto-login with Expo Secure Store and biometrics token checking, then routes to onboarding or tab dashboard.',
      code: `import React, { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/useAuth';
import * as SecureStore from 'expo-secure-store';

export default function IndexRoute() {
  const { token, checkBiometrics, isOffline } = useAuthStore();

  useEffect(() => {
    async function loadSession() {
      const savedToken = await SecureStore.getItemAsync('fitflow_user_jwt');
      if (savedToken) {
        // Authenticate via FaceID if enabled
        const bioResult = await checkBiometrics();
        if (bioResult.success) {
          useAuthStore.setState({ token: savedToken });
        }
      }
    }
    loadSession();
  }, []);

  return token ? <Redirect href="/(tabs)/home" /> : <Redirect href="/auth/login" />;
}`
    },
    'app/(tabs)/home.tsx': {
      title: 'app/(tabs)/home.tsx (Highly animated React Native Dashboard)',
      desc: 'Main mobile app screen integrating gamified widgets, Reanimated micro-interactions, streak flame, levels progression bar, and daily missions.',
      code: `import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { Flame, Trophy, Coins } from 'lucide-react-native';
import { StreakWidget, MissionWidget } from '../../components';

export default function TabHomeScreen() {
  return (
    <ScrollView style={styles.container}>
      <Animated.View entering={FadeInUp.delay(100)} layout={Layout.springify()}>
        <Text style={styles.title}>Olá, Wesley Alves 👋</Text>
        <Text style={styles.subtitle}>Liga Ouro • 6 Dias Seguidos</Text>
      </Animated.View>
      
      {/* Real-time gamified widgets */}
      <StreakWidget days={6} />
      <MissionWidget />
    </ScrollView>
  );
}`
    },
    'services/offline.ts': {
      title: 'services/offline.ts (Optimistic offline persistence & sync engine)',
      desc: 'Manages local storage databases (such as SQLite or AsyncStorage) to enable complete training logs offline and trigger push synchronizations when internet drops.',
      code: `import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

export const QUEUE_KEY = '@fitflow_sync_queue';

export async function queueOfflineTransaction(action: string, payload: any) {
  const savedQueue = await AsyncStorage.getItem(QUEUE_KEY);
  const queue = savedQueue ? JSON.parse(savedQueue) : [];
  
  queue.push({
    id: \`tx-\${Date.now()}\`,
    action,
    payload,
    timestamp: new Date().toISOString()
  });
  
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function processSyncQueue() {
  const isConnected = (await NetInfo.fetch()).isConnected;
  if (!isConnected) return;

  const savedQueue = await AsyncStorage.getItem(QUEUE_KEY);
  if (!savedQueue) return;
  const queue = JSON.parse(savedQueue);

  for (const item of queue) {
    await fetch(\`https://api.fitflow.app\${item.action}\`, {
      method: 'POST',
      body: JSON.stringify(item.payload)
    });
  }

  await AsyncStorage.removeItem(QUEUE_KEY);
}`
    },
    'store/useAuth.ts': {
      title: 'store/useAuth.ts (State management with Zustand & Local persistence)',
      desc: 'Stores the student profile details, FitCoins budget, active levels metrics, and caches exercise lists locally so training can be run without connection.',
      code: `import { create } from 'zustand';
import * as LocalAuthentication from 'expo-local-authentication';

interface AuthState {
  user: any;
  token: string | null;
  isBiometricsConfigured: boolean;
  loginWithBiometrics: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isBiometricsConfigured: true,
  loginWithBiometrics: async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    
    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Confirme sua Biometria para o FitFlow',
        fallbackLabel: 'Usar senha padrão'
      });
      return result.success;
    }
    return false;
  }
}));`
    },
    'package.json': {
      title: 'package.json (Official SaaS app standard native dependencies)',
      desc: 'Official dependencies file optimized for Expo SDK 51+, featuring React Query, NativeWind, Reanimated, Victory charts, Haptics feedback and Expo Camera.',
      code: `{
  "name": "fitflow-mobile",
  "version": "1.0.0",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios"
  },
  "dependencies": {
    "expo": "~51.0.0",
    "expo-router": "~3.5.0",
    "react-native-reanimated": "~3.10.0",
    "react-native-gesture-handler": "~2.16.0",
    "lucide-react-native": "^0.395.0",
    "zustand": "^4.5.2",
    "@tanstack/react-query": "^5.28.0",
    "nativewind": "^2.0.11",
    "expo-secure-store": "~13.0.0",
    "expo-haptics": "~13.0.0",
    "victory-native": "^36.6.0"
  }
}`
    }
  };

  // Filter viewport styles based on selected device shell
  const getDeviceStyle = () => {
    return { width: '100%', height: '100%', borderRadius: '0px' };
  };

  // Global state binding
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).fitFlowTriggerSync = triggerSync;
    }
  }, [offlineQueue]);

  return (
    <MobileAppContext.Provider value={{
      isOffline,
      setIsOffline,
      offlineQueue,
      addToQueue,
      triggerSync,
      notifications,
      triggerNotification,
      triggerHaptic,
      selectedDevice,
      setSelectedDevice,
      themeMode,
      setThemeMode,
      isNfcScanning,
      setIsNfcScanning,
      isCameraOpen,
      setIsCameraOpen,
      cameraCallback,
      openCamera,
      capturedPhotos,
      addCapturedPhoto: (p) => setCapturedPhotos(prev => [p, ...prev]),
      isGpsLocating,
      setIsGpsLocating,
      gpsCheckedIn,
      setGpsCheckedIn,
      gpsCoordinates,
      simulateGpsCheckIn
    }}>
      <div className={`relative min-h-screen w-full flex flex-col font-sans overflow-x-hidden ${
        themeMode === 'light' ? 'bg-[#f4f4f6] text-[#070708]' : 'bg-[#070708] text-white'
      }`}>
        
        {/* Floating Active Notifications banner popping down */}
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4 space-y-2 pointer-events-none">
          <AnimatePresence>
            {notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: -50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-black/95 border border-white/10 rounded-2xl p-3.5 flex items-start gap-3 shadow-[0_15px_40px_-5px_rgba(0,0,0,0.8)] backdrop-blur-xl pointer-events-auto"
              >
                <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                  <Bell className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <strong className="text-xs font-bold text-white font-sans">{notif.title}</strong>
                    <span className="text-[8px] font-mono text-gray-500">{notif.timestamp}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">{notif.body}</p>
                </div>
                <button
                  onClick={() => clearNotification(notif.id)}
                  className="text-[9px] font-bold text-gray-500 hover:text-white uppercase tracking-wider pl-1 font-mono"
                >
                  Ok
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Simulated NFC Tag overlay checking in */}
        <AnimatePresence>
          {isNfcScanning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center"
            >
              <div className="w-24 h-24 rounded-full border-4 border-dashed border-blue-500 flex items-center justify-center animate-spin text-blue-400 mb-4">
                <Award className="w-10 h-10 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold">APROXIME O CELULAR DO LEITOR</h3>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">Simulando varredura por radiofrequência da tag NFC de acesso rápido...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Camera Viewfinder simulated overlay */}
        <AnimatePresence>
          {isCameraOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-50 flex flex-col justify-between"
            >
              {/* Camera Top bar */}
              <div className="p-4 flex justify-between items-center bg-black/40 backdrop-blur-md">
                <span className="text-[10px] font-mono tracking-widest text-red-500 animate-pulse uppercase">● REC LIVE 1080p</span>
                <button
                  onClick={() => { setIsCameraOpen(false); setCameraCallback(null); }}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs"
                >
                  Fechar
                </button>
              </div>

              {/* Laser scan effect or live video */}
              <div className="flex-1 relative flex items-center justify-center bg-[#15151c]">
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-dashed border-blue-500/40 rounded-xl flex items-center justify-center">
                  <div className="w-40 h-40 border border-blue-500/20 rounded-lg flex items-center justify-center">
                    <Camera className="w-10 h-10 text-gray-600 animate-pulse" />
                  </div>
                </div>
                {/* Neon laser line sweep */}
                <div className="absolute left-0 right-0 h-1 bg-blue-500 shadow-[0_0_15px_#3b82f6] animate-bounce" />
              </div>

              {/* Camera Trigger block */}
              <div className="p-6 bg-black/80 flex justify-around items-center">
                <button
                  onClick={() => {
                    const options = [
                      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=500',
                      'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&q=80&w=500',
                      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=500',
                      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=500'
                    ];
                    const selectedPhoto = options[Math.floor(Math.random() * options.length)];
                    triggerHaptic('heavy');
                    
                    if (cameraCallback) {
                      cameraCallback(selectedPhoto);
                    }
                    setCapturedPhotos(prev => [selectedPhoto, ...prev]);
                    setIsCameraOpen(false);
                    setCameraCallback(null);
                    triggerNotification('Foto Registrada!', 'Nova imagem de evolução anexada aos seus arquivos locais.');
                  }}
                  className="w-16 h-16 rounded-full border-4 border-white bg-red-600 hover:bg-red-500 flex items-center justify-center transition-all cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-white border border-black/10" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Outer full-screen container with full viewport children */}
        <div className="flex-1 flex flex-col relative w-full h-full min-h-screen">
          {children}
        </div>

      </div>
    </MobileAppContext.Provider>
  );
}
