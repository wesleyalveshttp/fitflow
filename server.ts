/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import Stripe from "stripe";

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARN: GEMINI_API_KEY environment variable is not set. Coach IA will operate in simulator mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// IN-MEMORY STRIPE CONFIGURATION & STATE (for live and custom API gateway setups)
interface StripeConfig {
  customSecretKey: string;
  customPublishableKey: string;
  isLiveMode: boolean;
  webhookSecret: string;
  connectedAt: string | null;
}

let stripeConfig: StripeConfig = {
  customSecretKey: "",
  customPublishableKey: "",
  isLiveMode: false,
  webhookSecret: "",
  connectedAt: null,
};

interface PixConfig {
  key: string;
  name: string;
  city: string;
}

let pixConfig: PixConfig = {
  key: "83999564654",
  name: "Ruth Henrique Feitosa",
  city: "Sao Paulo",
};

let stripeClient: Stripe | null = null;

function getStripeClient(): Stripe | null {
  // Prefer the user's dynamic custom key configured via settings UI, then fallback to environment variable
  const key = stripeConfig.customSecretKey || process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return null;
  }
  // If the secret key has changed, reset the cached client
  if (stripeClient && (stripeClient as any)._apiKey !== key) {
    stripeClient = null;
  }
  if (!stripeClient) {
    stripeClient = new Stripe(key, {
      apiVersion: "2025-01-27.accredited" as any,
    });
    // Store key on client for dirty-checking
    (stripeClient as any)._apiKey = key;
  }
  return stripeClient;
}

// IN-MEMORY DATABASE STATE (SaaS Multi-Tenant Simulation)

let gyms = [
  {
    id: "gym-1",
    name: "FitFlow Premium - Unidade Jardins",
    location: "São Paulo, SP",
    plan: "Pro" as const,
    status: "Ativo" as const,
    revenue: 45200,
    membersCount: 384,
    trainersCount: 12,
    units: ["Unidade Jardins", "Unidade Paulista", "Unidade Itaim"]
  },
  {
    id: "gym-2",
    name: "Iron Cave Gym - Multi-Tenant",
    location: "Rio de Janeiro, RJ",
    plan: "Basic" as const,
    status: "Ativo" as const,
    revenue: 18900,
    membersCount: 152,
    trainersCount: 4,
    units: ["Unidade Copacabana"]
  }
];

let users = [
  {
    id: "user-aluno-1",
    name: "Wesley Alves",
    email: "wesleypmalves@gmail.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    role: "ALUNO" as const,
    gymId: "gym-1",
    approved: true,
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
    achievements: [
      { id: "ach-1", title: "Foco Total", description: "Completou 5 dias de treinos seguidos", icon: "Flame", unlockedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: "ach-2", title: "Ramon Dino Jr", description: "Ergueu mais de 100kg acumulados", icon: "Dumbbell", unlockedAt: new Date(Date.now() - 86400000 * 10).toISOString() },
      { id: "ach-3", title: "Sócio do Coach", description: "Fez 5 perguntas para o Coach IA", icon: "Sparkles", unlockedAt: new Date().toISOString() }
    ],
    missions: [
      { id: "m-1", description: "Treinar hoje no seu plano principal", rewardXP: 100, rewardCoins: 25, progress: 0, target: 1, completed: false },
      { id: "m-2", description: "Registrar cargas em pelo menos 3 exercícios", rewardXP: 150, rewardCoins: 40, progress: 1, target: 3, completed: false },
      { id: "m-3", description: "Interagir no Feed Social (dar like ou comentar)", rewardXP: 50, rewardCoins: 15, progress: 0, target: 1, completed: false }
    ],
    dailySpinUsed: false,
    avatarTitle: "Guerreiro de Ferro"
  },
  {
    id: "user-professor-1",
    name: "Felipe 'Iron' Silva",
    email: "felipe.personal@fitflow.app",
    avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150",
    role: "PROFESSOR" as const,
    gymId: "gym-1",
    approved: true,
    level: 15,
    xp: 9400,
    fitCoins: 2200,
    streak: 42,
    league: "Lendário" as const,
    achievements: [],
    missions: [],
    dailySpinUsed: false
  },
  {
    id: "user-professor-pending-1",
    name: "Carlos Oliveira",
    email: "carlos.personal@fitflow.app",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150",
    role: "PROFESSOR" as const,
    gymId: "gym-1",
    approved: false, // Awaiting gym owner approval!
    level: 5,
    xp: 1200,
    fitCoins: 150,
    streak: 0,
    league: "Bronze" as const,
    achievements: [],
    missions: [],
    dailySpinUsed: false
  },
  {
    id: "user-admin-1",
    name: "Mariana Santos",
    email: "mariana.owner@fitflow.app",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150",
    role: "ACADEMIA" as const,
    gymId: "gym-1",
    level: 1,
    xp: 0,
    fitCoins: 0,
    streak: 0,
    league: "Bronze" as const,
    achievements: [],
    missions: [],
    dailySpinUsed: false
  }
];

let workouts = [
  {
    id: "work-1",
    gymId: "gym-1",
    studentId: "user-aluno-1",
    trainerId: "user-professor-1",
    trainerName: "Prof. Felipe Silva",
    name: "Treino A - Peito, Ombro & Tríceps",
    description: "Foco em hipertrofia do peitoral superior e deltoides laterais, com ênfase em sobrecarga progressiva.",
    exercises: [
      { id: "we-1", exerciseId: "ex-peito-supino-reto", exerciseName: "Supino Reto com Barra", sets: 4, reps: "8-10", load: 70, completed: false, notes: "Focar em descer controladamente" },
      { id: "we-2", exerciseId: "ex-peito-supino-inclinado", exerciseName: "Supino Inclinado com Halteres", sets: 4, reps: "10-12", load: 24, completed: false, notes: "Banco a 30 graus" },
      { id: "we-3", exerciseId: "ex-ombros-desenvolvimento-halteres", exerciseName: "Desenvolvimento de Ombros com Halteres", sets: 3, reps: "10", load: 18, completed: false, notes: "Cotovelos levemente para frente" },
      { id: "we-4", exerciseId: "ex-ombros-elevacao-lateral", exerciseName: "Elevação Lateral com Halteres", sets: 4, reps: "12-15", load: 10, completed: false, notes: "Manter postura firme" },
      { id: "we-5", exerciseId: "ex-bracos-triceps-corda", exerciseName: "Tríceps Pulley com Corda", sets: 3, reps: "12", load: 25, completed: false, notes: "Pico de contração de 1s embaixo" }
    ],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    lastPerformed: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "work-2",
    gymId: "gym-1",
    studentId: "user-aluno-1",
    trainerId: "user-professor-1",
    trainerName: "Prof. Felipe Silva",
    name: "Treino B - Dorsais & Bíceps",
    description: "Êfase em largura de costas e pico do bíceps.",
    exercises: [
      { id: "we-6", exerciseId: "ex-costas-puxada-frente", exerciseName: "Puxada Pulley Frente", sets: 4, reps: "10-12", load: 60, completed: false, notes: "Alongar bem as dorsais" },
      { id: "we-7", exerciseId: "ex-costas-remada-baixa", exerciseName: "Remada Baixa Sentada no Cabo", sets: 3, reps: "10", load: 50, completed: false, notes: "Contrair as escápulas" },
      { id: "we-8", exerciseId: "ex-pernas-stiff", exerciseName: "Stiff com Halteres ou Barra", sets: 4, reps: "10", load: 40, completed: false, notes: "Alongamento dos isquiotibiais" },
      { id: "we-9", exerciseId: "ex-bracos-rosca-direta", exerciseName: "Rosca Direta com Barra W", sets: 4, reps: "10-12", load: 26, completed: false, notes: "Evitar usar embalo" }
    ],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    lastPerformed: new Date(Date.now() - 86400000 * 1).toISOString()
  }
];

