/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Dumbbell, Sparkles, Trophy, Users, Shield, ArrowRight, Star, Zap, ShoppingBag, Brain } from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onToggleDevSwitcher?: () => void;
}

export default function LandingPage({ onEnterApp, onToggleDevSwitcher }: LandingPageProps) {
  const features = [
    {
      icon: Brain,
      title: 'Coach IA Integrado',
      desc: 'Periodizações automatizadas, sugestões e substituições de exercícios em segundos com o poder do Gemini.',
      color: 'from-blue-500/20 to-cyan-500/20 text-blue-400'
    },
    {
      icon: Trophy,
      title: 'Gamificação Duolingo-style',
      desc: 'Sistema de XP, Ligas competitivas, Streaks e conquistas com recompensas reais em FitCoins resgatáveis.',
      color: 'from-amber-500/20 to-yellow-500/20 text-amber-400'
    },
    {
      icon: Users,
      title: 'Social Hub & Comunidade',
      desc: 'Feed interativo com fotos de treino, posts, stories e curtidas para criar uma tribo de alta performance.',
      color: 'from-emerald-500/20 to-teal-500/20 text-emerald-400'
    },
    {
      icon: Shield,
      title: 'SaaS Multi-Tenant',
      desc: 'Sua academia com identidade própria, dashboards financeiros completos, controle de unidades e acessos.',
      color: 'from-purple-500/20 to-pink-500/20 text-purple-400'
    }
  ];

  const packages = [
    {
      name: 'Smart FitFlow Studio',
      price: 'R$ 299',
      period: '/mês',
      features: ['Até 150 Alunos Ativos', '2 Professores Cadastrados', '1 Unidade Inclusa', 'Treinos Digitais', 'Gamificação Base'],
      isPopular: false
    },
    {
      name: 'FitFlow Pro Premium',
      price: 'R$ 599',
      period: '/mês',
      features: ['Alunos Ilimitados', 'Professores Ilimitados', 'Até 3 Unidades inclusas', 'Coach IA com Gemini incluso', 'Loja FitCoins integrada', 'Feed Social de Unidade'],
      isPopular: true
    },
    {
      name: 'FitFlow Enterprise Club',
      price: 'Sob Consulta',
      period: '',
      features: ['Múltiplas Bandeiras/Academias', 'Integrações Customizadas', 'Nutricionistas Cadastrados', 'API Exclusiva de Acesso', 'Gerente de Conta VIP'],
      isPopular: false
    }
  ];

  return (
    <div id="landing-page-root" className="min-h-screen bg-[#070707] text-white pt-14 pb-16 overflow-hidden">
      {/* Abstract Background Accents */}
      <div className="absolute top-0 left-1/4 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Hero Section */}
      <section className="max-w-full px-4 text-center relative z-10 py-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-spin" />
          <span className="text-[10px] font-mono text-gray-300">O SPOTIFY DO FITNESS</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight max-w-md mx-auto leading-tight"
        >
          Substitua o papel por <br />
          <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            Experiência Fitness Premium
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-gray-400 text-xs sm:text-sm mt-4 max-w-sm mx-auto font-sans leading-relaxed"
        >
          O FitFlow é um ecossistema inteligente, gamificado e impulsionado por Inteligência Artificial para academias, personal trainers e alunos.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-8 flex flex-col gap-3 max-w-xs mx-auto"
        >
          <button
            id="landing-cta-start"
            onClick={onEnterApp}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 rounded-xl font-medium shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-300 cursor-pointer text-xs"
          >
            <span>Acessar Plataforma Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href="#pricing"
            className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-medium text-xs transition-all duration-300 block text-center"
          >
            Ver Planos
          </a>
        </motion.div>

        {/* Floating Mockup Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="mt-10 max-w-sm mx-auto rounded-xl border border-white/10 p-1.5 bg-white/5 backdrop-blur-md shadow-xl relative"
        >
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-[#070707] via-transparent to-transparent z-10 pointer-events-none" />
          <div className="bg-[#121212] rounded-lg overflow-hidden py-8 px-4 flex flex-col items-center justify-center border border-white/5">
            <Dumbbell className="w-10 h-10 text-blue-500 animate-bounce mb-3" />
            <span className="text-sm font-bold tracking-widest font-sans">FITFLOW APP</span>
            <p className="text-gray-500 text-[10px] mt-1 text-center">Multi-Tenant habilitado • Lembrete Inteligente • IA Treinos</p>
          </div>
        </motion.div>
      </section>

      {/* Bento Grid Features */}
      <section className="max-w-full px-4 py-8 relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-xl sm:text-2xl font-sans font-bold tracking-tight">
            Tudo o que sua academia precisa para decolar
          </h2>
          <p className="text-gray-400 mt-2 text-xs max-w-sm mx-auto">
            Abandone as fichas rasgadas. Encante seus alunos com o que há de mais moderno em gamificação.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto px-4">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="bg-white/5 border border-white/5 rounded-xl p-5 transition-all flex items-start gap-4"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br ${feat.color} shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-sans">{feat.title}</h3>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Premium Design Aesthetics Section */}
      <section className="bg-gradient-to-b from-transparent to-[#111] py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-10 items-center">
          <div className="lg:w-1/2">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-2 text-blue-400 text-[10px]">
              <Zap className="w-3 h-3" />
              <span>O "Spotify do Fitness"</span>
            </div>
            <h2 className="text-lg sm:text-xl font-sans font-bold tracking-tight leading-tight">
              Uma nova era estética para musculação
            </h2>
            <p className="text-gray-400 mt-3 leading-relaxed text-xs">
              Nossa interface foi projetada nos moldes das maiores referências globais de design. Usando dark mode com contrastes cirúrgicos em azul neon e verde, registrar cargas vira um hábito agradável.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="p-3 bg-[#1e1e1e]/40 border border-white/5 rounded-xl">
                <span className="text-xl font-bold text-blue-400 block font-mono">92%</span>
                <span className="text-[10px] text-gray-400 font-sans mt-0.5 block">Aumento de engajamento</span>
              </div>
              <div className="p-3 bg-[#1e1e1e]/40 border border-white/5 rounded-xl">
                <span className="text-xl font-bold text-emerald-400 block font-mono">-40%</span>
                <span className="text-[10px] text-gray-400 font-sans mt-0.5 block">Abandono no 1º mês</span>
              </div>
            </div>
          </div>
          <div className="lg:w-1/2 relative w-full">
            {/* Dynamic Glass Container representing Duolingo gamification and social dashboard */}
            <div className="p-6 bg-[#161616]/80 border border-white/10 rounded-2xl shadow-2xl relative overflow-hidden backdrop-blur-xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="text-[10px] font-semibold text-gray-400">DESEMPENHO ESPORTIVO</span>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
                      <Star className="w-5 h-5 text-yellow-500" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold font-sans">Nova Conquista Desbloqueada!</h4>
                      <p className="text-[10px] text-gray-400">Guerreiro de Ferro (Streak 6 Dias)</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-amber-400 font-bold">+100 XP</span>
                </div>
                <div className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold font-sans">Periodização do Coach IA</h4>
                      <p className="text-[10px] text-gray-400">Pronto para quebrar platôs</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-blue-400 font-bold">100% Personalizado</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="max-w-full px-4 py-8 relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-xl sm:text-2xl font-sans font-bold tracking-tight">Planos para Academias</h2>
          <p className="text-gray-400 mt-2 text-xs max-w-sm mx-auto">
            Escolha o plano perfeito para seu volume de alunos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto px-4">
          {packages.map((pkg, idx) => (
            <div
              key={idx}
              className={`rounded-xl p-5 border transition-all relative flex flex-col justify-between ${
                pkg.isPopular
                  ? 'bg-blue-950/20 border-blue-500/40 shadow-xl'
                  : 'bg-[#121212]/50 border-white/5'
              }`}
            >
              {pkg.isPopular && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-blue-500 text-white text-[8px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full">
                  MAIS RECOMENDADO
                </span>
              )}
              <div>
                <h3 className="text-sm font-bold font-sans">{pkg.name}</h3>
                <div className="mt-2 flex items-baseline">
                  <span className="text-2xl font-mono font-bold">{pkg.price}</span>
                  <span className="text-gray-400 text-[10px] ml-1">{pkg.period}</span>
                </div>
                <div className="mt-4 space-y-2 border-t border-white/5 pt-4">
                  {pkg.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 text-xs">
                      <Star className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="text-gray-300">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button
                id={`landing-pricing-buy-${idx}`}
                onClick={onEnterApp}
                className={`mt-6 w-full py-2.5 rounded-lg font-medium text-xs transition-all cursor-pointer ${
                  pkg.isPopular
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white'
                }`}
              >
                Experimentar Gratuitamente
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 pt-8 pb-4 text-center text-gray-500 text-[10px] max-w-sm mx-auto px-4">
        <div className="flex justify-center gap-2 mb-4">
          <Dumbbell className="w-4 h-4 text-blue-500" />
          <span className="font-bold tracking-wide text-white text-xs">FitFlow Premium SaaS</span>
        </div>
        <p>© 2026 FitFlow Inc. Todos os direitos reservados. Em conformidade com a LGPD.</p>
        {onToggleDevSwitcher && (
          <button 
            type="button"
            onClick={onToggleDevSwitcher}
            className="mt-6 text-[8px] text-gray-800 hover:text-gray-500 font-mono transition-colors block mx-auto cursor-pointer"
          >
            Dev Switcher [Ativar]
          </button>
        )}
      </footer>
    </div>
  );
}
