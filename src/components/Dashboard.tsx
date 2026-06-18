import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { ArrowUpCircle, ArrowDownCircle, Wallet, Users, User } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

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

// Cores para o gráfico de pizza
const COLORS = ['#8B5CF6', '#F43F5E', '#10B981', '#3B82F6', '#F59E0B', '#14B8A6', '#EC4899', '#6366F1'];

export default function Dashboard({ walletId }: Props) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros de Data
  const currentYear = new Date().getFullYear().toString();
  const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0');
  
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  // Filtros de Visão (Casal vs Individual)
  const [viewMode, setViewMode] = useState<'couple' | 'individual'>('couple');
  const [selectedUser, setSelectedUser] = useState<string>('');

  useEffect(() => {
    async function fetchTransactions() {
      if (!walletId) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('transactions')
          .select(`id, description, amount, type, date, created_by_name, categories(name)`)
          .eq('wallet_id', walletId)
          .order('date', { ascending: false });

        if (error) throw error;
        setTransactions(data as unknown as Transaction[]);
      } catch (err) {
        console.error('Erro ao buscar dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchTransactions();
  }, [walletId]);

  const years = Array.from(new Set(transactions.map(t => t.date.split('-')[0]))).sort().reverse();
  const users = Array.from(new Set(transactions.map(t => t.created_by_name))).filter(Boolean);

  // CORREÇÃO IMAGEM 3: setTimeout para evitar renderização em cascata
  useEffect(() => {
    if (viewMode === 'individual' && !selectedUser && users.length > 0) {
      setTimeout(() => {
        setSelectedUser(users[0]);
      }, 0);
    }
  }, [viewMode, users, selectedUser]);

  const filteredTransactions = transactions.filter(t => {
    const [year, month] = t.date.split('-');
    const matchYear = selectedYear === 'all' || year === selectedYear;
    const matchMonth = selectedMonth === 'all' || month === selectedMonth;
    const matchUser = viewMode === 'couple' || t.created_by_name === selectedUser;
    return matchYear && matchMonth && matchUser;
  });

  // Cálculos Básicos
  const totalIncomes = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
  const totalExpenses = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
  const balance = totalIncomes - totalExpenses;

  // === PROCESSAMENTO DE DADOS PARA OS GRÁFICOS ===

  // CORREÇÃO IMAGEM 1: Removido o useMemo para limpar o aviso de dependência do Linter
  // 1. Dados para o Gráfico de Barras (Evolução Diária)
  const groupedBar = filteredTransactions.reduce((acc, t) => {
    const date = t.date.split('-').reverse().join('/'); // Formato DD/MM/YYYY
    if (!acc[date]) acc[date] = { date, Entradas: 0, Saídas: 0 };
    
    if (t.type === 'income') acc[date].Entradas += Number(t.amount);
    if (t.type === 'expense') acc[date].Saídas += Number(t.amount);
    return acc;
  }, {} as Record<string, { date: string, Entradas: number, Saídas: number }>);

  const barChartData = Object.values(groupedBar).sort((a, b) => {
    const [d1, m1, y1] = a.date.split('/');
    const [d2, m2, y2] = b.date.split('/');
    return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime();
  });

  // 2. Dados para o Gráfico de Pizza (Gastos por Categoria)
  const expenses = filteredTransactions.filter(t => t.type === 'expense');
  const groupedPie = expenses.reduce((acc, t) => {
    const cat = t.categories?.name || 'Sem categoria';
    acc[cat] = (acc[cat] || 0) + Number(t.amount);
    return acc;
  }, {} as Record<string, number>);

  const pieChartData = Object.entries(groupedPie)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value); // Ordena do maior pro menor gasto

  // Formatação para as tooltips dos gráficos
  const formatCurrency = (value: number) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <span className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></span>
        <p className="text-slate-400 text-sm font-semibold">Montando gráficos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200 pb-10">
      
      {/* CABEÇALHO E FILTROS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111827] p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Dashboard Interativo</h2>
          <p className="text-xs text-slate-500">Análise financeira do período selecionado</p>
        </div>
        
        <div className="flex items-center gap-3">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-[#1f2937] border border-slate-700/50 rounded-xl px-4 py-2 text-xs font-bold text-white outline-none focus:border-violet-400 cursor-pointer appearance-none"
          >
            <option value="all">Todos os Meses</option>
            <option value="01">Janeiro</option><option value="02">Fevereiro</option><option value="03">Março</option>
            <option value="04">Abril</option><option value="05">Maio</option><option value="06">Junho</option>
            <option value="07">Julho</option><option value="08">Agosto</option><option value="09">Setembro</option>
            <option value="10">Outubro</option><option value="11">Novembro</option><option value="12">Dezembro</option>
          </select>

          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(e.target.value)}
            className="bg-[#1f2937] border border-slate-700/50 rounded-xl px-4 py-2 text-xs font-bold text-white outline-none focus:border-violet-400 cursor-pointer appearance-none"
          >
            <option value="all">Todos os Anos</option>
            {years.length > 0 ? years.map(y => <option key={y} value={y}>{y}</option>) : <option value={currentYear}>{currentYear}</option>}
          </select>
        </div>
      </div>

      {/* CONTROLE DE VISÃO (CASAL vs INDIVIDUAL) */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#0b0f19] p-2 rounded-2xl border border-slate-800/50">
        <div className="flex w-full sm:w-auto gap-2">
          <button 
            onClick={() => setViewMode('couple')}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${viewMode === 'couple' ? 'bg-violet-600 text-white shadow-lg shadow-violet-600/20' : 'text-slate-500 hover:bg-slate-800/50'}`}
          >
            <Users className="w-4 h-4" /> Visão Geral (Casal)
          </button>
          <button 
            onClick={() => setViewMode('individual')}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${viewMode === 'individual' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:bg-slate-800/50'}`}
          >
            <User className="w-4 h-4" /> Individual
          </button>
        </div>

        {viewMode === 'individual' && (
          <div className="w-full sm:w-auto sm:ml-auto animate-in slide-in-from-left-4 fade-in">
            <select 
              value={selectedUser} 
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full sm:w-auto bg-[#1f2937] border border-blue-500/30 rounded-xl px-4 py-2.5 text-xs font-bold text-blue-400 outline-none focus:border-blue-400 cursor-pointer appearance-none"
            >
              {users.length === 0 && <option value="">Nenhum usuário encontrado</option>}
              {users.map(u => <option key={u} value={u}>Mostrando dados de: {u}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* CARDS DE RESUMO FINANCEIRO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#0b0f19] border border-slate-800/50 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <ArrowUpCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Entradas</span>
            <span className="text-base font-bold text-white">R$ {totalIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <div className="bg-[#0b0f19] border border-slate-800/50 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400">
            <ArrowDownCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Saídas</span>
            <span className="text-base font-bold text-white">R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <div className="bg-[#0b0f19] border border-slate-800/50 p-5 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Saldo Geral</span>
            <span className={`text-base font-bold ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* ÁREA DOS GRÁFICOS (RECHARTS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* GRÁFICO 1: EVOLUÇÃO DIÁRIA (BARRAS) */}
        <div className="bg-[#111827] border border-slate-800 p-6 rounded-2xl shadow-lg h-[350px] flex flex-col">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">Evolução Diária</h3>
          {barChartData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500">Sem dados para o gráfico.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `R$${val}`} />
                {/* CORREÇÃO IMAGEM 2: Trocado 'any' por 'number' e 'string' */}
                <Tooltip 
                  cursor={{ fill: '#1f2937' }}
                  contentStyle={{ backgroundColor: '#0b0f19', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                  formatter={(value: number) => [formatCurrency(value), '']}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="Entradas" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Saídas" fill="#F43F5E" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* GRÁFICO 2: GASTOS POR CATEGORIA (PIZZA) */}
        <div className="bg-[#111827] border border-slate-800 p-6 rounded-2xl shadow-lg h-[350px] flex flex-col relative">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Composição de Gastos (Por Categoria)</h3>
          {pieChartData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 text-center px-8">
              O gráfico de pizza aparecerá aqui assim que você registrar a sua primeira "Saída" (despesa).
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                {/* CORREÇÃO IMAGEM 2: Trocado 'any' por 'number' e 'string' */}
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0b0f19', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '12px', color: '#fff' }}
                  formatter={(value: number, name: string) => [formatCurrency(value), name]}
                />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '11px' }} />
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>

    </div>
  );
}