let socialPosts = [
  {
    id: "post-1",
    gymId: "gym-1",
    userId: "user-professor-1",
    userName: "Felipe 'Iron' Silva",
    userAvatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150",
    userRole: "PROFESSOR" as const,
    content: "Grande evolução do Wesley Alves na Unidade Jardins! Cargas subindo no supino reto e postura impecável. Essa é a essência do FitFlow: consistência sobre intensidade! Rumo aos objetivos! 🚀🔥 #FitFlowFamily #GymLife",
    imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800",
    likes: ["user-aluno-1"],
    comments: [
      {
        id: "com-1",
        userId: "user-aluno-1",
        userName: "Wesley Alves",
        userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
        content: "Valeu demais pelo suporte mestre! A periodização do Coach IA ajudou muito também no planejamento!",
        createdAt: new Date(Date.now() - 12000000).toISOString()
      }
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "post-2",
    gymId: "gym-1",
    userId: "user-aluno-1",
    userName: "Wesley Alves",
    userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
    userRole: "ALUNO" as const,
    content: "Treino de hoje finalizado! Ganhei 125 XP e comprei aquela camiseta de treino irada com meus FitCoins na loja! Foco total na Liga Ouro essa semana! 🏋️‍♂️💪",
    likes: [],
    comments: [],
    createdAt: new Date(Date.now() - 18000000).toISOString()
  }
];

let activityLogs = [
  {
    id: "log-1",
    studentId: "user-aluno-1",
    gymId: "gym-1",
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    workoutName: "Treino A - Peito, Ombro & Tríceps",
    durationMin: 55,
    xpEarned: 100,
    coinsEarned: 25,
    weightLoadedSum: 2420
  },
  {
    id: "log-2",
    studentId: "user-aluno-1",
    gymId: "gym-1",
    date: new Date(Date.now() - 86400000 * 1).toISOString(),
    workoutName: "Treino B - Dorsais & Bíceps",
    durationMin: 48,
    xpEarned: 100,
    coinsEarned: 25,
    weightLoadedSum: 1940
  }
];

// Marketplace Products Catalog
const marketplaceProducts = [
  {
    id: "prod-1",
    name: "Whey Protein Isolado (900g)",
    description: "Whey protein ultra puro com 26g de proteína por dose, zero lactose e baixo carboidrato. Sabor Chocolate Gourmet.",
    price: 189.90,
    priceInCoins: 600,
    image: "https://images.unsplash.com/photo-1579758629938-03607ccdbaba?auto=format&fit=crop&q=80&w=300",
    category: "Suplemento" as const,
    rating: 4.9,
    vendor: "FitFlow Official"
  },
  {
    id: "prod-2",
    name: "Camiseta Premium Gymshark",
    description: "Modelagem slim fit, tecido respirável de alta tecnologia antiodor. Ideal para treinos de alta intensidade.",
    price: 129.00,
    priceInCoins: 400,
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=300",
    category: "Vestuário" as const,
    rating: 4.8,
    vendor: "Gymshark Partner"
  },
  {
    id: "prod-3",
    name: "Cinto Lombar em Couro Profissional",
    description: "Suporte lombar extra resistente de 10cm com fivela de dente duplo em aço. Máxima estabilidade para agachamento e terra.",
    price: 149.90,
    priceInCoins: 500,
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=300",
    category: "Equipamento" as const,
    rating: 4.7,
    vendor: "Tesla Strength"
  },
  {
    id: "prod-4",
    name: "Consultoria FitFlow VIP 1 Mês",
    description: "Periodização personalizada de treinos, ajuste semanal de cargas e suporte diário via chat direto com o mestre Felipe Silva.",
    price: 249.00,
    priceInCoins: 800,
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=300",
    category: "Consultoria" as const,
    rating: 5.0,
    vendor: "Prof. Felipe Silva"
  },
  {
    id: "prod-5",
    name: "E-book: O Guia Definitivo da Hipertrofia",
    description: "Métodos de treino avançados, estratégias nutricionais, controle de platôs e segredos científicos para maximizar a massa magra.",
    price: 39.90,
    priceInCoins: 120,
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300",
    category: "E-book" as const,
    rating: 4.9,
    vendor: "FitFlow Science"
  }
];

// API ROUTE DEFINITIONS

// Get complete current state (highly useful for instant client side syncing)
app.get("/api/state", (req, res) => {
  res.json({
    gyms,
    users,
    workouts,
    socialPosts,
    activityLogs,
    products: marketplaceProducts
  });
});

// Update Gym info
app.put("/api/gyms/:id", (req, res) => {
  const { id } = req.params;
  const gymIdx = gyms.findIndex(g => g.id === id);
  if (gymIdx > -1) {
    gyms[gymIdx] = { ...gyms[gymIdx], ...req.body };
    return res.json(gyms[gymIdx]);
  }
  res.status(404).json({ error: "Gym not found" });
});

// Create new Gym Tenant
app.post("/api/gyms", (req, res) => {
  const { name, location, plan } = req.body;
  const newGym = {
    id: `gym-${Date.now()}`,
    name,
    location,
    plan: plan || 'Pro',
    status: 'Ativo' as const,
    revenue: plan === 'Enterprise' ? 2500 : plan === 'Pro' ? 1200 : 500,
    membersCount: 0,
    trainersCount: 0,
    units: [name]
  };
  gyms.push(newGym);
  res.status(201).json(newGym);
});

// Register custom student or update metrics
app.put("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const userIdx = users.findIndex(u => u.id === id);
  
  if (req.body.role === 'ACADEMIA') {
    const gymId = req.body.gymId || `gym-${Date.now()}`;
    const gymExists = gyms.some(g => g.id === gymId);
    if (!gymExists) {
      const newGym = {
        id: gymId,
        name: req.body.gymName || "Nova Academia",
        location: req.body.gymLocation || "Localização Não Informada",
        plan: "Starter" as const,
        status: "Pendente" as const, // Starts as Pendente until paid!
        revenue: 0,
        membersCount: 0,
        trainersCount: 0,
        units: [req.body.gymName || "Unidade Principal"]
      };
      gyms.push(newGym as any);
    }
  }

  if (userIdx > -1) {
    users[userIdx] = { ...users[userIdx], ...req.body };
    return res.json(users[userIdx]);
  } else {
    // If not found, create and insert new user (supporting real registration)
    const newUser = { id, ...req.body };
    users.push(newUser as any);
    return res.json(newUser);
  }
});

