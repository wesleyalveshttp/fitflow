/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShoppingBag, Percent, Plus, Sparkles, Store, Gift, Award, DollarSign
} from 'lucide-react';
import { MarketplaceProduct } from '../types';
import AdaptiveLayout, { TabConfig } from './AdaptiveLayout';

interface ParceiroDashboardProps {
  products: MarketplaceProduct[];
  onBuyProduct: (productId: string, useCoins: boolean) => void;
}

export default function ParceiroDashboard({ products, onBuyProduct }: ParceiroDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>('produtos');
  const [partnerProducts, setPartnerProducts] = useState([
    { id: '1', name: 'Whey Protein Isolado (900g)', vendor: 'FitFlow Official', sales: 42, revenue: 7975.8, status: 'Ativo' },
    { id: '2', name: 'Camiseta Premium Gymshark', vendor: 'Gymshark Partner', sales: 128, revenue: 16512, status: 'Ativo' },
    { id: '3', name: 'Cinto Lombar Couro Pro', vendor: 'Tesla Strength', sales: 15, revenue: 2248.5, status: 'Ativo' }
  ]);

  const [coupons, setCoupons] = useState([
    { code: 'FITFLOW10', discount: '10%', status: 'Ativo', uses: 340 },
    { code: 'WESLEYPT', discount: '15%', status: 'Ativo', uses: 89 },
    { code: 'SUPLEMUTANTE', discount: '20%', status: 'Inativo', uses: 12 }
  ]);

  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('');

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode || !newCouponDiscount) return;
    const newC = {
      code: newCouponCode.toUpperCase().replace(/\s+/g, ''),
      discount: newCouponDiscount,
      status: 'Ativo',
      uses: 0
    };
    setCoupons([newC, ...coupons]);
    setNewCouponCode('');
    setNewCouponDiscount('');
  };

  const handleToggleCoupon = (code: string) => {
    setCoupons(coupons.map(c => 
      c.code === code ? { ...c, status: c.status === 'Ativo' ? 'Inativo' : 'Ativo' } : c
    ));
  };

  const totalPartnerRevenue = partnerProducts.reduce((acc, p) => acc + p.revenue, 0);

  // Configure high-fidelity responsive merchant elements
  const tabs: TabConfig[] = [
    {
      id: 'produtos',
      label: 'Produtos e Vendas',
      icon: Store,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Financial Boards */}
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Resumo de Performance Comercial</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                <span className="text-gray-400 block text-[10px] uppercase font-mono">COMISSÃO TOTAL (MÊS)</span>
                <span className="text-2xl font-bold text-yellow-400 block mt-2 font-mono">
                  R$ {(totalPartnerRevenue * 0.15).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-gray-500 block mt-2">Corresponde a 15% de repasse líquido</span>
              </div>

              <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                <span className="text-gray-400 block text-[10px] uppercase font-mono">VOLUME FATURADO (COORPORATIVO)</span>
                <span className="text-xl font-bold text-gray-200 block mt-2 font-mono">
                  R$ {totalPartnerRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-gray-500 block mt-2">Total transacionado via marketplace</span>
              </div>
            </div>

            {/* Platform instructions */}
            <div className="bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-yellow-400 flex items-center gap-1.5 font-mono uppercase">
                <DollarSign className="w-4 h-4" />
                <span>Processamento S/ Fios</span>
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed leading-relaxed">
                As comissões de afiliados são rastreadas por cookies persistentes e calculadas automaticamente no check-out integrado dos alunos, creditadas na conta merchant todo dia 05.
              </p>
            </div>
          </div>

          {/* Right Column: Products List */}
          <div className="lg:col-span-7 bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-yellow-400" />
                <span>Seus Produtos Cadastrados no Marketplace</span>
              </h3>
              <span className="px-2.5 py-1 rounded bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-[10px] font-mono uppercase font-bold">15% repasse</span>
            </div>

            <div className="space-y-3">
              {partnerProducts.map((p) => (
                <div key={p.id} className="p-4 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl flex items-center justify-between transition-all">
                  <div>
                    <span className="text-xs font-bold block text-white font-sans">{p.name}</span>
                    <span className="text-[10px] text-gray-400 block mt-1 font-mono">Distribuidor: {p.vendor}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold block text-gray-200 font-mono text-xs">{p.sales} conversões</span>
                    <span className="text-[10px] text-yellow-400 block font-mono font-bold mt-1">Comissão: R$ {(p.revenue * 0.15).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'cupons',
      label: 'Gerenciar Cupons',
      icon: Percent,
      element: (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Form creation */}
          <form onSubmit={handleAddCoupon} className="lg:col-span-5 bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4.5">
            <span className="text-[10px] font-bold text-yellow-400 block uppercase tracking-wider font-mono">Criar Cupom de Desconto</span>
            <p className="text-xs text-gray-400 leading-relaxed">
              Disponibilize códigos de promoção para alunos e personais usarem no marketplace, elevando a conversão de vendas.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-gray-400 block mb-1">Código do Cupom</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: FITFLOW10"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 uppercase font-mono"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Porcentagem de Desconto</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: 15%"
                  value={newCouponDiscount}
                  onChange={(e) => setNewCouponDiscount(e.target.value)}
                  className="w-full bg-[#18181b] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Ativar Cupom S/ Fios</span>
              </button>
            </div>
          </form>

          {/* Right Column: Existing Coupons and advertising card */}
          <div className="lg:col-span-7 bg-[#121212] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold">Cupons de Desconto Ativos</h3>
            
            <div className="space-y-3">
              {coupons.map((coupon) => (
                <div key={coupon.code} className="p-4 bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 rounded-xl flex items-center justify-between transition-all">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-extrabold text-yellow-400 uppercase tracking-wider">
                        {coupon.code}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold">({coupon.discount} Desc.)</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono block mt-1">{coupon.uses} ativações registradas</span>
                  </div>
                  
                  <button
                    onClick={() => handleToggleCoupon(coupon.code)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                      coupon.status === 'Ativo'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}
                  >
                    {coupon.status}
                  </button>
                </div>
              ))}
            </div>

            {/* Interactive hint */}
            <div className="bg-gradient-to-r from-yellow-950/10 to-amber-950/5 border border-yellow-500/10 rounded-xl p-4 space-y-1.5 text-xs">
              <span className="font-bold text-yellow-400 flex items-center gap-1.5 font-sans">
                <Sparkles className="w-4 h-4 animate-pulse text-yellow-400" />
                Vendas Integradas no Ecossistema
              </span>
              <p className="text-[10px] text-gray-400 leading-relaxed font-sans">
                Seus cupons e produtos aparecem diretamente no <strong>Marketplace de Alunos</strong> no app. Quando o aluno compra com cartão ou resgata via FitCoins, sua comissão é processada via Webhook automaticamente!
              </p>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <AdaptiveLayout
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      title="Portal do Parceiro"
      subtitle="Monitore vendas corporativas, configure comissões de afiliados e lance cupons."
      themeColor="yellow"
      brandText="FITFLOW MERCHANT"
      brandIcon={Store}
      userProfile={{
        name: "Lojas Centauro / Gymshark",
        role: "Distribuidor Parceiro Master",
        avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=150"
      }}
    />
  );
}
