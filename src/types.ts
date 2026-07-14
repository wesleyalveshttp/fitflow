/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'ADMIN_GERAL' | 'ACADEMIA' | 'PROFESSOR' | 'PERSONAL_TRAINER' | 'ALUNO' | 'NUTRICIONISTA' | 'PARCEIRO' | 'VISITANTE';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  gymId: string; // Multi-tenancy reference
  approved?: boolean; // Required for teachers (PROFESSOR) approval flow
  
  // Student metrics
  weight?: number; // kg
  height?: number; // m
  imc?: number;
  bodyFat?: number; // %
  muscleMass?: number; // %
  bodyWater?: number; // %
  target?: string; // "Emagrecimento", "Hipertrofia", "Condicionamento", "Saúde"
  
  // Gamification (Duolingo-style)
  level: number;
  xp: number;
  fitCoins: number;
  streak: number;
  league: 'Bronze' | 'Prata' | 'Ouro' | 'Diamante' | 'Lendário';
  achievements: Achievement[];
  missions: Mission[];
  dailySpinUsed: boolean;
  avatarTitle?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string; // ISO String
}

export interface Mission {
  id: string;
  description: string;
  rewardXP: number;
  rewardCoins: number;
  progress: number; // e.g., 2
  target: number; // e.g., 3
  completed: boolean;
}

export interface Gym {
  id: string;
  name: string;
  location: string;
  plan: 'Starter' | 'Basic' | 'Professional' | 'Business' | 'Enterprise' | 'Pro';
  status: 'Ativo' | 'Pendente' | 'Inativo';
  revenue: number;
  membersCount: number;
  trainersCount: number;
  units: string[];
}

export interface Exercise {
  id: string;
  name: string;
  targetGroup: string; // e.g., "Peito", "Costas", "Pernas", "Ombros", "Braços", "Cardio"
  equipment: string; // e.g., "Halter", "Barra", "Máquina", "Peso Corporal"
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  executionCorrect: string;
  executionIncorrect: string;
  alternatives: string[];
  imageUrl?: string;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: string; // e.g. "12" or "10-12" or "Até a falha"
  load: number; // kg
  completed?: boolean;
  notes?: string;
}

export interface Workout {
  id: string;
  gymId: string;
  studentId: string;
  trainerId: string;
  trainerName: string;
  name: string;
  description: string;
  exercises: WorkoutExercise[];
  createdAt: string;
  lastPerformed?: string;
}

export interface SocialPost {
  id: string;
  gymId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: UserRole;
  content: string;
  imageUrl?: string;
  likes: string[]; // user IDs
  comments: SocialComment[];
  createdAt: string;
}

export interface SocialComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

export interface MarketplaceProduct {
  id: string;
  name: string;
  description: string;
  price: number; // R$
  priceInCoins: number; // FitCoins alternative
  image: string;
  category: 'Suplemento' | 'Vestuário' | 'Equipamento' | 'Consultoria' | 'E-book';
  rating: number;
  vendor: string;
}

export interface ActivityLog {
  id: string;
  studentId: string;
  gymId: string;
  date: string;
  workoutName: string;
  durationMin: number;
  xpEarned: number;
  coinsEarned: number;
  weightLoadedSum: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'coach';
  text: string;
  timestamp: string;
}
