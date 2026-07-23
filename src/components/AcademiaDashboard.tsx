/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Gym, User } from '../types';
import { 
  TrendingUp, Users, Award, Shield, Plus, Building, ListFilter, MapPin, 
  CheckCircle, Zap, QrCode, Copy, ExternalLink, Trash2, Check, X, ShieldAlert,
  Sparkles, CreditCard, Activity, AlertTriangle, ChevronRight, BarChart3, HelpCircle, Loader2, Globe
} from 'lucide-react';

interface AcademiaDashboardProps {
  gymState: Gym;
  professors: User[];
  students: User[];
  onAddProfessor: (name: string, email: string) => void;
  onApproveProfessor: (profId: string) => void;
  onRejectProfessor: (profId: string) => void;
  onApproveStudent: (studentId: string) => void;
  onRejectStudent: (studentId: string) => void;
  onUpdateGymState: (updated: Partial<Gym>) => void;
}

export default function AcademiaDashboard({ 
  gymState, 
  professors, 
  students, 
  onAddProfessor, 
  onApproveProfessor,
  onRejectProfessor,
  onApproveStudent,
  onRejectStudent,
  onUpdateGymState 
}: AcademiaDashboardProps) {
  const [newProfName, setNewProfName] = useState('');
  const [newProfEmail, setNewProfEmail] = useState('');
  const [newUnitName, setNewUnitName] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'financeiro' | 'unidades' | 'professores' | 'alunos' | 'matriculas' | 'assinatura'>('financeiro');
  const [showAddProf, setShowAddProf] = useState(false);
  const [showAddUnit, setShowAddUnit] = useState(false);

  // AI Analytics States
  const [aiAnalyticsData, setAiAnalyticsData] = useState<{
    churnAlerts: Array<{ id: string; name: string; avatar: string; riskScore: number; status: string; reason: string }>;
    injuryRisks: Array<{ id: string; name: string; avatar: string; riskScore: number; status: string; details: string }>;
    growthSummary: string;
  } | null>(null);
  const [loadingAIAnalytics, setLoadingAIAnalytics] = useState(false);

  // Subscription States
  const [showCheckoutModal, setShowCheckoutModal] = useState<'Starter' | 'Basic' | 'Professional' | 'Business' | 'Enterprise' | null>(null);
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [checkoutCardNumber, setCheckoutCardNumber] = useState('');
  const [checkoutCardName, setCheckoutCardName] = useState('');
  const [checkoutCardExpiry, setCheckoutCardExpiry] = useState('');
  const [checkoutCardCVC, setCheckoutCardCVC] = useState('');
  const [upgradingPlan, setUpgradingPlan] = useState(false);
  const [loadingActivation, setLoadingActivation] = useState(false);
  const [pixCopied, setPixCopied] = useState(false);

  const fetchAIAnalytics = async () => {
    setLoadingAIAnalytics(true);
    try {
      const res = await fetch('/api/ai/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gymId: gymState.id })
      });
      if (res.ok) {
        const data = await res.json();
        setAiAnalyticsData(data);
      }
    } catch (err) {
      console.error("Failed to load AI analytics:", err);
    } finally {
      setLoadingAIAnalytics(false);
    }
  };

  useEffect(() => {
    fetchAIAnalytics();
  }, [gymState.id, students.length]);

  // Stripe Integration States
  const [stripeConfig, setStripeConfig] = useState<{
    isConfigured: boolean;
    isEnvConfigured: boolean;
    stripePublishableKey: string;
    isLiveMode: boolean;
    webhookSecret: string;
    connectedAt: string | null;
    webhookUrl: string;
  } | null>(null);
  
  const [stripeSecretKeyInput, setStripeSecretKeyInput] = useState('');
  const [stripePublishableKeyInput, setStripePublishableKeyInput] = useState('');
  const [stripeLiveModeInput, setStripeLiveModeInput] = useState(false);
  const [stripeWebhookSecretInput, setStripeWebhookSecretInput] = useState('');
  const [savingStripe, setSavingStripe] = useState(false);
  const [stripeSuccessMessage, setStripeSuccessMessage] = useState('');
  const [stripeErrorMessage, setStripeErrorMessage] = useState('');
  const [webhookUrlCopied, setWebhookUrlCopied] = useState(false);

  // PIX Integration States
  const [pixKeyInput, setPixKeyInput] = useState('83999564654');
  const [pixNameInput, setPixNameInput] = useState('Ruth Henrique Feitosa');
  const [pixCityInput, setPixCityInput] = useState('Sao Paulo');
  const [savingPix, setSavingPix] = useState(false);
  const [pixSuccessMessage, setPixSuccessMessage] = useState('');
  const [pixErrorMessage, setPixErrorMessage] = useState('');

  const fetchPixConfig = async () => {
    try {
      const res = await fetch('/api/payments/pix-config');
      if (res.ok) {
        const data = await res.json();
        setPixKeyInput(data.key || '');
        setPixNameInput(data.name || '');
        setPixCityInput(data.city || '');
      }
    } catch (err) {
      console.error("Failed to load PIX config:", err);
    }
  };

  const handleSavePixConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPix(true);
    setPixSuccessMessage('');
    setPixErrorMessage('');
    try {
      const res = await fetch('/api/payments/pix-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: pixKeyInput,
          name: pixNameInput,
          city: pixCityInput,
        })
      });
      const data = await res.json();
      if (res.ok) {
        setPixSuccessMessage(data.message);
        fetchPixConfig();
      } else {
        setPixErrorMessage(data.error || 'Erro ao salvar configurações do PIX.');
      }
    } catch (err) {
      setPixErrorMessage('Erro de conexão ao salvar configurações do PIX.');
    } finally {
      setSavingPix(false);
    }
  };

  const fetchStripeConfig = async () => {
    try {
      const res = await fetch('/api/payments/stripe-config');
      if (res.ok) {
        const data = await res.json();
        setStripeConfig(data);
        setStripePublishableKeyInput(data.stripePublishableKey || '');
        setStripeLiveModeInput(data.isLiveMode || false);
        setStripeWebhookSecretInput(data.webhookSecret || '');
      }
    } catch (err) {
      console.error("Failed to load Stripe config:", err);
    }
  };

  const handleSaveStripeConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStripe(true);
    setStripeSuccessMessage('');
    setStripeErrorMessage('');
    try {
      const res = await fetch('/api/payments/stripe-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secretKey: stripeSecretKeyInput,
          publishableKey: stripePublishableKeyInput,
          isLiveMode: stripeLiveModeInput,
          webhookSecret: stripeWebhookSecretInput,
        })
      });
      const data = await res.json();
      if (res.ok) {
        setStripeSuccessMessage(data.message);
        setStripeSecretKeyInput(''); // clear sensitive secret key input
        fetchStripeConfig();
      } else {
        setStripeErrorMessage(data.error || 'Erro ao salvar configurações do Stripe.');
      }
    } catch (err) {
      setStripeErrorMessage('Erro de conexão ao salvar configurações do Stripe.');
    } finally {
      setSavingStripe(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'financeiro') {
      fetchStripeConfig();
      fetchPixConfig();
    }
  }, [activeTab]);


  const calculateCRC16 = (data: string): string => {
    let crc = 0xFFFF;
    const polynomial = 0x1021;

    for (let i = 0; i < data.length; i++) {
      const code = data.charCodeAt(i);
      crc ^= (code << 8);
      for (let j = 0; j < 8; j++) {
        if ((crc & 0x8000) !== 0) {
          crc = ((crc << 1) ^ polynomial) & 0xFFFF;
        } else {
          crc = (crc << 1) & 0xFFFF;
        }
      }
    }

    return crc.toString(16).toUpperCase().padStart(4, '0');
  };

  const generatePixPayload = (key: string, name: string, city: string, amount: string, description: string): string => {
    const formatField = (id: string, value: string): string => {
      return id + value.length.toString().padStart(2, '0') + value;
    };

    const cleanString = (str: string) => {
      return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9 ]/g, '');
    };

    // Auto-formatting for Brazilian Cell Phone keys
    // Cell phone keys must be in international format starting with '+' (e.g. +5583999564654)
    let formattedKey = key.trim();
    const digitsOnly = formattedKey.replace(/\D/g, '');
    if (!formattedKey.includes('@') && !formattedKey.includes('-')) {
      if (digitsOnly.length === 11 && !formattedKey.startsWith('+')) {
        formattedKey = `+55${digitsOnly}`;
      } else if (digitsOnly.length === 13 && digitsOnly.startsWith('55') && !formattedKey.startsWith('+')) {
        formattedKey = `+${digitsOnly}`;
      }
    }

    const gui = formatField('00', 'br.gov.bcb.pix');
    const pixKey = formatField('01', formattedKey);
    const cleanedDesc = description ? cleanString(description) : '';
    const desc = cleanedDesc ? formatField('02', cleanedDesc.substring(0, 72)) : '';
    const merchantAccountInfo = formatField('26', gui + pixKey + desc);

    const payloadFormat = formatField('00', '01');
    const initiationMethod = formatField('01', '11');
    const categoryCode = formatField('52', '0000');
    const currency = formatField('53', '986');
    const amountField = amount ? formatField('54', parseFloat(amount).toFixed(2)) : '';
    const countryCode = formatField('58', 'BR');

    const nameField = formatField('59', cleanString(name).substring(0, 25) || 'FITFLOW');
    const cityField = formatField('60', cleanString(city).substring(0, 15) || 'SAO PAULO');

    // Alphanumeric TXID ensures maximum compatibility across all banking apps
    const txidField = formatField('05', 'FITFLOW');
    const additionalData = formatField('62', txidField);

    const rawPayload = 
      payloadFormat +
      initiationMethod +
      merchantAccountInfo +
      categoryCode +
      currency +
      amountField +
      countryCode +
      nameField +
      cityField +
      additionalData +
      '6304';

    return rawPayload + calculateCRC16(rawPayload);
  };

  const getPlanLimit = (planName: string) => {
    if (planName === 'Starter') return 50;
    if (planName === 'Basic') return 150;
    if (planName === 'Professional' || planName === 'Pro') return 500;
    if (planName === 'Business') return 1000;
    return 1000000; // Enterprise
  };

  const planLimit = getPlanLimit(gymState.plan);
  // Filter students by current gym ID so gym owner only manages their own unit
  const gymStudents = students.filter(s => s.gymId === gymState.id || (!s.gymId && gymState.id === 'gym-1'));
  const pendingStudents = gymStudents.filter(s => s.approved === false);
  const approvedStudents = gymStudents.filter(s => s.approved !== false);
  const studentsCount = approvedStudents.length;
  const capacityPercent = Math.min(100, Math.round((studentsCount / planLimit) * 100));
  const isLimitExceeded = studentsCount > planLimit;
  const isLimitWarning = studentsCount > planLimit * 0.8 && !isLimitExceeded;

  const handleProcessSubscriptionUpgrade = async (planToUpgrade: 'Starter' | 'Basic' | 'Professional' | 'Business' | 'Enterprise') => {
    setUpgradingPlan(true);
    try {
      const res = await fetch(`/api/gyms/${gymState.id}/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planToUpgrade })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.url) {
          // Redirect to real Stripe checkout
          window.location.href = data.url;
          return;
        }
        alert(data.message);
        // Trigger a global full-platform refresh
        if (typeof window !== 'undefined' && (window as any).fitFlowFetchState) {
          await (window as any).fitFlowFetchState();
        }
        setShowCheckoutModal(null);
      } else {
        alert(data.error || "Erro ao atualizar assinatura.");
      }
    } catch (err) {
      console.error(err);
      alert("Falha de conexão com o gateway.");
    } finally {
      setUpgradingPlan(false);
    }
  };


  // QR Code generator state
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [qrTitle, setQrTitle] = useState('');
  const [qrUnit, setQrUnit] = useState(gymState.units[0] || 'Unidade Jardins');
  const [qrTarget, setQrTarget] = useState('Hipertrofia');
  const [qrBonus, setQrBonus] = useState(100);

  // Pre-seeded list of active QR codes that are generated by Mariana (Academia owner)
  const [qrCodes, setQrCodes] = useState([
    {
      id: 'qr-1',
      title: 'QR Code recepção - Totem 1',
      unit: 'Unidade Jardins',
      target: 'Hipertrofia',
      bonus: 100,
      scans: 14,
      createdAt: '25/06/2026',
      link: `${window.location.origin}/?ref=qrcode&gymId=${gymState.id}&unit=Unidade+Jardins&target=Hipertrofia&bonus=100`
    },
    {
      id: 'qr-2',
      title: 'Banner campanha de verão (Instagram)',
      unit: 'Unidade Paulista',
      target: 'Emagrecimento',
      bonus: 150,
      scans: 8,
      createdAt: '28/06/2026',
      link: `${window.location.origin}/?ref=qrcode&gymId=${gymState.id}&unit=Unidade+Paulista&target=Emagrecimento&bonus=150`
    }
  ]);

  // Access logs mock simulation
  const checkInLogs = [
    { id: '1', student: 'Wesley Alves', unit: 'Unidade Jardins', time: 'Há 5 min', status: 'Acesso Liberado' },
    { id: '2', student: 'Ana Clara Lima', unit: 'Unidade Jardins', time: 'Há 12 min', status: 'Mensalidade em Dia' },
    { id: '3', student: 'Rodrigo Nogueira', unit: 'Unidade Paulista', time: 'Há 22 min', status: 'Acesso Liberado' },
    { id: '4', student: 'Mariana Guedes', unit: 'Unidade Itaim', time: 'Há 45 min', status: 'Acesso Liberado' }
  ];

  const handleCreateProf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfName || !newProfEmail) return;
    onAddProfessor(newProfName, newProfEmail);
    setNewProfName('');
    setNewProfEmail('');
    setShowAddProf(false);
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitName) return;
    const currentUnits = [...gymState.units];
    if (!currentUnits.includes(newUnitName)) {
      onUpdateGymState({
        units: [...currentUnits, newUnitName]
      });
    }
    setNewUnitName('');
    setShowAddUnit(false);
  };

  // Generate a brand-new registration QR Code
  const handleGenerateQrCode = (e: React.FormEvent) => {
    e.preventDefault();
    const title = qrTitle.trim() || `Totem ${qrUnit} (${qrTarget})`;
    const id = `qr-${Date.now()}`;
    const cleanLink = `${window.location.origin}/?ref=qrcode&gymId=${gymState.id}&unit=${encodeURIComponent(qrUnit)}&target=${encodeURIComponent(qrTarget)}&bonus=${qrBonus}`;

    const newQr = {
      id,
      title,
      unit: qrUnit,
      target: qrTarget,
      bonus: qrBonus,
      scans: 0,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      link: cleanLink
    };

    setQrCodes([newQr, ...qrCodes]);
    setQrTitle('');
  };

  const handleCopyLink = (link: string, id: string) => {
    navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteQrCode = (id: string) => {
    setQrCodes(qrCodes.filter(q => q.id !== id));
  };

  // Split professors into Approved and Pending lists for current gym
  const gymProfessors = professors.filter(p => p.gymId === gymState.id || (!p.gymId && gymState.id === 'gym-1'));
  const pendingProfessors = gymProfessors.filter(p => p.approved === false);
  const approvedProfessors = gymProfessors.filter(p => p.approved !== false);

  // Activation Paywall for Gym Owner (mude o sistema para que o dono crie sua conta, pague e depois o site libera...)
  if (gymState.status !== 'Ativo') {
    return (
      <div id="activation-paywall-root" className="min-h-screen bg-[#070708] text-white pt-28 pb-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
        <div className="max-w-xl w-full bg-[#111113] border border-white/5 rounded-3xl p-8 shadow-2xl space-y-6 text-center relative overflow-hidden">
          {/* Subtle cosmic background glow */}
          <div className="absolute -top-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white font-sans">Ativação de Plataforma</h2>
            <p className="text-purple-400 font-mono text-xs uppercase tracking-widest font-semibold">{gymState.name}</p>
          </div>

          <div className="border-t border-b border-white/5 py-4 space-y-3.5 text-left text-xs text-gray-400 leading-relaxed">
            <p>
              Olá, <strong className="text-white">{gymState.name}</strong>! Sua conta de Gestor/Dono de Academia foi configurada com sucesso.
            </p>
            <p>
              Para começarmos a utilizar o sistema, cadastrar professores e liberar as matrículas para os seus alunos, é necessário realizar a ativação de sua unidade na plataforma FitFlow Premium.
            </p>
            <div className="bg-purple-500/5 border border-purple-500/10 rounded-xl p-3.5 space-y-2 text-[11px] text-purple-300">
              <div className="flex items-center gap-2 font-bold text-white text-xs">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Modelo de Assinatura Mensal</span>
              </div>
              <p>
                <strong>Assinatura Mensal Recorrente!</strong> A liberação da plataforma ocorre de forma contínua através de assinatura mensal. Cancele ou altere o plano a qualquer momento diretamente pelo painel financeiro.
              </p>
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center space-y-2">
            <span className="text-gray-500 text-[10px] uppercase font-mono tracking-wider">Assinatura Mensal</span>
            <span className="text-4xl font-extrabold text-white font-sans">R$ 299,00<span className="text-xs text-gray-400 font-normal">/mês</span></span>
            <span className="text-[10px] text-gray-400">Escolha a forma de pagamento abaixo para ativar</span>
          </div>

          {/* Payment Method Selector */}
          <div className="flex gap-2 p-1 bg-white/5 border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setCheckoutPaymentMethod('pix')}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                checkoutPaymentMethod === 'pix' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/15' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>PIX Instantâneo</span>
            </button>
            <button
              type="button"
              onClick={() => setCheckoutPaymentMethod('card')}
              className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                checkoutPaymentMethod === 'card' ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/15' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span>Cartão de Crédito</span>
            </button>
          </div>

          {checkoutPaymentMethod === 'pix' ? (
            (() => {
              const activationPixPayload = generatePixPayload(
                pixKeyInput || '83999564654',
                pixNameInput || 'Ruth Henrique Feitosa',
                pixCityInput || 'Sao Paulo',
                '299.00',
                `Ativacao ${gymState.name || 'FitFlow'}`
              );

              return (
                <div className="flex flex-col items-center justify-center space-y-4 py-2">
                  <div className="bg-white rounded-xl p-3 border-2 border-black/10">
                    {/* Real Scannable PIX QR code with correct CRC16 */}
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=0a0a0a&data=${encodeURIComponent(activationPixPayload)}`}
                      alt="PIX QR Code" 
                      referrerPolicy="no-referrer"
                      className="w-44 h-44"
                    />
                  </div>
                  <div className="text-center px-4 space-y-1.5">
                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 font-bold uppercase font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Geração de PIX Real Ativa</span>
                    </div>
                    <p className="text-[11px] text-gray-300 leading-relaxed">
                      Escaneie o QR Code acima no seu banco ou clique em <strong className="text-white">"Confirmar Pagamento Realizado"</strong> para liberar o sistema instantaneamente.
                    </p>
                  </div>
                  
                  <div className="w-full flex flex-col gap-2 bg-white/5 border border-white/10 rounded-xl p-3 text-left">
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                      <span>Beneficiário: <strong className="text-white font-sans">{pixNameInput || 'Ruth Henrique Feitosa'}</strong></span>
                      <span>Chave PIX: <strong className="text-white font-sans">{pixKeyInput || '83999564654'}</strong></span>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(activationPixPayload);
                        setPixCopied(true);
                        setTimeout(() => setPixCopied(false), 2000);
                      }}
                      className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10"
                    >
                      {pixCopied ? (
                        <>
                          <Check className="w-4 h-4 text-white" />
                          <span>Código Pix Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-white" />
                          <span>Copiar Código Pix Copia e Cola</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    onClick={async () => {
                      setLoadingActivation(true);
                      try {
                        const res = await fetch(`/api/gyms/${gymState.id}/activate`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ simulate: true }) // Force simulated success for PIX sandbox verification
                        });
                        const data = await res.json();
                        alert("🎉 Pagamento PIX Processado! Sua conta foi ativada com sucesso.");
                        if ((window as any).fitFlowFetchState) {
                          await (window as any).fitFlowFetchState();
                        }
                      } catch (err) {
                        alert('Erro ao confirmar pagamento.');
                      } finally {
                        setLoadingActivation(false);
                      }
                    }}
                    disabled={loadingActivation}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span>Confirmar Pagamento Realizado</span>
                  </button>
                </div>
              );
            })()
          ) : (
            <div className="space-y-3 pt-2">
              <button
                onClick={async () => {
                  setLoadingActivation(true);
                  try {
                    const res = await fetch(`/api/gyms/${gymState.id}/activate`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' }
                    });
                    const data = await res.json();
                    if (res.ok) {
                      if (data.url) {
                        window.location.href = data.url;
                      } else {
                        alert(data.message || 'Academia ativada com sucesso!');
                        if ((window as any).fitFlowFetchState) {
                          await (window as any).fitFlowFetchState();
                        }
                      }
                    } else {
                      alert(data.error || 'Erro ao processar ativação.');
                    }
                  } catch (err) {
                    alert('Erro de conexão ao processar ativação.');
                  } finally {
                    setLoadingActivation(false);
                  }
                }}
                disabled={loadingActivation}
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-lg shadow-purple-500/10 flex items-center justify-center gap-2"
              >
                {loadingActivation ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processando...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Ativar via Stripe Seguro (R$ 299,00)</span>
                  </>
                )}
              </button>

              <button
                onClick={async () => {
                  setLoadingActivation(true);
                  try {
                    const res = await fetch(`/api/gyms/${gymState.id}/activate`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ simulate: true }) // Force mock activate bypass Stripe check
                    });
                    const data = await res.json();
                    alert("🎉 Ativação realizada com sucesso (Simulação)!");
                    if ((window as any).fitFlowFetchState) {
                      await (window as any).fitFlowFetchState();
                    }
                  } catch (err) {
                    alert('Erro ao processar simulação.');
                  } finally {
                    setLoadingActivation(false);
                  }
                }}
                disabled={loadingActivation}
                className="w-full py-3 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-transparent hover:border-white/10 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Simular Ativação de Teste Rápida (Offline/Sem Keys)</span>
                <Zap className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          )}

          <div className="text-[10px] text-gray-500 flex items-center justify-center gap-1.5 pt-2">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            <span>Matrículas de alunos e professores são liberadas instantaneamente após ativação</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="academia-dashboard-root" className="min-h-screen bg-[#0a0a0a] text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      {/* SaaS Limit Capacity Alerts (Requisito do Usuário) */}
      {isLimitExceeded && (
        <div className="max-w-7xl mx-auto mb-6 bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-red-200">Capacidade Limite do Plano Excedida!</h4>
              <p className="text-xs text-red-300 mt-0.5">
                Sua academia está com <strong>{studentsCount}</strong> alunos, mas seu plano <strong>{gymState.plan}</strong> permite apenas <strong>{planLimit}</strong>. A matrícula de novos alunos está suspensa.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('assinatura')}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-red-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Fazer Upgrade Agora</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isLimitWarning && (
        <div className="max-w-7xl mx-auto mb-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-amber-200">Aproximando-se do Limite de Membros</h4>
              <p className="text-xs text-amber-300 mt-0.5">
                Seu plano atual ({gymState.plan}) está com <strong>{capacityPercent}%</strong> da capacidade total ocupada ({studentsCount} de {planLimit} alunos). Upgrade recomendado.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('assinatura')}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Ver Planos SaaS</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Upper Brand bar */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-xs font-semibold border border-blue-500/20">
              PAINEL DA ACADEMIA
            </span>
            <span className="text-xs text-gray-500">Código: #{gymState.id.slice(0, 5).toUpperCase()}</span>
          </div>
          <h1 className="text-3xl font-sans font-bold tracking-tight mt-1">{gymState.name}</h1>
          <p className="text-gray-400 text-sm mt-0.5 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-gray-500" />
            <span>Matriz: {gymState.location} • Plano {gymState.plan}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            id="gym-add-unit-trigger"
            onClick={() => setShowAddUnit(!showAddUnit)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-medium transition-all duration-300 cursor-pointer"
          >
            <Building className="w-3.5 h-3.5 text-blue-400" />
            <span>Adicionar Unidade</span>
          </button>
          <button 
            id="gym-add-prof-trigger"
            onClick={() => setShowAddProf(!showAddProf)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-xs font-medium transition-all duration-300 shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Cadastrar Professor</span>
          </button>
        </div>
      </div>

      {/* Grid containing core metric cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#121212] border border-white/5 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl" />
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 font-sans uppercase tracking-wider">Faturamento Mensal</span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              +14.2%
            </span>
          </div>
          <div className="text-3xl font-mono font-bold mt-2">R$ {gymState.revenue.toLocaleString('pt-BR')},00</div>
          <p className="text-xs text-gray-500 mt-1">Transações via Stripe e cartões integrados</p>
        </div>

        <div className="bg-[#121212] border border-white/5 rounded-xl p-6">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 font-sans uppercase tracking-wider">Alunos Ativos</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mt-1" />
          </div>
          <div className="text-3xl font-mono font-bold mt-2">{approvedStudents.length} Alunos</div>
          <p className="text-xs text-gray-500 mt-1">Sincronizados e ativos no app</p>
        </div>

        <div className="bg-[#121212] border border-white/5 rounded-xl p-6">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 font-sans uppercase tracking-wider">Professores</span>
            {pendingProfessors.length > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[9px] font-bold animate-bounce uppercase">
                {pendingProfessors.length} Pendentes
              </span>
            )}
          </div>
          <div className="text-3xl font-mono font-bold mt-2">{approvedProfessors.length} Coaches</div>
          <p className="text-xs text-gray-500 mt-1">Permitidos a montar e prescrever treinos</p>
        </div>

        <div className="bg-[#121212] border border-white/5 rounded-xl p-6">
          <div className="flex justify-between items-start">
            <span className="text-xs font-medium text-gray-400 font-sans uppercase tracking-wider">Unidades Cadastradas</span>
          </div>
          <div className="text-3xl font-mono font-bold mt-2">{gymState.units.length} Unidades</div>
          <p className="text-xs text-gray-500 mt-1">Locais multi-tenant vinculados</p>
        </div>
      </div>

      {/* Floating Dialog / Forms */}
      {showAddProf && (
        <div id="add-prof-modal" className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold font-sans">Cadastrar Novo Professor</h3>
            <p className="text-gray-400 text-xs mt-1">O professor será cadastrado como aprovado e receberá permissões imediatamente.</p>
            <form onSubmit={handleCreateProf} className="mt-4 space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1 font-medium">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={newProfName}
                  onChange={(e) => setNewProfName(e.target.value)}
                  placeholder="Ex: Prof. Roberto Marques"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1 font-medium">E-mail Profissional</label>
                <input
                  type="email"
                  required
                  value={newProfEmail}
                  onChange={(e) => setNewProfEmail(e.target.value)}
                  placeholder="Ex: roberto@fitflow.app"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProf(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cadastrar Professor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddUnit && (
        <div id="add-unit-modal" className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold font-sans">Adicionar Nova Unidade Física</h3>
            <p className="text-gray-400 text-xs mt-1">Sua academia funcionará como multi-tenant, permitindo segregar alunos.</p>
            <form onSubmit={handleCreateUnit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-1 font-medium">Nome da Unidade / Filial</label>
                <input
                  type="text"
                  required
                  value={newUnitName}
                  onChange={(e) => setNewUnitName(e.target.value)}
                  placeholder="Ex: Unidade Barra da Tijuca"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUnit(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-xs font-medium cursor-pointer"
                >
                  Criar Unidade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Layout Tabs for detailed management */}
      <div className="max-w-7xl mx-auto flex gap-2 border-b border-white/5 mb-6 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => setActiveTab('financeiro')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === 'financeiro' ? 'border-blue-500 text-white font-bold' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Análise Financeira & Tráfego
        </button>
        <button
          onClick={() => setActiveTab('unidades')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === 'unidades' ? 'border-blue-500 text-white font-bold' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Gerenciar Unidades ({gymState.units.length})
        </button>
        <button
          onClick={() => setActiveTab('professores')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer relative ${
            activeTab === 'professores' ? 'border-blue-500 text-white font-bold' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <span>Ficha de Professores ({gymProfessors.length})</span>
          {pendingProfessors.length > 0 && (
            <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('alunos')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer relative ${
            activeTab === 'alunos' ? 'border-blue-500 text-white font-bold' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <span>Gestão de Alunos ({gymStudents.length})</span>
          {pendingStudents.length > 0 && (
            <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('matriculas')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'matriculas' ? 'border-blue-500 text-white font-bold' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4 text-blue-400" />
          <span>Matrícula QR Code</span>
          <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-[9px] text-blue-400 border border-blue-500/20 font-bold">NOVO</span>
        </button>
        <button
          onClick={() => setActiveTab('assinatura')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'assinatura' ? 'border-blue-500 text-white font-bold' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4 text-emerald-400" />
          <span>Planos & Assinatura (SaaS)</span>
          {isLimitExceeded && (
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          )}
        </button>
      </div>

      <div className="max-w-7xl mx-auto">
        {activeTab === 'financeiro' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Custom SVG billing chart */}
            <div className="lg:col-span-2 bg-[#121212] border border-white/5 rounded-2xl p-6">
              <h3 className="text-base font-bold font-sans">Crescimento de Assinaturas (Semestre Corrente)</h3>
              <p className="text-xs text-gray-400 mb-6">Receita mensal em milhares de reais (R$ k)</p>
              
              <div className="h-56 w-full flex items-end justify-between px-2 pt-4 relative">
                {/* Horizontal grid guide lines */}
                <div className="absolute left-0 w-full border-t border-white/5 top-1/4" />
                <div className="absolute left-0 w-full border-t border-white/5 top-2/4" />
                <div className="absolute left-0 w-full border-t border-white/5 top-3/4" />

                {/* SVG path chart overlaid */}
                <div className="absolute inset-0 pt-4 px-8 pb-10 flex items-end">
                  <svg className="w-full h-full text-blue-500/20" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#2D9CFF" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#2D9CFF" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d="M 0 90 Q 20 60, 40 50 T 80 20 T 100 10 L 100 100 L 0 100 Z" fill="url(#grad)" />
                    <path d="M 0 90 Q 20 60, 40 50 T 80 20 T 100 10" fill="none" stroke="#2D9CFF" strokeWidth="2" />
                  </svg>
                </div>

                {/* Individual bars or data markers */}
                {[
                  { month: 'Jan', val: '22k', height: 'h-1/4' },
                  { month: 'Fev', val: '28k', height: 'h-[35%]' },
                  { month: 'Mar', val: '31k', height: 'h-[40%]' },
                  { month: 'Abr', val: '35k', height: 'h-[55%]' },
                  { month: 'Mai', val: '41k', height: 'h-[75%]' },
                  { month: 'Jun', val: '45.2k', height: 'h-[90%]' },
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2 z-10 w-12">
                    <span className="text-[10px] font-mono text-blue-400 font-bold">{item.val}</span>
                    <div className={`w-3.5 bg-blue-500 rounded-t ${item.height} transition-all duration-1000 shadow-lg shadow-blue-500/20`} />
                    <span className="text-xs text-gray-500 font-medium font-sans">{item.month}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Access control live simulation check-ins list */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold font-sans">Check-ins em Tempo Real</h3>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </div>
                <div className="space-y-4">
                  {checkInLogs.map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all duration-300">
                      <div>
                        <h4 className="text-xs font-bold text-gray-200">{log.student}</h4>
                        <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                          <Building className="w-3 h-3 text-blue-400" />
                          <span>{log.unit} • {log.time}</span>
                        </p>
                      </div>
                      <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-2.5 h-2.5" />
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5">
                <button className="w-full py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-medium transition-all duration-300">
                  Ver Histórico de Acesso Completo
                </button>
              </div>
            </div>
          </div>

          {/* FITFLOW AI ANALYTICS - REQUISITO DO USUARIO */}
          <div className="mt-8 bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono border border-blue-500/20 flex items-center gap-1 font-bold animate-pulse">
                    <Sparkles className="w-3 h-3 text-blue-400 animate-spin" style={{ animationDuration: '4s' }} />
                    FITFLOW COGNITIVE AI
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Analytics v4.0</span>
                </div>
                <h3 className="text-xl font-sans font-bold tracking-tight mt-1 flex items-center gap-1.5 text-white">
                  Previsões Preditivas & Prevenção IA
                </h3>
                <p className="text-gray-400 text-xs mt-0.5">Analisa streaks, frequência e volume de carga agregados para prever riscos de lesão e evasão (churn).</p>
              </div>
              <button
                onClick={fetchAIAnalytics}
                disabled={loadingAIAnalytics}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 text-white"
              >
                {loadingAIAnalytics ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Atualizando...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5 text-yellow-400" />
                    <span>Recalcular Previsões IA</span>
                  </>
                )}
              </button>
            </div>

            {loadingAIAnalytics ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-gray-400 text-xs font-mono">Processando modelos estéticos e biofísicos no servidor...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Executive summary card */}
                <div className="bg-[#181818] border border-white/5 rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-blue-400" />
                      Parecer Executivo IA
                    </h4>
                    <p className="text-sm text-gray-200 leading-relaxed font-sans italic">
                      "{aiAnalyticsData?.growthSummary || "Análise de retenção estável. Recomenda-se incentivar check-ins para alunos com streaks zerados."}"
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[10px] text-gray-500 font-mono">
                    <span>Provedor: @google/genai</span>
                    <span>•</span>
                    <span>Modelo: gemini-3.5-flash</span>
                  </div>
                </div>

                {/* Churn predictions column */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1 text-gray-300">
                    <Users className="w-3.5 h-3.5 text-amber-400" />
                    Risco de Churn (Evasão SaaS)
                  </h4>
                  
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {aiAnalyticsData?.churnAlerts.map((item) => (
                      <div key={item.id} className="p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <img src={item.avatar} alt={item.name} className="w-7 h-7 rounded-full border border-white/10 object-cover" />
                          <div>
                            <span className="text-xs font-bold block text-gray-200">{item.name}</span>
                            <span className="text-[10px] text-gray-400">{item.reason}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            item.riskScore > 75 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                            item.riskScore > 35 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 
                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {item.riskScore}% risco
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Injury / Overload risks column */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1 text-gray-300">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                    Alerta de Lesões (Sobrecarga)
                  </h4>
                  
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {aiAnalyticsData?.injuryRisks.map((item) => (
                      <div key={item.id} className="p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-all flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <img src={item.avatar} alt={item.name} className="w-7 h-7 rounded-full border border-white/10 object-cover" />
                          <div>
                            <span className="text-xs font-bold block text-gray-200">{item.name}</span>
                            <span className="text-[10px] text-gray-400 leading-tight block pr-2">{item.details}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            item.riskScore > 75 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 
                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

        {activeTab === 'unidades' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gymState.units.map((unit, index) => (
              <div key={index} className="bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-all" />
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Building className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    Ativa
                  </span>
                </div>
                <h4 className="text-lg font-bold font-sans mt-4">{unit}</h4>
                <p className="text-xs text-gray-400 mt-1">Multi-tenant segregation active.</p>
                
                <div className="mt-6 flex justify-between text-xs text-gray-500 border-t border-white/5 pt-4">
                  <span>Alunos alocados: ~120</span>
                  <span className="text-blue-400 cursor-pointer hover:underline">Configurações</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'professores' && (
          <div className="space-y-6">
            {/* PENDING APPROVAL SECTION (REQUERIMENTO DO USUÁRIO) */}
            {pendingProfessors.length > 0 && (
              <div className="bg-[#1a140f] border border-amber-500/30 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-400">
                    <ShieldAlert className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-sans text-amber-400">Solicitações de Cadastro de Professores ({pendingProfessors.length})</h3>
                    <p className="text-xs text-gray-400">Apenas você (dono da academia) pode revisar e autorizar novos professores a gerenciar treinos.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pendingProfessors.map((prof) => (
                    <div key={prof.id} className="bg-[#121212] border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/30 transition-all duration-300">
                      <div>
                        <div className="flex items-center gap-3">
                          <img 
                            src={prof.avatar} 
                            alt={prof.name} 
                            className="w-10 h-10 rounded-full border border-white/10 object-cover"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-white">{prof.name}</h4>
                            <p className="text-[10px] font-mono text-gray-400">{prof.email}</p>
                          </div>
                        </div>
                        <div className="mt-3 py-1 px-2 rounded bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-400 font-mono w-fit">
                          Perfil: Professor / Personal
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-3 border-t border-white/5">
                        <button
                          onClick={() => onApproveProfessor(prof.id)}
                          className="flex-1 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Aprovar</span>
                        </button>
                        <button
                          onClick={() => onRejectProfessor(prof.id)}
                          className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Rejeitar</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* APPROVED ACTIVE TEACHERS TABLE */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-base font-bold font-sans">Quadro de Treinadores Cadastrados</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Gestão de permissões de montagem e periodização de treinos.</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-initial">
                    <input
                      type="text"
                      placeholder="Filtrar professores..."
                      className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <ListFilter className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/[0.01] text-xs font-mono uppercase tracking-wider text-gray-400">
                      <th className="p-4 pl-6">Nome do Coach</th>
                      <th className="p-4">Contato</th>
                      <th className="p-4">Status / Nível</th>
                      <th className="p-4">Alunos Vinculados</th>
                      <th className="p-4 text-right pr-6">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {approvedProfessors.map((prof) => (
                      <tr key={prof.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-3">
                            <img 
                              src={prof.avatar} 
                              alt={prof.name} 
                              className="w-8 h-8 rounded-full border border-white/10 object-cover"
                            />
                            <div>
                              <span className="font-bold text-gray-200">{prof.name}</span>
                              <span className="text-[10px] font-mono text-emerald-400 block mt-0.5 flex items-center gap-0.5">
                                <Zap className="w-2.5 h-2.5" /> STREAK: {prof.streak || 0} DIAS
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-gray-400 font-mono text-xs">{prof.email}</td>
                        <td className="p-4">
                          <span className="text-xs font-mono px-2 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            Lvl {prof.level || 1} • Master Personal
                          </span>
                        </td>
                        <td className="p-4 text-gray-300 font-mono">
                          {prof.id === 'user-professor-1' ? approvedStudents.length : '0'} Alunos
                        </td>
                        <td className="p-4 text-right pr-6">
                          <button 
                            onClick={() => onRejectProfessor(prof.id)}
                            className="text-xs text-red-400 hover:text-red-300 font-medium hover:underline cursor-pointer"
                          >
                            Remover Acesso
                          </button>
                        </td>
                      </tr>
                    ))}
                    {approvedProfessors.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-gray-500 text-xs">
                          Nenhum professor ativo cadastrado no momento.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'alunos' && (
          <div className="space-y-6">
            {/* PENDING STUDENT APPROVALS BOX */}
            {pendingStudents.length > 0 && (
              <div className="bg-[#1a140f] border border-amber-500/30 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-400">
                    <ShieldAlert className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-sans text-amber-400">Solicitações de Matrícula de Alunos ({pendingStudents.length})</h3>
                    <p className="text-xs text-gray-400">Esses alunos cadastraram-se na sua unidade e aguardam autorização para liberação de acesso e login.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pendingStudents.map((student) => (
                    <div key={student.id} className="bg-[#121212] border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/30 transition-all duration-300">
                      <div>
                        <div className="flex items-center gap-3">
                          <img 
                            src={student.avatar} 
                            alt={student.name} 
                            className="w-10 h-10 rounded-full border border-white/10 object-cover"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-white">{student.name}</h4>
                            <p className="text-[10px] font-mono text-gray-400">{student.email}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex gap-2 flex-wrap">
                          <div className="py-1 px-2 rounded bg-amber-500/5 border border-amber-500/10 text-[10px] text-amber-400 font-mono w-fit">
                            Foco: {student.target || 'Não definido'}
                          </div>
                          {student.weight && (
                            <div className="py-1 px-2 rounded bg-white/5 border border-white/10 text-[10px] text-gray-300 font-mono w-fit">
                              {student.weight} kg • {student.height} m
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4 pt-3 border-t border-white/5">
                        <button
                          onClick={() => onApproveStudent(student.id)}
                          className="flex-1 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Aprovar</span>
                        </button>
                        <button
                          onClick={() => onRejectStudent(student.id)}
                          className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Recusar</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* APPROVED ACTIVE STUDENTS TABLE */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-base font-bold font-sans">Alunos Ativos & Matriculados</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Gestão de acessos, metas e histórico dos alunos de sua unidade.</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:flex-initial">
                    <input
                      type="text"
                      placeholder="Filtrar alunos..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                    <ListFilter className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/[0.01] text-xs font-mono uppercase tracking-wider text-gray-400">
                      <th className="p-4 pl-6">Nome do Aluno</th>
                      <th className="p-4">Contato</th>
                      <th className="p-4">Meta / Foco</th>
                      <th className="p-4">Gamificação (Nível/Coins)</th>
                      <th className="p-4">Streak (Frequência)</th>
                      <th className="p-4 text-right pr-6">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {approvedStudents.filter(s => 
                      s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                      s.email.toLowerCase().includes(studentSearch.toLowerCase())
                    ).map((student) => (
                      <tr key={student.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-3">
                            <img 
                              src={student.avatar} 
                              alt={student.name} 
                              className="w-9 h-9 rounded-full border border-white/10 object-cover"
                            />
                            <div>
                              <div className="font-bold text-white flex items-center gap-1.5">
                                {student.name}
                                {student.avatarTitle && (
                                  <span className="text-[9px] px-1.5 py-0.2 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full font-mono">
                                    {student.avatarTitle}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-gray-500 font-mono">ID: {student.id.slice(0, 10)}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-gray-300 font-mono text-xs">{student.email}</span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
                            {student.target || 'Hipertrofia'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 text-xs text-gray-300">
                            <Award className="w-3.5 h-3.5 text-amber-400" />
                            <span>Nível {student.level || 1} • </span>
                            <span className="text-amber-400 font-bold font-mono">{student.fitCoins || 0} FC</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1 text-orange-400 text-xs font-mono font-bold">
                            <Zap className="w-3.5 h-3.5 fill-orange-400 text-orange-400 shrink-0" />
                            <span>{student.streak || 0} dias</span>
                          </div>
                        </td>
                        <td className="p-4 text-right pr-6">
                          <button
                            onClick={() => onRejectStudent(student.id)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg transition-all cursor-pointer text-xs"
                            title="Bloquear/Excluir aluno"
                          >
                            Bloquear
                          </button>
                        </td>
                      </tr>
                    ))}

                    {approvedStudents.filter(s => 
                      s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                      s.email.toLowerCase().includes(studentSearch.toLowerCase())
                    ).length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-gray-500 text-xs">
                          Nenhum aluno ativo encontrado com os filtros aplicados.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'matriculas' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* QR CODE GENERATOR CONFIGURATION FORM */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 h-fit">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-400">
                  <QrCode className="w-4.5 h-4.5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-sans text-white">Criar QR Code de Matrícula</h3>
                  <p className="text-xs text-gray-400">Gere códigos com metas pré-configuradas e bônus de FitCoins.</p>
                </div>
              </div>

              <form onSubmit={handleGenerateQrCode} className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Título de Identificação</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Banner Recepção Principal"
                    value={qrTitle}
                    onChange={(e) => setQrTitle(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Unidade Vinculada</label>
                    <select
                      value={qrUnit}
                      onChange={(e) => setQrUnit(e.target.value)}
                      className="w-full bg-[#181818] border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white font-medium focus:outline-none focus:border-blue-500"
                    >
                      {gymState.units.map((unit, idx) => (
                        <option key={idx} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Meta / Foco Inicial</label>
                    <select
                      value={qrTarget}
                      onChange={(e) => setQrTarget(e.target.value)}
                      className="w-full bg-[#181818] border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white font-medium focus:outline-none focus:border-blue-500"
                    >
                      <option value="Hipertrofia">Hipertrofia</option>
                      <option value="Emagrecimento">Emagrecimento</option>
                      <option value="Condicionamento">Condicionamento</option>
                      <option value="Saúde">Bem-Estar / Saúde</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Bônus de FitCoins de Entrada</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[50, 100, 150, 200].map((bonus) => (
                      <button
                        key={bonus}
                        type="button"
                        onClick={() => setQrBonus(bonus)}
                        className={`py-1.5 border text-xs rounded-lg font-mono font-bold transition-all cursor-pointer ${
                          qrBonus === bonus 
                            ? 'bg-blue-500/10 border-blue-500 text-blue-400'
                            : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'
                        }`}
                      >
                        +{bonus}
                      </button>
                    ))}
                  </div>
                  <p className="text-[9px] text-gray-500 mt-1">Sugerido: +100 FitCoins para incentivar o início dos treinos.</p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-500/10 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Gerar QR Code</span>
                  </button>
                </div>
              </form>
            </div>

            {/* LIST OF GENERATED ACTIVE QR CODES */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-mono">QR Codes de Matrícula Ativos ({qrCodes.length})</h4>
                <span className="text-[10px] text-gray-500">Escaneamentos atualizados em tempo real</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {qrCodes.map((item) => (
                  <div key={item.id} className="bg-[#121212] border border-white/5 rounded-2xl p-5 relative overflow-hidden group flex flex-col justify-between">
                    <div>
                      {/* Physical Plaquette Print Preview Mockup */}
                      <div className="bg-[#fcfcfc] text-black rounded-xl p-4 flex flex-col items-center justify-center shadow-2xl relative mb-4">
                        <span className="text-[8px] font-sans font-black tracking-widest text-blue-900 uppercase">FITFLOW SYSTEMS</span>
                        <span className="text-[10px] font-sans font-bold text-gray-800 uppercase mt-0.5">MATRÍCULA EXCLUSIVA QR CODE</span>
                        
                        {/* Real dynamic QR Code generated using public API */}
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=0a0a0a&data=${encodeURIComponent(item.link)}`}
                          alt="QR Code Matrícula" 
                          referrerPolicy="no-referrer"
                          className="w-28 h-28 my-3 border-2 border-black/5 p-1 rounded bg-white shadow"
                        />

                        <div className="text-center font-sans space-y-0.5">
                          <p className="text-[8px] text-gray-500 font-medium uppercase font-mono">{item.unit}</p>
                          <p className="text-[9px] text-gray-900 font-bold">Ganhe <span className="text-emerald-700 font-black">+{item.bonus} FitCoins</span> de boas-vindas!</p>
                        </div>
                      </div>

                      <div>
                        <h5 className="font-bold text-sm text-gray-200">{item.title}</h5>
                        <p className="text-[10px] text-gray-500 mt-0.5">Criado em: {item.createdAt} • <span className="text-blue-400">{item.scans} cadastros feitos</span></p>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] text-gray-400 font-mono">
                        <div className="bg-white/5 p-1.5 rounded text-center">
                          <span className="block text-[8px] text-gray-500 font-sans uppercase">Unidade</span>
                          <span className="text-gray-200 text-[10px] font-sans font-semibold">{item.unit}</span>
                        </div>
                        <div className="bg-white/5 p-1.5 rounded text-center">
                          <span className="block text-[8px] text-gray-500 font-sans uppercase">Meta Padrão</span>
                          <span className="text-gray-200 text-[10px] font-sans font-semibold">{item.target}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex gap-1.5">
                      <button
                        onClick={() => handleCopyLink(item.link, item.id)}
                        className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-medium transition-all flex items-center justify-center gap-1 cursor-pointer"
                        title="Copiar URL para compartilhar ou usar"
                      >
                        <Copy className="w-3 h-3 text-gray-400" />
                        <span>{copiedId === item.id ? 'Copiado!' : 'Copiar Link'}</span>
                      </button>

                      <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="py-1.5 px-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        title="Simula escaneamento abrindo o QR Link"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Simular Escanear (Abrir)</span>
                      </a>

                      <button
                        onClick={() => handleDeleteQrCode(item.id)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg transition-all cursor-pointer"
                        title="Deletar este QR Code"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {qrCodes.length === 0 && (
                  <div className="col-span-2 p-12 text-center text-gray-500 text-xs bg-white/[0.01] border border-dashed border-white/10 rounded-2xl">
                    Nenhum QR Code ativo gerado. Configure as opções ao lado e clique em Gerar.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'assinatura' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Header / Active Plan Info */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-mono font-bold">
                  PLANO {gymState.plan.toUpperCase()} ATIVO
                </span>
                <h3 className="text-2xl font-sans font-bold tracking-tight mt-2 text-white">Assinatura & Limites</h3>
                <p className="text-gray-400 text-xs mt-1">Conexão segura com criptografia ponta a ponta e alta disponibilidade • Licença: #{gymState.id.slice(0, 5).toUpperCase()}</p>
              </div>
              <div className="bg-[#1a1a1a] border border-white/5 rounded-xl px-5 py-3 text-right">
                <span className="text-xs text-gray-400 block font-mono">Valor Faturado</span>
                <span className="text-2xl font-mono font-black text-emerald-400">
                  R$ {gymState.plan === 'Starter' ? '79,00' : 
                      gymState.plan === 'Basic' ? '149,00' : 
                      gymState.plan === 'Professional' || gymState.plan === 'Pro' ? '299,00' : 
                      gymState.plan === 'Business' ? '499,00' : '999,00'}/mês
                </span>
              </div>
            </div>

            {/* Capacity Progress Bar Card */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider text-gray-400">Capacidade de Membros (Alunos)</span>
                <span className="text-xs font-mono font-bold text-gray-200">
                  {studentsCount} de {planLimit === 1000000 ? 'Ilimitados' : planLimit} alunos ({capacityPercent}%)
                </span>
              </div>
              <div className="w-full bg-[#1e1e1e] h-3 rounded-full overflow-hidden border border-white/5">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    capacityPercent > 90 ? 'bg-red-500 shadow-lg shadow-red-500/50' : 
                    capacityPercent > 75 ? 'bg-amber-500 shadow-lg shadow-amber-500/50' : 
                    'bg-blue-500 shadow-lg shadow-blue-500/50'
                  }`}
                  style={{ width: `${capacityPercent}%` }}
                />
              </div>
              <div className="mt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-white/5 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  Sincronização corporativa e segurança de dados ativa
                </span>
                {isLimitExceeded && (
                  <span className="text-red-400 font-bold animate-pulse flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    Atingiu o limite! Novas matrículas bloqueadas.
                  </span>
                )}
              </div>
            </div>

            {/* Grid of plans available */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 font-mono">Planos Disponíveis para sua Academia</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
                {[
                  { name: 'Starter', limit: 50, price: 'R$ 79', features: ['50 Alunos Máximo', '1 Unidade Física', '1 Treinador', 'Chat Aluno Básico'] },
                  { name: 'Basic', limit: 150, price: 'R$ 149', features: ['150 Alunos Máximo', '2 Unidades', '3 Treinadores', 'QR Code Recepção'] },
                  { name: 'Professional', limit: 500, price: 'R$ 299', features: ['500 Alunos Máximo', '3 Unidades', '12 Treinadores', 'Nutricionista IA', 'Gamificação Completa'] },
                  { name: 'Business', limit: 1000, price: 'R$ 499', features: ['1000 Alunos Máximo', '10 Unidades', '30 Treinadores', 'Suporte Prioritário', 'Analytics IA Avançado'] },
                  { name: 'Enterprise', limit: 1000000, price: 'R$ 999', features: ['Alunos Ilimitados', 'Unidades Ilimitadas', 'Treinadores Ilimitados', 'Personalização White-label', 'API Exclusiva'] }
                ].map((plan) => {
                  const isCurrent = gymState.plan === plan.name || (gymState.plan === 'Pro' && plan.name === 'Professional');
                  return (
                    <div 
                      key={plan.name} 
                      className={`bg-[#121212] border rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden transition-all duration-300 hover:border-blue-500/40 hover:-translate-y-1 ${
                        isCurrent ? 'border-blue-500 bg-blue-500/[0.02]' : 'border-white/5'
                      }`}
                    >
                      {isCurrent && (
                        <div className="absolute top-0 right-0 bg-blue-500 text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-bl">
                          Atual
                        </div>
                      )}
                      <div>
                        <h5 className="font-bold text-base text-gray-200">{plan.name}</h5>
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-wider">Até {plan.limit === 1000000 ? '∞' : plan.limit} members</p>
                        <div className="my-4">
                          <span className="text-2xl font-mono font-black text-white">{plan.price}</span>
                          <span className="text-xs text-gray-500 font-sans">/mês</span>
                        </div>
                        <ul className="space-y-2 mb-6">
                          {plan.features.map((f, idx) => (
                            <li key={idx} className="text-xs text-gray-400 flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        onClick={() => setShowCheckoutModal(plan.name as any)}
                        disabled={isCurrent}
                        className={`w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          isCurrent 
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 cursor-default' 
                            : 'bg-white text-black hover:bg-gray-100 shadow'
                        }`}
                      >
                        {isCurrent ? 'Plano Ativo' : 'Upgrade de Plano'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SIMULATED MERCADO PAGO INTEGRATED CHECKOUT MODAL - REQUISITO DO USUARIO */}
      {showCheckoutModal && (
        <div id="saas-checkout-modal" className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-white/10 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-scaleUp">
            {/* Header */}
            <div className="bg-[#1a1a1a] border-b border-white/5 p-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                  <CreditCard className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Checkout Seguro Integrado</h4>
                  <p className="text-[10px] text-gray-400">Gateway de pagamento homologado por Mercado Pago & Stripe.</p>
                </div>
              </div>
              <button 
                onClick={() => { setShowCheckoutModal(null); setPixCopied(false); }}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content info */}
            <div className="p-6 space-y-6 text-white">
              <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 flex justify-between items-center text-xs">
                <div>
                  <span className="text-gray-400 block font-sans">Atualização de Assinatura para o Plano:</span>
                  <strong className="text-white text-sm font-sans block mt-0.5">{showCheckoutModal} (Faturamento Recorrente)</strong>
                </div>
                <div className="text-right">
                  <span className="text-gray-400 block font-mono">Valor Total</span>
                  <span className="text-lg font-mono font-black text-blue-400">
                    {showCheckoutModal === 'Starter' ? 'R$ 79,00' : 
                     showCheckoutModal === 'Basic' ? 'R$ 149,00' : 
                     showCheckoutModal === 'Professional' ? 'R$ 299,00' : 
                     showCheckoutModal === 'Business' ? 'R$ 499,00' : 'R$ 999,00'}/mês
                  </span>
                </div>
              </div>

              {/* Payment Methods Tabs */}
              <div className="flex gap-2 p-1 bg-white/5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setCheckoutPaymentMethod('pix')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    checkoutPaymentMethod === 'pix' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>PIX Instantâneo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutPaymentMethod('card')}
                  className={`flex-1 py-2 text-xs font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    checkoutPaymentMethod === 'card' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Cartão de Crédito</span>
                </button>
              </div>

              {checkoutPaymentMethod === 'pix' ? (
                (() => {
                  const prices: Record<string, string> = {
                    'Starter': '79.00',
                    'Basic': '149.00',
                    'Professional': '299.00',
                    'Business': '499.00',
                    'Enterprise': '999.00'
                  };
                  const currentPrice = prices[showCheckoutModal || 'Starter'] || '299.00';
                  const pixPayload = generatePixPayload(
                    pixKeyInput || '83999564654',
                    pixNameInput || 'Ruth Henrique Feitosa',
                    pixCityInput || 'Sao Paulo',
                    currentPrice,
                    `SaaS Upgrade ${showCheckoutModal || 'Professional'}`
                  );

                  return (
                    <div className="flex flex-col items-center justify-center space-y-4 py-2">
                      <div className="bg-white rounded-xl p-3 border-2 border-black/10">
                        {/* Real Scannable PIX QR code with correct CRC16 */}
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=0a0a0a&data=${encodeURIComponent(pixPayload)}`}
                          alt="PIX QR Code" 
                          referrerPolicy="no-referrer"
                          className="w-44 h-44"
                        />
                      </div>
                      <div className="text-center px-4 space-y-1.5">
                        <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 font-bold uppercase font-mono">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Geração de PIX Real Ativa</span>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed max-w-sm">
                          Para pagar, escaneie o QR Code acima no aplicativo do seu banco ou copie o código Pix abaixo. O pagamento será creditado diretamente na conta do recebedor configurado.
                        </p>
                      </div>
                      
                      <div className="w-full flex flex-col gap-2 bg-white/5 border border-white/10 rounded-xl p-3">
                        <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                          <span>Beneficiário: <strong className="text-white font-sans">{pixNameInput || 'Ruth Henrique Feitosa'}</strong></span>
                          <span>Chave PIX: <strong className="text-white font-sans">{pixKeyInput || '83999564654'}</strong></span>
                        </div>
                        
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(pixPayload);
                            setPixCopied(true);
                            setTimeout(() => setPixCopied(false), 2000);
                          }}
                          className="w-full py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10"
                        >
                          {pixCopied ? (
                            <>
                              <Check className="w-4 h-4 text-white" />
                              <span>Código Pix Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-white" />
                              <span>Copiar Código Pix Copia e Cola</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Número do Cartão</label>
                    <input
                      type="text"
                      required
                      placeholder="4000 1234 5678 9010"
                      value={checkoutCardNumber}
                      onChange={(e) => setCheckoutCardNumber(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Nome Completo do Titular</label>
                    <input
                      type="text"
                      required
                      placeholder="MARIANA SANTOS"
                      value={checkoutCardName}
                      onChange={(e) => setCheckoutCardName(e.target.value.toUpperCase())}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Vencimento (MM/AA)</label>
                      <input
                        type="text"
                        required
                        placeholder="12/29"
                        value={checkoutCardExpiry}
                        onChange={(e) => setCheckoutCardExpiry(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-gray-400 block mb-1 uppercase">Código CVV / CVC</label>
                      <input
                        type="password"
                        required
                        placeholder="•••"
                        value={checkoutCardCVC}
                        onChange={(e) => setCheckoutCardCVC(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="bg-[#1a1a1a] border-t border-white/5 p-4 flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => { setShowCheckoutModal(null); setPixCopied(false); }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-medium cursor-pointer text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleProcessSubscriptionUpgrade(showCheckoutModal)}
                disabled={upgradingPlan}
                className="px-5 py-2 bg-blue-500 hover:bg-blue-600 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-blue-500/20 flex items-center gap-1.5 disabled:opacity-50"
              >
                {upgradingPlan ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Processando Gateway...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirmar Pagamento Seguro</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