// Delete user (e.g. Reject pending registration)
app.delete("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const userIdx = users.findIndex(u => u.id === id);
  if (userIdx > -1) {
    const deletedUser = users.splice(userIdx, 1)[0];
    return res.json({ success: true, deleted: deletedUser });
  }
  res.status(404).json({ error: "User not found" });
});


// Create new workout
app.post("/api/workouts", (req, res) => {
  const newWorkout = {
    id: `work-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...req.body
  };
  workouts.push(newWorkout);
  res.status(201).json(newWorkout);
});

// Edit existing workout
app.put("/api/workouts/:id", (req, res) => {
  const { id } = req.params;
  const workoutIdx = workouts.findIndex(w => w.id === id);
  if (workoutIdx > -1) {
    workouts[workoutIdx] = { ...workouts[workoutIdx], ...req.body };
    return res.json(workouts[workoutIdx]);
  }
  res.status(404).json({ error: "Workout not found" });
});

// Duplicate workout (Professores can assign template to other students)
app.post("/api/workouts/:id/duplicate", (req, res) => {
  const { id } = req.params;
  const workout = workouts.find(w => w.id === id);
  if (!workout) {
    return res.status(404).json({ error: "Workout not found" });
  }
  const duplicated = {
    ...workout,
    id: `work-dup-${Date.now()}`,
    name: `${workout.name} (Cópia)`,
    createdAt: new Date().toISOString()
  };
  workouts.push(duplicated);
  res.status(201).json(duplicated);
});

// Delete workout
app.delete("/api/workouts/:id", (req, res) => {
  const { id } = req.params;
  const initialLen = workouts.length;
  workouts = workouts.filter(w => w.id !== id);
  if (workouts.length < initialLen) {
    return res.json({ success: true });
  }
  res.status(404).json({ error: "Workout not found" });
});

// Complete Workout: Gaining XP, FitCoins, updates Streak, marks missions
app.post("/api/workouts/:id/complete", (req, res) => {
  const { id } = req.params;
  const { durationMin, studentId, notes } = req.body;
  
  const workout = workouts.find(w => w.id === id);
  if (!workout) {
    return res.status(404).json({ error: "Workout not found" });
  }
  
  const user = users.find(u => u.id === studentId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  // Calculate loaded weight sum
  let weightLoadedSum = 0;
  workout.exercises.forEach(ex => {
    const sets = ex.sets || 4;
    const repsVal = parseInt(ex.reps) || 10;
    const load = ex.load || 10;
    weightLoadedSum += sets * repsVal * load;
  });

  // Base rewards
  const xpEarned = 100;
  const coinsEarned = 25;

  // Update user stats
  user.xp += xpEarned;
  user.fitCoins += coinsEarned;
  user.streak += 1;
  workout.lastPerformed = new Date().toISOString();

  // Handle Level Up (Every 500 XP)
  const targetLevel = Math.floor(user.xp / 500) + 1;
  const leveledUp = targetLevel > user.level;
  if (leveledUp) {
    user.level = targetLevel;
  }

  // Create activity log
  const newLog = {
    id: `log-${Date.now()}`,
    studentId: user.id,
    gymId: user.gymId,
    date: new Date().toISOString(),
    workoutName: workout.name,
    durationMin: durationMin || 50,
    xpEarned,
    coinsEarned,
    weightLoadedSum
  };
  activityLogs.push(newLog);

  // Update relevant missions
  user.missions.forEach(m => {
    // Mission 1: Treinar hoje
    if (m.id === "m-1" && !m.completed) {
      m.progress = 1;
      m.completed = true;
      user.xp += m.rewardXP;
      user.fitCoins += m.rewardCoins;
    }
    // Mission 2: Registrar cargas
    if (m.id === "m-2" && !m.completed) {
      m.progress = m.target; // Force complete for this demo interaction
      m.completed = true;
      user.xp += m.rewardXP;
      user.fitCoins += m.rewardCoins;
    }
  });

  res.json({
    success: true,
    leveledUp,
    xpEarned,
    coinsEarned,
    weightLoadedSum,
    newUserState: user,
    newLog
  });
});

// SOCIAL SYSTEM ENDPOINTS
app.post("/api/social/posts", (req, res) => {
  const { userId, content, imageUrl } = req.body;
  const author = users.find(u => u.id === userId);
  if (!author) {
    return res.status(404).json({ error: "User not found" });
  }

  const newPost = {
    id: `post-${Date.now()}`,
    gymId: author.gymId,
    userId: author.id,
    userName: author.name,
    userAvatar: author.avatar,
    userRole: author.role,
    content,
    imageUrl,
    likes: [],
    comments: [],
    createdAt: new Date().toISOString()
  };
  socialPosts.unshift(newPost as any);

  // Reward XP for posting to social community
  author.xp += 20;
  res.status(201).json({ post: newPost, authorXP: author.xp });
});

// Like/Unlike Social Post
app.post("/api/social/posts/:id/like", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  const post = socialPosts.find(p => p.id === id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const index = post.likes.indexOf(userId);
  if (index > -1) {
    post.likes.splice(index, 1); // Unlike
  } else {
    post.likes.push(userId); // Like
    // Update daily mission progress if student liked a post
    const author = users.find(u => u.id === userId);
    if (author) {
      author.missions.forEach(m => {
        if (m.id === "m-3" && !m.completed) {
          m.progress = 1;
          m.completed = true;
          author.xp += m.rewardXP;
          author.fitCoins += m.rewardCoins;
        }
      });
    }
  }
  res.json({ likes: post.likes, users });
});

// Comment on Social Post
app.post("/api/social/posts/:id/comment", (req, res) => {
  const { id } = req.params;
  const { userId, content } = req.body;
  const post = socialPosts.find(p => p.id === id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const commentator = users.find(u => u.id === userId);
  if (!commentator) {
    return res.status(404).json({ error: "Commenter not found" });
  }

  const newComment = {
    id: `com-${Date.now()}`,
    userId: commentator.id,
    userName: commentator.name,
    userAvatar: commentator.avatar,
    content,
    createdAt: new Date().toISOString()
  };
  post.comments.push(newComment);

  // Trigger mission completion if commenting
  commentator.missions.forEach(m => {
    if (m.id === "m-3" && !m.completed) {
      m.progress = 1;
      m.completed = true;
      commentator.xp += m.rewardXP;
      commentator.fitCoins += m.rewardCoins;
    }
  });

  res.status(201).json({ comments: post.comments, users });
});

// MARKETPLACE - BUY PRODUCT
app.post("/api/marketplace/buy", (req, res) => {
  const { userId, productId, useCoins } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const product = marketplaceProducts.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (useCoins) {
    if (user.fitCoins < product.priceInCoins) {
      return res.status(400).json({ error: "Saldo de FitCoins insuficiente para resgate." });
    }
    user.fitCoins -= product.priceInCoins;
  } else {
    // Real money simulation
    // Award small loyalty cash coins on purchase with card
    user.fitCoins += Math.round(product.price * 0.5);
  }

  // Create social notification/feed item for premium gamification feel
  const newPost = {
    id: `post-purchase-${Date.now()}`,
    gymId: user.gymId,
    userId: user.id,
    userName: user.name,
    userAvatar: user.avatar,
    userRole: user.role,
    content: `Acabei de resgatar o prêmio premium: "${product.name}" na FitStore utilizando meus FitCoins! 🏆🔥 A recompensa do esforço diário é real!`,
    imageUrl: product.image,
    likes: [],
    comments: [],
    createdAt: new Date().toISOString()
  };
  socialPosts.unshift(newPost as any);

  res.json({
    success: true,
    user,
    message: useCoins 
      ? `Resgate concluído! Foram deduzidos ${product.priceInCoins} FitCoins.`
      : `Compra efetuada com sucesso via Cartão (Stripe Simulado)! Você recebeu R$ ${product.price} em itens e ganhou cashback de FitCoins!`
  });
});

// GAMIFICATION: ROLETTA DIÁRIA (DAILY SPIN)
app.post("/api/gamification/spin", (req, res) => {
  const { userId } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (user.dailySpinUsed) {
    return res.status(400).json({ error: "Você já realizou seu giro diário hoje! Volte amanhã." });
  }

  const rewards = [
    { type: "XP", amount: 50, label: "+50 XP" },
    { type: "XP", amount: 100, label: "+100 XP" },
    { type: "COINS", amount: 20, label: "+20 FitCoins" },
    { type: "COINS", amount: 50, label: "+50 FitCoins" },
    { type: "COINS", amount: 100, label: "+100 FitCoins" },
    { type: "TITLE", amount: 0, label: "Título: 'Mutante da Madrugada'" },
    { type: "XP", amount: 150, label: "+150 XP RARO!" },
    { type: "STREAK", amount: 1, label: "Protetor de Streak (+1 Dia)" }
  ];

  // Random spin
  const randomIndex = Math.floor(Math.random() * rewards.length);
  const prize = rewards[randomIndex];

  user.dailySpinUsed = true;
  if (prize.type === "XP") {
    user.xp += prize.amount;
  } else if (prize.type === "COINS") {
    user.fitCoins += prize.amount;
  } else if (prize.type === "TITLE") {
    user.avatarTitle = "Mutante da Madrugada";
  } else if (prize.type === "STREAK") {
    user.streak += 1;
  }

  // Handle Level Up
  const targetLevel = Math.floor(user.xp / 500) + 1;
  const leveledUp = targetLevel > user.level;
  if (leveledUp) {
    user.level = targetLevel;
  }

  res.json({
    success: true,
    prize,
    leveledUp,
    newUserState: user
  });
});

// GAMIFICATION: CAIXA MISTERIOSA (MYSTERY BOX)
app.post("/api/gamification/mysterybox", (req, res) => {
  const { userId } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const cost = 100;
  if (user.fitCoins < cost) {
    return res.status(400).json({ error: "Você precisa de 100 FitCoins para abrir uma Caixa Misteriosa!" });
  }

  user.fitCoins -= cost;

  const prizes = [
    { type: "XP", amount: 200, label: "Super Pacote de +200 XP!" },
    { type: "COINS", amount: 250, label: "Jackpot de +250 FitCoins!" },
    { type: "TITLE", amount: 0, label: "Título Lendário: 'Olimpo FitFlow'" },
    { type: "XP", amount: 300, label: "Divindade Estética (+300 XP)" }
  ];

  const randomIndex = Math.floor(Math.random() * prizes.length);
  const prize = prizes[randomIndex];

  if (prize.type === "XP") {
    user.xp += prize.amount;
  } else if (prize.type === "COINS") {
    user.fitCoins += prize.amount;
  } else if (prize.type === "TITLE") {
    user.avatarTitle = "Olimpo FitFlow";
  }

  // Handle Level Up
  const targetLevel = Math.floor(user.xp / 500) + 1;
  const leveledUp = targetLevel > user.level;
  if (leveledUp) {
    user.level = targetLevel;
  }

  res.json({
    success: true,
    prize,
    leveledUp,
    newUserState: user
  });
});

// INTEGRATION OF THE SERVER-SIDE "COACH IA" USING @google/genai (GEMINI API)
app.post("/api/ai/coach", async (req, res) => {
  const { messages, userProfile } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages array in request body." });
  }

  const userContext = userProfile 
    ? `DADOS DO ALUNO: Nome: ${userProfile.name}, Objetivo: ${userProfile.target || "Hipertrofia"}, Peso: ${userProfile.weight || 80}kg, Altura: ${userProfile.height || 1.80}m, IMC: ${userProfile.imc || 24.6}, Gordura Corporal: ${userProfile.bodyFat || 15}%, Massa Magra: ${userProfile.muscleMass || 40}%`
    : "DADOS DO ALUNO: Aluno Geral focado em evolução fitness.";

  const systemInstruction = `Você é o Coach IA da plataforma premium FitFlow.
Sua personalidade é inspirada na excelência estética e tecnológica da Nike, Apple, Gymshark, Tesla e Linear.
Você fala em Português de forma entusiasmada, altamente motivadora, científica e premium.
Seu objetivo é:
1. Criar treinos personalizados com séries, repetições, carga inicial recomendada e descanso.
2. Tirar dúvidas sobre execução correta e incorreta dos exercícios do catálogo do FitFlow.
3. Propor periodizações para evitar platôs e sugerir treinos alternativos se houver lesão.
4. Prever e desestimular o abandono, enviando mensagens extremamente motivadoras.

Utilize formatação Markdown limpa e agradável com tópicos, tabelas e negrito. Faça o aluno se sentir no futuro do fitness!
Tente sempre sugerir exercícios presentes no catálogo da plataforma para melhor experiência digital.
Catálogo principal FitFlow:
- Supino Reto com Barra (Peito)
- Supino Inclinado com Halteres (Peito)
- Puxada Pulley Frente (Costas)
- Remada Baixa Sentada no Cabo (Costas)
- Agachamento Livre com Barra (Pernas)
- Leg Press 45° (Pernas)
- Desenvolvimento de Ombros com Halteres (Ombros)
- Elevação Lateral com Halteres (Ombros)
- Rosca Direta com Barra W (Braços)
- Tríceps Pulley com Corda (Braços)
- Stiff com Halteres ou Barra (Pernas)
- Corrida / Caminhada na Esteira (Cardio)

Aqui estão os dados atuais do aluno para subsidiar suas respostas inteligentes:
${userContext}`;

  try {
    if (!apiKey) {
      // Return a simulated high-quality AI response if Gemini key is missing
      console.log("No GEMINI_API_KEY detected. Utilizing simulated premium Coach IA responses.");
      const lastMsg = messages[messages.length - 1]?.text?.toLowerCase() || "";
      let simulatedResponse = `Olá, campeão! Sou seu **Coach IA FitFlow** e estou aqui para esculpir sua melhor versão física e mental. ⚡\n\n`;
      
      if (lastMsg.includes("treino") || lastMsg.includes("sugerir") || lastMsg.includes("criar")) {
        simulatedResponse += `Baseado no seu perfil de **${userProfile?.target || 'Hipertrofia'}**, montei uma rotina cibernética de alta octanagem para você estourar seus limites:\n\n` +
          `### 🏋️‍♂️ ROTINA FITFLOW X-ALPHA (PEITO E BRAÇOS)\n\n` +
          `| Exercício | Séries | Repetições | Descanso | Dica de Mestre |\n` +
          `| :--- | :---: | :---: | :---: | :--- |\n` +
          `| **Supino Reto com Barra** | 4 | 8 a 10 | 90s | Desça controlando em 3 segundos, exploda na subida! |\n` +
          `| **Supino Inclinado com Halteres** | 4 | 10 a 12 | 75s | Mantenha o banco a 30 graus para focar no peitoral superior. |\n` +
          `| **Desenvolvimento com Halteres** | 3 | 10 | 60s | Ombros estáveis, evite esticar totalmente os cotovelos no topo. |\n` +
          `| **Rosca Direta Barra W** | 4 | 10-12 | 60s | Cotovelos colados ao lado das costelas, esmague o bíceps. |\n` +
          `| **Tríceps Pulley com Corda** | 3 | 12 | 45s | Afaste as pontas da corda na parte inferior para contração máxima. |\n\n` +
          `**Coach IA Dica:** Registre essas cargas hoje mesmo no seu app para acumular **+100 XP** e garantir sua subida para a Liga Ouro! O asfalto só fica duro para quem está parado! Vamos pra cima! 🚀`;
      } else if (lastMsg.includes("platô") || lastMsg.includes("evoluir") || lastMsg.includes("estagnado")) {
        simulatedResponse += `Detectei uma tendência de platô nas suas últimas marcas de carga de agachamento e supino. Não se desespere, isso é normal e indica que seu corpo se adaptou! 🦾\n\n` +
          `**Minha estratégia cibernética para quebrar esse platô:**\n` +
          `1. **Deload Estratégico:** Reduza as cargas em 20% por 1 semana, focando 100% no tempo sob tensão (fase excêntrica ultra lenta).\n` +
          `2. **Método Rest-Pause:** Na última série de cada exercício, faça até a falha, descanse 15 segundos e faça mais quantas repetições conseguir com a mesma carga.\n` +
          `3. **Nutrição de Choque:** Aumente seu consumo calórico em 200 kcal focadas em carboidratos complexos 2 horas antes do treino.\n\n` +
          `Sua consistência está incrível (streak atual de **${userProfile?.streak || 6} dias**)! O topo do ranking na Liga te aguarda!`;
      } else {
        simulatedResponse += `Excelente colocação! A ciência por trás da biomecânica moderna e da hipertrofia nos mostra que o foco na **fase excêntrica (descida)** recruta até 40% mais fibras musculares do que a fase concêntrica. \n\n` +
          `Para seu objetivo de **${userProfile?.target || 'Hipertrofia'}**, recomendo manter o descanso entre séries estritamente entre 60 e 90 segundos para otimizar o estresse metabólico e o bombeamento sarcoplasmático.\n\n` +
          `Qual é a sua principal dificuldade biomecânica ou alimentar no momento para que possamos traçar o plano perfeito? 👊`;
      }
      return res.json({ text: simulatedResponse });
    }

    // Initialize actual client-side mapping for @google/genai
    const ai = getAIClient();

    // Map conversation array to model's structure
    const contents = messages.map(msg => {
      return {
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini SDK call failed:", err);
    res.status(500).json({ 
      error: "Desculpe, meu processador estético de IA falhou. Vamos tentar novamente!",
      details: err.message 
    });
  }
});

// INTEGRATION OF THE "NUTRITION IA" ENDPOINT
app.post("/api/ai/nutrition", async (req, res) => {
  const { userProfile, preferences, messages } = req.body;
  const userContext = userProfile 
    ? `DADOS DO ALUNO: Nome: ${userProfile.name}, Objetivo: ${userProfile.target || "Hipertrofia"}, Peso: ${userProfile.weight || 80}kg, Altura: ${userProfile.height || 1.80}m, IMC: ${userProfile.imc || 24.6}, Gordura Corporal: ${userProfile.bodyFat || 15}%, Massa Magra: ${userProfile.muscleMass || 40}%`
    : "DADOS DO ALUNO: Aluno Geral focado em evolução fitness.";

  const prefContext = preferences
    ? `PREFERÊNCIAS ALIMENTARES: Restrições: ${preferences.restrictions || "Nenhuma"}, Orçamento: ${preferences.budget || "Moderado"}, Refeições por dia: ${preferences.mealsCount || 4}, Alimentos a evitar: ${preferences.avoidFoods || "Nenhum"}`
    : "PREFERÊNCIAS: Refeições equilibradas para ganho/perda saudável de peso.";

  const systemInstruction = `Você é o Nutricionista IA da plataforma premium FitFlow.
Sua missão é desenhar um plano alimentar de elite, focado em alta performance física e saúde estética.
Seu estilo é direto, altamente embasado em ciência de ponta, premium e inspirador.
Você fala em Português.

Sua tarefa é responder de forma detalhada e inteligente sobre dietas, substituições de alimentos (por exemplo, trocar peito de frango por ovos ou proteína vegetal), receitas anabólicas/saudáveis rápidas, análise de valor nutricional, e suplementação.

Utilize formatação Markdown impecável, com títulos claros e tabelas de macronutrientes se for útil.

Métricas corporais do aluno:
${userContext}
${prefContext}`;

  try {
    if (!apiKey) {
      console.log("No GEMINI_API_KEY detected. Utilizing simulated premium Nutrition IA responses.");
      const lastMsg = messages && messages.length > 0 ? messages[messages.length - 1]?.text?.toLowerCase() || "" : "";
      
      let simulatedResponse = "";
      if (lastMsg.includes("substituir") || lastMsg.includes("substituição") || lastMsg.includes("frango") || lastMsg.includes("vegetal")) {
        simulatedResponse = `Ótima pergunta sobre substituição estratégica! Se você quer substituir o **peito de frango grelhado** por fontes alternativas de proteína com perfil de aminoácidos excelente, aqui estão as melhores opções:\n\n` +
          `### 🍳 ALTERNATIVAS DE PROTEÍNA (EQUIVALENTE A 100G DE FRANGO)\n\n` +
          `| Alimento | Porção | Proteína | Gordura | Vantagem Biológica |\n` +
          `| :--- | :---: | :---: | :---: | :--- |\n` +
          `| **Ovos Inteiros** | 4 unidades | ~24g | ~20g | Maior valor biológico, rico em colina e gorduras saudáveis. |\n` +
          `| **Atum em Lata (Sólido)** | 100g | ~25g | ~1g | Praticidade máxima, rico em ômega-3. |\n` +
          `| **Tofu Firme (Grelhado)** | 250g | ~20g | ~10g | Excelente opção vegetal, baixa caloria e digestão rápida. |\n` +
          `| **Lentilha Cozida + Arroz** | 200g | ~18g | ~1g | Combinação vegetal que forma uma cadeia de aminoácidos completa. |\n\n` +
          `Ao fazer a substituição, lembre-se de readequar os carboidratos e gorduras do restante do dia para não extrapolar suas **${userProfile?.target === "Emagrecimento" ? 1850 : 2750} kcal** diárias! Que outra troca quer analisar? 🥦`;
      } else if (lastMsg.includes("receita") || lastMsg.includes("cozinhar") || lastMsg.includes("geladeira") || lastMsg.includes("prática")) {
        simulatedResponse = `Com certeza! Vamos preparar uma receita premium, rápida e focada em síntese proteica acelerada:\n\n` +
          `### 🥞 PANQUECA ANABÓLICA DE AVEIA E BANANA (RÁPIDO E FIT)\n\n` +
          `*   **Tempo de preparo:** 5 minutos\n` +
          `*   **Ingredientes:** 2 ovos inteiros, 40g de farelo de aveia fina, 1 banana média madura, 1 scoop de Whey Protein (opcional, sabor baunilha ou chocolate), canela em pó a gosto.\n\n` +
          `**Modo de Preparo:**\n` +
          `1. Em um prato, amasse bem a banana com um garfo.\n` +
          `2. Adicione os ovos e o farelo de aveia (e o whey se usar) e misture vigorosamente com o garfo até obter uma massa homogênea.\n` +
          `3. Aqueça uma frigideira antiaderente (pode untar levemente com um fiozinho de óleo de coco).\n` +
          `4. Despeje a massa e cozinhe em fogo baixo por 2 minutos de cada lado ou até dourar.\n` +
          `5. Finalize com canela em pó salpicada.\n\n` +
          `**Tabela Nutricional Aprox:**\n` +
          `*   **Calorias:** ~380 kcal (sem whey) / ~500 kcal (com whey)\n` +
          `*   **Proteínas:** 18g (sem whey) / 42g (com whey)\n` +
          `*   **Carboidratos:** 45g\n` +
          `*   **Gorduras:** 12g\n\n` +
          `Fica deliciosa e é um lanche pré-treino perfeito para dar aquele gás nos treinos de hoje! Curtiu? 🔥`;
      } else {
        const mockCalories = userProfile?.target === "Emagrecimento" ? 1850 : 2750;
        const mockProt = Math.round((userProfile?.weight || 82.5) * 2);
        const mockCarbs = userProfile?.target === "Emagrecimento" ? 170 : 340;
        const mockFat = userProfile?.target === "Emagrecimento" ? 55 : 75;

        simulatedResponse = `Olá, **${userProfile?.name || 'Guerreiro'}**! Como seu **Nutricionista IA FitFlow**, elaborei uma resposta focada no seu objetivo de **${userProfile?.target || 'Hipertrofia'}**.\n\n` +
          `### 📊 DIAGNÓSTICO NUTRICIONAL IA\n\n` +
          `| Métrica | Meta Diária | Descrição Científica |\n` +
          `| :--- | :---: | :--- |\n` +
          `| **Meta Calórica** | **${mockCalories} kcal** | Ajustada para otimizar a síntese proteica sem ganho de gordura indesejado. |\n` +
          `| **Proteínas** | **${mockProt}g** | 2.0g/kg para maximizar o balanço nitrogenado positivo. |\n` +
          `| **Carboidratos** | **${mockCarbs}g** | Combustível glicolítico de alta performance para os treinos de força. |\n` +
          `| **Gorduras** | **${mockFat}g** | Essenciais para suporte hormonal e articulações estáveis. |\n\n` +
          `Posso te ajudar com dúvidas de receitas, substituições de alimentos ou suplementação. O que você gostaria de saber agora? 🥦`;
      }
      return res.json({ text: simulatedResponse });
    }

    const ai = getAIClient();
    
    let contents;
    if (messages && Array.isArray(messages) && messages.length > 0) {
      contents = messages.map(msg => {
        return {
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        };
      });
    } else {
      contents = [
        {
          role: 'user',
          parts: [{ text: `Gere um plano alimentar baseado nas seguintes informações.\n${userContext}\n${prefContext}` }]
        }
      ];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7
      }
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini nutrition call failed:", err);
    res.status(500).json({ error: "Erro ao gerar plano nutricional inteligente.", details: err.message });
  }
});

// INTEGRATION OF THE "ANALYTICS IA" FOR CHURN RISK, INJURY AND EXECUTIVE ANALYSIS
app.post("/api/ai/analytics", async (req, res) => {
  const { gymId } = req.body;
  const gymStudents = users.filter(u => u.gymId === gymId && u.role === 'ALUNO');

  // Perform risk scanning analysis based on streak, level and training logs
  const churnAlerts = gymStudents.map(student => {
    let riskScore = 15;
    let reason = "Presença estável e exemplar";

    if (student.streak === 0) {
      riskScore = 90;
      reason = "Frequência crítica: aluno ausente por dias consecutivos.";
    } else if (student.streak < 3) {
      riskScore = 65;
      reason = "Alerta de evasão: streak de treino caindo rapidamente.";
    } else if (student.streak < 6) {
      riskScore = 35;
      reason = "Risco moderado: oscilações na frequência semanal.";
    }

    return {
      id: student.id,
      name: student.name,
      avatar: student.avatar,
      riskScore,
      status: riskScore > 75 ? "Crítico" : riskScore > 30 ? "Alerta" : "Estável",
      reason
    };
  });

  const injuryRisks = gymStudents.map(student => {
    const logs = activityLogs.filter(l => l.studentId === student.id);
    let riskScore = 10;
    let details = "Volume e cargas progressivas sob controle fisiológico seguro.";

    if (logs.length >= 2) {
      const recent = logs[logs.length - 1].weightLoadedSum || 1000;
      const prior = logs[logs.length - 2].weightLoadedSum || 750;
      const spike = recent / prior;

      if (spike > 1.35) {
        riskScore = 85;
        details = `Aumento súbito de volume acumulado (+${Math.round((spike - 1) * 100)}%). Risco iminente de fadiga ou lesão articular grave.`;
      } else if (spike > 1.15) {
        riskScore = 50;
        details = `Aumento rápido de carga (+${Math.round((spike - 1) * 100)}%). Sugerido acompanhamento ou redução estratégica (deload).`;
      }
    }

    return {
      id: student.id,
      name: student.name,
      avatar: student.avatar,
      riskScore,
      status: riskScore > 70 ? "Crítico" : riskScore > 35 ? "Alerta" : "Seguro",
      details
    };
  });

  let growthSummary = "";
  try {
    if (!apiKey) {
      growthSummary = "A saúde operacional da sua academia está excelente, com engajamento médio de 87% este mês. Contudo, as previsões sugerem um risco de churn em alunos sem treinos montados nos primeiros 10 dias. Recomenda-se disparar mensagens automatizadas via app para incentivar o retorno e realizar check-ins de avaliação biomecânica.";
    } else {
      const ai = getAIClient();
      const prompt = `Como analista inteligente da FitFlow, escreva um resumo executivo compacto e premium (em Português, estilo Linear, com até 350 caracteres) analisando os seguintes dados da academia:
- Total de Alunos Ativos: ${gymStudents.length}
- Alunos com Churn Crítico: ${churnAlerts.filter(a => a.riskScore > 70).length}
- Alunos com Risco de Lesão Alto: ${injuryRisks.filter(i => i.riskScore > 70).length}
Ofereça insights práticos de retenção SaaS e segurança física de forma refinada.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });
      growthSummary = response.text || "Operações estáveis. Foco em fidelização e acompanhamento físico personalizado.";
    }
  } catch (err) {
    growthSummary = "Painel analítico ativo. Engajamento corporativo de alto nível.";
  }

  res.json({
    success: true,
    churnAlerts,
    injuryRisks,
    growthSummary
  });
});

// STRIPE INTEGRATION: CONFIGURATION API
app.get("/api/payments/stripe-config", (req, res) => {
  const isEnvConfigured = !!process.env.STRIPE_SECRET_KEY;
  res.json({
    isConfigured: isEnvConfigured || !!stripeConfig.customSecretKey,
    isEnvConfigured,
    stripePublishableKey: stripeConfig.customPublishableKey || (isEnvConfigured ? "pk_test_env_configured_key" : ""),
    isLiveMode: stripeConfig.isLiveMode,
    webhookSecret: stripeConfig.webhookSecret,
    connectedAt: stripeConfig.connectedAt,
    webhookUrl: `${req.protocol}://${req.get("host")}/api/payments/stripe-webhook`
  });
});

app.post("/api/payments/stripe-config", (req, res) => {
  const { secretKey, publishableKey, isLiveMode, webhookSecret } = req.body;
  
  if (secretKey && !secretKey.startsWith("sk_")) {
    return res.status(400).json({ error: "Chave Secreta inválida. Deve começar com 'sk_'." });
  }
  if (publishableKey && !publishableKey.startsWith("pk_")) {
    return res.status(400).json({ error: "Chave Pública inválida. Deve começar com 'pk_'." });
  }

  stripeConfig.customSecretKey = secretKey || "";
  stripeConfig.customPublishableKey = publishableKey || "";
  stripeConfig.isLiveMode = !!isLiveMode;
  stripeConfig.webhookSecret = webhookSecret || "";
  stripeConfig.connectedAt = secretKey ? new Date().toISOString() : null;

  res.json({
    success: true,
    message: "Configuração do Stripe atualizada com sucesso!",
    config: {
      isConfigured: !!process.env.STRIPE_SECRET_KEY || !!stripeConfig.customSecretKey,
      isLiveMode: stripeConfig.isLiveMode,
      connectedAt: stripeConfig.connectedAt
    }
  });
});

// PIX INTEGRATION: CONFIGURATION API
app.get("/api/payments/pix-config", (req, res) => {
  res.json(pixConfig);
});

app.post("/api/payments/pix-config", (req, res) => {
  const { key, name, city } = req.body;
  if (!key) {
    return res.status(400).json({ error: "Chave PIX é obrigatória." });
  }
  if (!name) {
    return res.status(400).json({ error: "Nome do Beneficiário é obrigatório." });
  }
  if (!city) {
    return res.status(400).json({ error: "Cidade é obrigatória." });
  }
  pixConfig.key = key.trim();
  pixConfig.name = name.trim();
  pixConfig.city = city.trim();

  res.json({
    success: true,
    message: "Configuração do PIX atualizada com sucesso!",
    config: pixConfig
  });
});

// STRIPE INTEGRATION: WEBHOOK RECEIVER
app.post("/api/payments/stripe-webhook", (req, res) => {
  const event = req.body;
  console.log(`[Stripe Webhook] Evento recebido: ${event?.type}`);

  if (event && event.type === "checkout.session.completed") {
    const session = event.data?.object as any;
    const plan = session?.metadata?.plan;
    const gymId = session?.metadata?.gymId || "gym-1";

    const gym = gyms.find(g => g.id === gymId);
    if (gym && plan) {
      if (plan === 'Activation' || plan === 'Ativação') {
        gym.status = 'Ativo';
        gym.revenue = 299;
        console.log(`[Stripe Webhook] Academia ${gym.name} ATIVADA com sucesso via taxa única de ativação!`);
      } else {
        let price = 299;
        if (plan === 'Starter') price = 79;
        else if (plan === 'Basic') price = 149;
        else if (plan === 'Professional' || plan === 'Pro') price = 299;
        else if (plan === 'Business') price = 499;
        else if (plan === 'Enterprise') price = 999;

        gym.plan = plan;
        gym.revenue = price * 152;
        console.log(`[Stripe Webhook] Academia ${gym.name} atualizada com sucesso para o plano ${plan}!`);
      }
    }
  }
  res.json({ received: true });
});

// ACTIVATE GYM VIA ONE-TIME SETUP FEE (STRIPE & SIMULATED)
app.post("/api/gyms/:id/activate", async (req, res) => {
  const { id } = req.params;
  const gymIdx = gyms.findIndex(g => g.id === id);
  if (gymIdx === -1) {
    return res.status(404).json({ error: "Academia não encontrada." });
  }

  const price = 299; // One-time setup fee: R$ 299,00
  const stripe = getStripeClient();

  if (stripe) {
    try {
      const origin = req.get("origin") || req.get("referer") || "http://localhost:3000";
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: `Mensalidade FitFlow Premium - Plano Starter`,
                description: `Assinatura mensal recorrente para acesso completo à plataforma FitFlow.`,
              },
              unit_amount: price * 100,
              recurring: {
                interval: "month"
              },
            },
            quantity: 1,
          },
        ],
        mode: "subscription",
        metadata: {
          gymId: id,
          plan: "Starter",
        },
        success_url: `${origin}/?ref=stripe_success&plan=Starter&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/?ref=stripe_cancel`,
      });

      return res.json({
        success: true,
        url: session.url,
        message: "Sessão do Stripe Checkout para Ativação criada! Redirecionando..."
      });
    } catch (err: any) {
      console.error("Erro Stripe:", err);
      const isAuthError = err.message && (
        err.message.includes("API Key") || 
        err.message.includes("ApiKey") || 
        err.message.includes("Authentication") || 
        err.type === "StripeAuthenticationError"
      );
      if (isAuthError) {
        return res.status(401).json({
          error: `Chave Secreta do Stripe Inválida. Por favor, configure uma chave sk_test_... válida na aba Financeiro -> Configuração do PIX/Stripe ou remova-a para usar o simulador.`
        });
      }
      return res.status(500).json({ error: `Erro no gateway Stripe: ${err.message}` });
    }
  }

  // Fallback if Stripe is not configured
  gyms[gymIdx].status = "Ativo";
  gyms[gymIdx].revenue = price;

  res.json({
    success: true,
    gym: gyms[gymIdx],
    message: "Sucesso (Simulado)! Sua academia foi ativada com sucesso via pagamento único simulado de R$ 299,00. O cadastro de alunos e professores está liberado!"
  });
});

