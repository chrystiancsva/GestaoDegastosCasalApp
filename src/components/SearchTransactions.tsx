import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Search, Filter, ChevronDown, ChevronUp, Calendar, ArrowUpCircle, ArrowDownCircle, Tag, User, AlignLeft, DollarSign, CalendarDays, ChevronRight } from 'lucide-react';

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  created_by_name: string;
  categories?: { name: string } | null;
}

interface Props {
  walletId: string | null;
}

export default function SearchTransactions({ walletId }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  // Estados dos Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [amount, setAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  
  // Estados de Expansão (Cards individuais, Meses e Semanas)
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [expandedMonths, setExpandedMonths] = useState<string[]>([]);
  const [expandedWeeks, setExpandedWeeks] = useState<string[]>([]);

  // Verifica se há algum filtro aplicado (Esta linha TEM que ficar após TODOS os useState)
  const isFiltering = searchTerm !== '' || amount !== '' || startDate !== '' || endDate !== '' || typeFilter !== 'all';

  // Lógica de conversão e formatação
  const parseCurrency = (val: string) => parseFloat(val.replace(/[^\d]/g, '')) / 100 || 0;
  
  const handleFormatAmount = () => {
    const val = parseCurrency(amount);
    if (val > 0) {
      setAmount(val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    } else {
      setAmount('');
    }
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  // Carrega os dados iniciais (Busca mais registros para conseguir agrupar por mês)


  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!walletId) return;

    setLoading(true);
    setExpandedIds([]);

    try {
      let query = supabase
        .from('transactions')
        .select(`id, description, amount, type, date, created_by_name, categories ( name )`)
        .eq('wallet_id', walletId)
        .order('date', { ascending: false })
        .limit(isFiltering ? 100 : 500); // Traz mais registros se não tiver filtro para montar os meses

      if (searchTerm) query = query.ilike('description', `%${searchTerm}%`);
      if (amount) query = query.eq('amount', parseCurrency(amount));
      if (startDate) query = query.gte('date', startDate);
      if (endDate) query = query.lte('date', endDate);
      if (typeFilter !== 'all') query = query.eq('type', typeFilter);

      const { data, error } = await query;
      if (error) throw error;
      setTransactions(data as unknown as Transaction[]);
    } catch (err) {
      console.error(err);
      alert('Erro ao buscar dados.');
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
    if (!walletId) return;
    
    // O setTimeout tira a chamada síncrona de dentro do effect, resolvendo o aviso
    setTimeout(() => {
      handleSearch();
    }, 0);
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletId]);

 

  const clearFilters = () => {
    setSearchTerm(''); setAmount(''); setStartDate(''); setEndDate(''); setTypeFilter('all');
    setExpandedIds([]); setExpandedMonths([]); setExpandedWeeks([]);
    setTimeout(() => handleSearch(), 50); // Dá um tempo para os estados limparem
  };

  // Funções de Toggle (Abrir/Fechar)
  const toggleExpand = (id: string) => setExpandedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const toggleMonth = (month: string) => setExpandedMonths(prev => prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]);
  const toggleWeek = (weekKey: string) => setExpandedWeeks(prev => prev.includes(weekKey) ? prev.filter(w => w !== weekKey) : [...prev, weekKey]);

  // === LÓGICA DE AGRUPAMENTO (MÊS E SEMANA) ===
  const groupedByMonth = transactions.reduce((acc, t) => {
    const monthKey = t.date.substring(0, 7); // Ex: "2026-05"
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(t);
    return acc;
  }, {} as Record<string, Transaction[]>);

  const getMonthName = (monthKey: string) => {
    const [year, month] = monthKey.split('-');
    const date = new Date(Number(year), Number(month) - 1, 15);
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  };

  const getWeekGroup = (dateStr: string) => {
    const day = parseInt(dateStr.split('-')[2], 10);
    if (day <= 7) return 'Semana 1 (Dias 1 a 7)';
    if (day <= 14) return 'Semana 2 (Dias 8 a 14)';
    if (day <= 21) return 'Semana 3 (Dias 15 a 21)';
    return 'Semana 4 (Dias 22 em diante)';
  };

  // === RENDERIZAÇÃO DO CARD DE TRANSAÇÃO (Usado nas duas visões) ===
  const renderTransactionCard = (t: Transaction) => {
    const isExpanded = expandedIds.includes(t.id);
    return (
      <div key={t.id} className="bg-[#111827] border border-slate-800 rounded-2xl p-5 flex flex-col gap-4 shadow-lg hover:border-slate-700 transition-colors">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
              {t.type === 'income' ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
            </div>
            <span className={`text-lg font-black tracking-tight ${t.type === 'income' ? 'text-emerald-400' : 'text-slate-200'}`}>
              {t.type === 'income' ? '+' : '-'} R$ {Number(t.amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 bg-[#0b0f19] px-3 py-1.5 rounded-lg border border-slate-800">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-xs font-mono font-semibold">{formatDate(t.date)}</span>
          </div>
        </div>

        <button onClick={() => toggleExpand(t.id)} className="w-full py-2.5 bg-slate-800/40 hover:bg-slate-800 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors">
          {isExpanded ? <><ChevronUp className="w-3.5 h-3.5" /> Ocultar Info</> : <><ChevronDown className="w-3.5 h-3.5" /> Mostrar Info</>}
        </button>

        {isExpanded && (
          <div className="pt-4 border-t border-slate-800/60 space-y-4 animate-in fade-in duration-200">
            <div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1"><AlignLeft className="w-3 h-3" /> Descrição Completa</span>
              <p className="text-sm text-white font-medium bg-[#0b0f19] p-3 rounded-xl border border-slate-800/50">{t.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1"><Tag className="w-3 h-3" /> Categoria</span>
                <p className="text-xs text-slate-300 bg-[#0b0f19] px-3 py-2 rounded-lg border border-slate-800/50 truncate">{t.categories?.name || 'Sem categoria'}</p>
              </div>
              <div>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1"><User className="w-3 h-3" /> Responsável</span>
                <p className="text-xs text-slate-300 bg-[#0b0f19] px-3 py-2 rounded-lg border border-slate-800/50 truncate">{t.created_by_name}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col gap-8 animate-in fade-in duration-200 pb-10">
      {/* PAINEL DE FILTROS */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Filter className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Filtros de Pesquisa</h3>
        </div>

        <form onSubmit={handleSearch} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Buscar por Descrição</label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Ex: iFood, Mercado..." className="w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white outline-none focus:border-blue-400" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Valor Aprox. (R$)</label>
              <div className="relative">
                <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input type="text" value={amount} onChange={(e) => setAmount(e.target.value)} onBlur={handleFormatAmount} placeholder="0,00" className="w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white outline-none focus:border-blue-400" />
              </div>
            </div>

            <div>
               <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Tipo de Lançamento</label>
               <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | 'income' | 'expense')} className="w-full px-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white outline-none focus:border-blue-400 cursor-pointer">
                  <option value="all">Todas as transações</option>
                  <option value="income">Apenas Entradas</option>
                  <option value="expense">Apenas Saídas</option>
               </select>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Data Inicial</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white outline-none cursor-pointer" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Data Final</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white outline-none cursor-pointer" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={clearFilters} className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase rounded-xl cursor-pointer transition-all">Limpar</button>
            <button type="submit" disabled={loading} className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs uppercase rounded-xl cursor-pointer shadow-lg shadow-blue-600/20 transition-all">
              {loading ? 'Buscando...' : 'Pesquisar'}
            </button>
          </div>
        </form>
      </div>

      {/* ÁREA DE RESULTADOS */}
      <div className="space-y-4">
        {transactions.length === 0 && !loading ? (
          <div className="bg-[#111827] border border-slate-800 rounded-2xl p-10 flex flex-col items-center text-center">
            <Search className="w-10 h-10 text-slate-700 mb-3" />
            <p className="text-sm text-slate-400">Nenhum registro encontrado.</p>
          </div>
        ) : isFiltering ? (
          
          // === VISÃO 1: LISTA NORMAL (QUANDO HÁ FILTROS) ===
          <>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Resultados da Busca ({transactions.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {transactions.map(renderTransactionCard)}
            </div>
          </>

        ) : (

          // === VISÃO 2: AGRUPADO POR MÊS E SEMANA (SEM FILTROS) ===
          <>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1 mb-2">Relatório por Meses</h3>
            <div className="space-y-4">
              {Object.entries(groupedByMonth).map(([monthKey, monthTxs]) => {
                const isMonthExpanded = expandedMonths.includes(monthKey);
                
                // Agrupa as transações daquele mês por semana
                const weeksInMonth = monthTxs.reduce((acc, t) => {
                  const week = getWeekGroup(t.date);
                  if (!acc[week]) acc[week] = [];
                  acc[week].push(t);
                  return acc;
                }, {} as Record<string, Transaction[]>);

                return (
                  <div key={monthKey} className="bg-[#0b0f19] border border-slate-800/80 rounded-2xl overflow-hidden transition-all shadow-md">
                    
                    {/* Botão do Mês */}
                    <button 
                      onClick={() => toggleMonth(monthKey)}
                      className="w-full p-5 flex items-center justify-between hover:bg-slate-800/30 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <CalendarDays className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <h4 className="text-sm font-bold text-white capitalize">{getMonthName(monthKey)}</h4>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{monthTxs.length} Registros</span>
                        </div>
                      </div>
                      <div className={`text-slate-500 transition-transform duration-300 ${isMonthExpanded ? 'rotate-90' : ''}`}>
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </button>

                    {/* Conteúdo do Mês Expandido (Semanas) */}
                    {isMonthExpanded && (
                      <div className="p-4 pt-0 border-t border-slate-800/60 space-y-3 mt-2 animate-in fade-in slide-in-from-top-2">
                        {Object.entries(weeksInMonth).sort(([a], [b]) => a.localeCompare(b)).map(([weekName, weekTxs]) => {
                          const weekKey = `${monthKey}-${weekName}`;
                          const isWeekExpanded = expandedWeeks.includes(weekKey);

                          return (
                            <div key={weekKey} className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">
                              
                              {/* Botão da Semana */}
                              <button 
                                onClick={() => toggleWeek(weekKey)}
                                className="w-full p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors cursor-pointer"
                              >
                                <span className="text-xs font-bold text-slate-300">{weekName}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] text-slate-500 font-semibold bg-[#0b0f19] px-2 py-1 rounded-md">{weekTxs.length} itens</span>
                                  {isWeekExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                                </div>
                              </button>

                              {/* Conteúdo da Semana Expandida (Cards) */}
                              {isWeekExpanded && (
                                <div className="p-4 border-t border-slate-800/50 bg-[#070a13]/50">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {weekTxs.map(renderTransactionCard)}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}