import { useState, useEffect } from 'react';
import { LayoutDashboard, PlusCircle, Tags, Search, Key, LogOut } from 'lucide-react';
import { supabase } from './lib/supabaseClient';
import type { Session } from '@supabase/supabase-js';

// Componentes das telas
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard'; // Importamos o novo Dashboard
import TransactionForm from './components/TransactionForm';
import CategoryManager from './components/CategoryManager';
import SearchTransactions from './components/SearchTransactions';
import ShareWorkspace from './components/ShareWorkspace';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [view, setView] = useState<'dashboard' | 'registro' | 'categorias' | 'consulta' | 'compartilhar'>('dashboard');
  const [walletId, setWalletId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadWorkspace() {
      if (!session?.user) return;
      
      setLoading(true);
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('wallet_id')
          .eq('id', session.user.id)
          .single();

        if (!profileError && profileData?.wallet_id) {
          setWalletId(profileData.wallet_id);
        }
      } catch (error) {
        console.error('Erro ao carregar carteira:', error);
      } finally {
        setLoading(false);
      }
    }

    loadWorkspace();
  }, [session]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };
  
  if (isAuthLoading) {
    return <div className="h-screen w-full bg-[#070a13] flex items-center justify-center text-white">Carregando painel...</div>;
  }

  if (!session) {
    return authView === 'login' ? (
      <Login onGoToRegister={() => setAuthView('register')} />
    ) : (
      <Register onGoToLogin={() => setAuthView('login')} />
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#070a13] text-slate-200 antialiased overflow-hidden animate-in fade-in duration-500">
      
      <aside className="w-64 bg-[#0b0f19] border-r border-slate-800/60 flex flex-col justify-between p-5 shrink-0 h-full">
        <div className="space-y-8">
          
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-black text-sm shadow-md shadow-violet-500/10">
              P!
            </div>
            <div className="text-left">
              <h1 className="text-sm font-bold text-white tracking-wide leading-tight">POP! MAKER</h1>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">Workspace</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-slate-600 uppercase tracking-widest px-2 mb-3 text-left">Painel Financeiro</span>
            
            <button onClick={() => setView('dashboard')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${view === 'dashboard' ? 'bg-slate-800/70 text-white border border-slate-700/30' : 'text-slate-400 hover:bg-slate-900'}`}>
              <LayoutDashboard className={`w-4 h-4 ${view === 'dashboard' ? 'text-violet-400' : ''}`} /> Visão Geral
            </button>

            <button onClick={() => setView('registro')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${view === 'registro' ? 'bg-slate-800/70 text-white border border-slate-700/30' : 'text-slate-400 hover:bg-slate-900'}`}>
              <PlusCircle className={`w-4 h-4 ${view === 'registro' ? 'text-fuchsia-400' : ''}`} /> Novo Registro
            </button>

            <button onClick={() => setView('categorias')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${view === 'categorias' ? 'bg-slate-800/70 text-white border border-slate-700/30' : 'text-slate-400 hover:bg-slate-900'}`}>
              <Tags className={`w-4 h-4 ${view === 'categorias' ? 'text-violet-400' : ''}`} /> Categorias
            </button>

            <button onClick={() => setView('consulta')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${view === 'consulta' ? 'bg-slate-800/70 text-white border border-slate-700/30' : 'text-slate-400 hover:bg-slate-900'}`}>
              <Search className={`w-4 h-4 ${view === 'consulta' ? 'text-blue-400' : ''}`} /> Consultas
            </button>

            <button onClick={() => setView('compartilhar')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${view === 'compartilhar' ? 'bg-slate-800/70 text-white border border-slate-700/30' : 'text-slate-400 hover:bg-slate-900'}`}>
              <Key className={`w-4 h-4 ${view === 'compartilhar' ? 'text-amber-400' : ''}`} /> Compartilhar
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-violet-600 border border-[#0b0f19] flex items-center justify-center text-[10px] font-black text-white uppercase shadow-md shadow-violet-600/20">
              {session.user?.email?.charAt(0) || 'U'}
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-slate-300 font-bold truncate max-w-[100px]">Conta Ativa</span>
            </div>
          </div>
          
          <button onClick={handleLogout} title="Sair do painel" className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-[#070a13] p-8 lg:p-12 h-full text-left relative">
        {loading && (
          <div className="absolute top-4 right-4 bg-violet-500/10 text-violet-400 border border-violet-500/20 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 z-50">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse"></span>
            Sincronizando...
          </div>
        )}

        <div className="max-w-4xl mx-auto w-full">
          {view === 'dashboard' ? <Dashboard walletId={walletId} /> : null}
          {view === 'registro' ? <div className="space-y-6 flex flex-col items-center w-full animate-in fade-in duration-200"><div className="w-full max-w-md text-left"><h2 className="text-xl font-bold text-white tracking-tight">Lançamento</h2><p className="text-xs text-slate-500">Adicione novas entradas ou saídas na carteira ativa</p></div><TransactionForm walletId={walletId} onSaveSuccess={() => setView('dashboard')} /></div> : null}
          {view === 'categorias' ? <div className="space-y-6 flex flex-col items-center w-full animate-in fade-in duration-200"><div className="w-full max-w-2xl text-left"><h2 className="text-xl font-bold text-white tracking-tight">Gerenciar Categorias</h2><p className="text-xs text-slate-500">Crie tags personalizadas para organizar os gastos</p></div><CategoryManager walletId={walletId} /></div> : null}
          {view === 'consulta' ? <div className="space-y-6 flex flex-col items-center w-full animate-in fade-in duration-200"><div className="w-full text-left"><h2 className="text-xl font-bold text-white tracking-tight">Consultas Detalhadas</h2><p className="text-xs text-slate-500">Busque por valores aproximados, datas ou nomes</p></div><SearchTransactions walletId={walletId} /></div> : null}
          {view === 'compartilhar' ? <div className="space-y-6 flex flex-col items-center w-full animate-in fade-in duration-200"><div className="w-full max-w-3xl text-left"><h2 className="text-xl font-bold text-white tracking-tight">Compartilhar Acesso</h2><p className="text-xs text-slate-500">Convide outras pessoas para gerenciar esta carteira</p></div><ShareWorkspace walletId={walletId} /></div> : null}
        </div>
      </main>

    </div>
  );
}