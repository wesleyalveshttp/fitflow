// prisma/seed.ts
import { PrismaClient, UserRole, GymPlan, GymStatus, SubscriptionStatus, PaymentMethod, PaymentStatus, ProductCategory, ExerciseLevel, LeagueName } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Enterprise SaaS Database Seeding...');

  // 1. Clean existing database records safely
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE "system_settings", "notifications", "audit_logs", "user_missions", "missions", "user_achievements", "achievements", "chat_messages", "chat_rooms", "social_comments", "social_likes", "social_posts", "order_items", "orders", "products", "payments", "subscriptions", "water_logs", "meal_items", "meals", "diet_plans", "physical_assessments", "workout_logs", "workout_exercises", "workouts", "exercises", "student_profiles", "nutritionist_profiles", "trainer_profiles", "devices", "sessions", "users", "gym_units", "gyms" CASCADE;`);

  // 2. Create Gyms
  console.log('🏢 Seeding Gyms & Gym Units...');
  const gym1 = await prisma.gym.create({
    data: {
      name: "FitFlow Premium - Unidade Jardins",
      cnpj: "12345678000190",
      location: "São Paulo, SP",
      plan: GymPlan.PRO,
      status: GymStatus.ATIVO,
      revenue: 45200.00,
      membersCount: 384,
      trainersCount: 12,
    }
  });

  const gym2 = await prisma.gym.create({
    data: {
      name: "Iron Cave Gym - Multi-Tenant",
      cnpj: "98765432000101",
      location: "Rio de Janeiro, RJ",
      plan: GymPlan.BASIC,
      status: GymStatus.ATIVO,
      revenue: 18900.00,
      membersCount: 152,
      trainersCount: 4,
    }
  });

  const unitJardins = await prisma.gymUnit.create({
    data: {
      gymId: gym1.id,
      name: "Unidade Jardins",
      address: "Alameda Lorena, 1500 - Jardins, São Paulo",
      phone: "+55 (11) 3088-0000",
    }
  });

  const unitPaulista = await prisma.gymUnit.create({
    data: {
      gymId: gym1.id,
      name: "Unidade Paulista",
      address: "Avenida Paulista, 1000 - Bela Vista, São Paulo",
      phone: "+55 (11) 3251-1111",
    }
  });

  // 3. Create Users
  console.log('👤 Seeding Users & Specialized Profiles...');
  
  // Student: Wesley Alves
  const userStudent = await prisma.user.create({
    data: {
      email: "wesleypmalves@gmail.com",
      name: "Wesley Alves",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150",
      role: UserRole.ALUNO,
      gymId: gym1.id,
      unitId: unitJardins.id,
      approved: true,
    }
  });

  await prisma.studentProfile.create({
    data: {
      userId: userStudent.id,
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
      league: LeagueName.OURO,
      dailySpinUsed: false,
      avatarTitle: "Guerreiro de Ferro",
    }
  });

  // Trainer: Felipe Silva
  const userTrainer = await prisma.user.create({
    data: {
      email: "felipe.personal@fitflow.app",
      name: "Felipe 'Iron' Silva",
      avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150",
      role: UserRole.PROFESSOR,
      gymId: gym1.id,
      unitId: unitJardins.id,
      approved: true,
    }
  });

  await prisma.trainerProfile.create({
    data: {
      userId: userTrainer.id,
      cref: "123456-G/SP",
      specialties: ["Musculação", "Biomecânica", "Hipertrofia Sarcoplasmática"],
      bio: "Focado em treinos de alta intensidade baseados em ciência de ponta.",
    }
  });

  // Nutritionist: Mariana Santos
  const userNutri = await prisma.user.create({
    data: {
      email: "mariana.owner@fitflow.app",
      name: "Mariana Santos",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150",
      role: UserRole.NUTRICIONISTA,
      gymId: gym1.id,
      unitId: unitJardins.id,
      approved: true,
    }
  });

  await prisma.nutritionistProfile.create({
    data: {
      userId: userNutri.id,
      crn: "CRN3-99999",
      bio: "Especialista em Nutrição Esportiva, readequação metabólica e dietas flexíveis.",
    }
  });

  // 4. Create Exercises
  console.log('🏋️‍♂️ Seeding Exercise Database...');
  const exSupino = await prisma.exercise.create({
    data: {
      name: "Supino Reto com Barra",
      targetGroup: "Peito",
      equipment: "Barra",
      level: ExerciseLevel.INTERMEDIARIO,
      executionCorrect: "Baixe a barra até tocar levemente no peitoral médio, mantendo cotovelos a 75 graus.",
      executionIncorrect: "Fazer batida brusca no osso esterno ou abrir cotovelos a 90 graus tensionando manguito rotador.",
      alternatives: ["Supino Inclinado com Halteres", "Supino Reto na Máquina articulada"],
    }
  });

  const exDesenvolvimento = await prisma.exercise.create({
    data: {
      name: "Desenvolvimento de Ombros com Halteres",
      targetGroup: "Ombros",
      equipment: "Halter",
      level: ExerciseLevel.INTERMEDIARIO,
      executionCorrect: "Mantenha o banco levemente inclinado (80 graus), estenda os halteres controlando a subida.",
      executionIncorrect: "Bater halteres no topo ou estender completamente o cotovelo sem manter a tensão.",
      alternatives: ["Desenvolvimento com Barra Militar", "Desenvolvimento Máquina"],
    }
  });

  const exRosca = await prisma.exercise.create({
    data: {
      name: "Rosca Direta com Barra W",
      targetGroup: "Braços",
      equipment: "Barra",
      level: ExerciseLevel.INICIANTE,
      executionCorrect: "Mantenha cotovelos fixados nos flancos corporais, flexione o braço contraindo o bíceps no topo.",
      executionIncorrect: "Usar balanço do quadril (roubo) ou estender o ombro projetando cotovelo para frente.",
      alternatives: ["Rosca Alternada com Halteres", "Rosca Scott na polia"],
    }
  });

  // 5. Seeding Achievements & Missions
  console.log('🏆 Seeding Gamification Achievements...');
  const ach1 = await prisma.achievement.create({
    data: {
      title: "Foco Total",
      description: "Completou 5 dias de treinos seguidos",
      icon: "Flame",
      xpReward: 100,
    }
  });

  const ach2 = await prisma.achievement.create({
    data: {
      title: "Ramon Dino Jr",
      description: "Ergueu mais de 100kg acumulados em treinos",
      icon: "Dumbbell",
      xpReward: 150,
    }
  });

  // Assign Achievements to student
  await prisma.userAchievement.createMany({
    data: [
      { userId: userStudent.id, achievementId: ach1.id },
      { userId: userStudent.id, achievementId: ach2.id },
    ]
  });

  // Missions
  console.log('🎯 Seeding Missions...');
  await prisma.mission.createMany({
    data: [
      { description: "Treinar hoje no seu plano principal", rewardXP: 100, rewardCoins: 25, target: 1 },
      { description: "Registrar cargas em pelo menos 3 exercícios", rewardXP: 150, rewardCoins: 40, target: 3 },
      { description: "Interagir no Feed Social (dar like ou comentar)", rewardXP: 50, rewardCoins: 15, target: 1 },
    ]
  });

  // 6. Seeding Marketplace Products
  console.log('🛒 Seeding Marketplace Products...');
  await prisma.product.createMany({
    data: [
      {
        name: "Whey Protein 100% Concentrado (900g)",
        description: "Whey premium de rápida absorção, rico em BCAAs e glutamina para reconstrução muscular acelerada.",
        price: 139.90,
        priceInCoins: 500,
        image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=400",
        category: ProductCategory.SUPLEMENTO,
        rating: 4.8,
        vendor: "FitFlow Oficial",
      },
      {
        name: "Creatina Monohidratada Pura (250g)",
        description: "Creatina monohidratada ultra-filtrada para aumento de força máxima e hidratação celular.",
        price: 89.90,
        priceInCoins: 350,
        image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=400",
        category: ProductCategory.SUPLEMENTO,
        rating: 4.9,
        vendor: "Power Nutrition",
      },
      {
        name: "Camiseta Dry Fit 'No Pain No Gain'",
        description: "Tecido tecnológico respirável que absorve o suor e maximiza a mobilidade nos treinos intensos.",
        price: 59.90,
        priceInCoins: 200,
        image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=400",
        category: ProductCategory.VESTUARIO,
        rating: 4.7,
        vendor: "FitFlow Wear",
      }
    ]
  });

  // 7. Audit Logging
  console.log('📝 Seeding System Audit Logs...');
  await prisma.auditLog.create({
    data: {
      userId: userStudent.id,
      gymId: gym1.id,
      action: "INIT_DATABASE",
      entity: "SYSTEM",
      details: { message: "Enterprise SaaS database schema initialized successfully." }
    }
  });

  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
