import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { DollarSign, Calendar, AlignLeft, User, Tag, PlusCircle, MinusCircle, CheckCircle2 } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  color: string;
}

interface Props {
  walletId: string | null;
  onSaveSuccess: () => void;
}

export default function TransactionForm({ walletId, onSaveSuccess }: Props) {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categoryId, setCategoryId] = useState('');
  const [createdByName, setCreatedByName] = useState('');
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentUser, setCurrentUser] = useState('');
  const [loading, setLoading] = useState(false);

  // Carrega as categorias e o usuário que está logado agora
  useEffect(() => {
    async function fetchInitialData() {
      if (!walletId) return;
      
      const { data: cats } = await supabase
        .from('categories')
        .select('*')
        .eq('wallet_id', walletId)
        .order('name');
        
      if (cats) setCategories(cats);

      const { data: authData } = await supabase.auth.getUser();
      if (authData?.user) {
        const name = authData.user.user_metadata?.full_name || authData.user.email?.split('@')[0] || 'Usuário';
        setCurrentUser(name);
        setCreatedByName(name);
      }
    }
    
    fetchInitialData();
  }, [walletId]);

  // Função conversora segura: Transforma o texto (ex: 2.800,50) em número pro Banco de Dados
  const parseCurrency = (val: string) => {
    let clean = val.replace(/[^\d.,]/g, '');
    if (clean.includes(',') && clean.includes('.')) {
      clean = clean.replace(/\./g, '').replace(',', '.'); // Ex: 2.800,50 -> 2800.50
    } else if (clean.includes(',')) {
      clean = clean.replace(',', '.'); // Ex: 2800,50 -> 2800.50
    } else if (clean.includes('.')) {
      const parts = clean.split('.');
      if (parts[parts.length - 1].length === 3) {
        clean = clean.replace(/\./g, ''); // Ex: 2.800 -> 2800
      }
    }
    return parseFloat(clean) || 0;
  };

  // Aplica a máscara brasileira ao sair do campo ou apertar Enter
  const handleFormatAmount = () => {
    if (!amount) return;
    const parsed = parseCurrency(amount);
    if (parsed > 0) {
      setAmount(parsed.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    }
  };

  // Evita o recarregamento da página ao apertar Enter dentro do input de Valor
  const handleAmountKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); 
      handleFormatAmount();
    }
  };

  // Função para salvar no banco
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId) return;
    
    const numericAmount = parseCurrency(amount);
    if (numericAmount <= 0) {
      alert('Por favor, insira um valor válido maior que zero.');
      return;
    }

    setLoading(true);

    try {
      const newTx = {
        wallet_id: walletId,
        type,
        description,
        amount: numericAmount, // Salva o número limpo (ex: 2800.00)
        date,
        created_by_name: createdByName.trim() || 'Não informado',
        category_id: categoryId || null
      };

      const { error } = await supabase.from('transactions').insert([newTx]);
      if (error) throw error;
      
      onSaveSuccess();
      
    } catch (err) {
      console.error('Erro ao salvar transação:', err);
      alert('Erro ao salvar o registro. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full animate-in fade-in duration-200">
      <div className="bg-[#111827] border border-slate-800 rounded-3xl shadow-xl overflow-hidden">
        
        {/* Toggle Entrada / Saída */}
        <div className="flex p-2 bg-[#0b0f19] border-b border-slate-800">
          <button
            type="button"
            onClick={() => setType('income')}
            className={`flex-1 py-3 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              type === 'income' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <PlusCircle className="w-4 h-4" /> Nova Entrada
          </button>
          <div className="w-2"></div>
          <button
            type="button"
            onClick={() => {
              setType('expense');
              setCreatedByName(currentUser);
            }}
            className={`flex-1 py-3 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
              type === 'expense' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-sm' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <MinusCircle className="w-4 h-4" /> Nova Saída
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          
          {/* Descrição */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Descrição do Lançamento</label>
            <div className="relative">
              <AlignLeft className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                required 
                type="text" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                className="w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:border-slate-400 transition-colors" 
                placeholder={type === 'expense' ? 'Ex: Mercado, Conta de Luz, iFood...' : 'Ex: Salário, Rendimento, Pix recebido...'}
              />
            </div>
          </div>

          {/* Valor e Data */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Valor (R$)</label>
              <div className="relative">
                <DollarSign className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`} />
                <input 
                  required 
                  type="text" // Alterado para text para suportar pontuação
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)} 
                  onBlur={handleFormatAmount} // Dispara ao sair do campo
                  onKeyDown={handleAmountKeyDown} // Dispara ao apertar Enter
                  className="w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white placeholder-slate-500 outline-none focus:border-slate-400 transition-colors font-mono" 
                  placeholder="0,00" 
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Data</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  required 
                  type="date" 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  className="w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white outline-none focus:border-slate-400 transition-colors cursor-pointer [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-100" 
                />
              </div>
            </div>
          </div>

          {/* Categoria e Responsável */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Categoria (Opcional)</label>
              <div className="relative">
                <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select 
                  value={categoryId} 
                  onChange={(e) => setCategoryId(e.target.value)} 
                  className="w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white appearance-none outline-none focus:border-slate-400 transition-colors cursor-pointer"
                >
                  <option value="">Sem categoria definida</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                {type === 'expense' ? 'Quem Pagou? (Obrigatório)' : 'Responsável (Opcional)'}
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="text" 
                  required={type === 'expense'} 
                  readOnly={type === 'expense'} 
                  value={createdByName} 
                  onChange={(e) => setCreatedByName(e.target.value)} 
                  className={`w-full pl-10 pr-4 py-3 bg-[#1f2937] border border-slate-700/50 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-colors ${
                    type === 'expense' 
                      ? 'cursor-not-allowed opacity-80' 
                      : 'focus:border-emerald-400'
                  }`} 
                  placeholder={type === 'expense' ? 'Identificando usuário...' : 'Pode deixar em branco'}
                />
              </div>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 mt-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-white ${
              type === 'income' 
                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20' 
                : 'bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-600/20'
            }`}
          >
            {loading ? 'Salvando...' : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Registrar {type === 'income' ? 'Entrada' : 'Saída'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}