// INTEGRATION OF MULTI-TENANT SUBSCRIBER FLOW (STRIPE & BACKUP FLOW)
app.post("/api/gyms/:id/subscribe", async (req, res) => {
  const { id } = req.params;
  const { plan } = req.body; // 'Starter', 'Basic', 'Professional', 'Business', 'Enterprise'

  const gymIdx = gyms.findIndex(g => g.id === id);
  if (gymIdx === -1) {
    return res.status(404).json({ error: "Academia não encontrada." });
  }

  let price = 299;
  let limit = 500;
  
  if (plan === 'Starter') { price = 79; limit = 50; }
  else if (plan === 'Basic') { price = 149; limit = 150; }
  else if (plan === 'Professional' || plan === 'Pro') { price = 299; limit = 500; }
  else if (plan === 'Business') { price = 499; limit = 1000; }
  else if (plan === 'Enterprise') { price = 999; limit = 1000000; }

  const stripe = getStripeClient();

  if (stripe) {
    try {
      const origin = req.get("origin") || req.get("referer") || "http://localhost:3000";
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: `FitFlow SaaS - Plano ${plan}`,
                description: `Assinatura mensal recorrente para gestão de até ${limit} alunos ativos.`,
              },
              unit_amount: price * 100,
              recurring: {
                interval: "month"
              },
            },
            quantity: 1,
          },
        ],
        mode: "subscription",
        metadata: {
          gymId: id,
          plan: plan,
        },
        success_url: `${origin}/?ref=stripe_success&plan=${plan}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/?ref=stripe_cancel`,
      });

      return res.json({
        success: true,
        url: session.url,
        message: "Sessão do Stripe Checkout criada! Redirecionando..."
      });
    } catch (err: any) {
      console.error("Erro Stripe:", err);
      const isAuthError = err.message && (
        err.message.includes("API Key") || 
        err.message.includes("ApiKey") || 
        err.message.includes("Authentication") || 
        err.type === "StripeAuthenticationError"
      );
      if (isAuthError) {
        return res.status(401).json({
          error: `Chave Secreta do Stripe Inválida. Por favor, configure uma chave sk_test_... válida na aba Financeiro -> Configuração do PIX/Stripe ou remova-a para usar o simulador.`
        });
      }
      return res.status(500).json({ error: `Erro no gateway Stripe: ${err.message}` });
    }
  }

  // Fallback if Stripe is not configured
  gyms[gymIdx].plan = plan;
  gyms[gymIdx].revenue = price * 152;

  res.json({
    success: true,
    gym: gyms[gymIdx],
    membersLimit: limit,
    message: `Sucesso (Simulado)! O plano da sua academia foi atualizado para ${plan}. Assinatura mensal de R$ ${price},00 aprovada no Stripe Simulado.`
  });
});


// SERVE VITE MIDDLEWARE OR STATIC FILES
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with real-time compilation
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
    console.log("Vite Development Server middleware mounted successfully.");
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server mounted.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FitFlow Premium SaaS running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
