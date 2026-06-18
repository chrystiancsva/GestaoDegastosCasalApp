import { useState } from 'react';
import { Mail, Lock, User, Key, ArrowRight, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface Props {
  onGoToLogin: () => void; // Função para alternar para a tela de login (faremos depois)
}

export default function Register({ onGoToLogin }: Props) {
  const [mode, setMode] = useState<'new' | 'join'>('new');
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteKey, setInviteKey] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Validação básica se escolheu entrar com convite
    if (mode === 'join' && inviteKey.trim() === '') {
      setMessage({ type: 'error', text: 'Por favor, insira a chave de convite.' });
      setLoading(false);
      return;
    }

    try {
      // Cria o usuário no Supabase Auth
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            // Enviamos a chave de convite como 'metadata'. 
            // O banco de dados vai ler isso depois para vincular as contas!
            invited_wallet_id: mode === 'join' ? inviteKey.trim() : null,
          }
        }
      });

      if (error) throw error;

      setMessage({ 
        type: 'success', 
        text: 'Conta criada com sucesso! Verifique seu e-mail para confirmar (se exigido pelo Supabase).' 
      });
      
      // Limpa os campos
      setName(''); setEmail(''); setPassword(''); setInviteKey('');

    } catch (err) {
      console.error('Erro no cadastro:', err);
      // Verifica se o erro é uma instância de Error antes de ler a mensagem
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar conta. Tente novamente.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070a13] flex flex-col items-center justify-center p-4 antialiased font-sans">
      
      {/* Container Principal */}
      <div className="w-full max-w-md animate-in slide-in-from-bottom-4 fade-in duration-500">
        
        {/* Logo Centralizada */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-violet-500/20 mb-4">
            P!
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Gastos do Casal</h1>
          <p className="text-sm text-slate-500 mt-1">Crie sua conta para gerenciar seu financeiro</p>
        </div>

        {/* Card do Formulário */}
        <div className="bg-[#0b0f19] border border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-2xl">
          
          {/* Seletor de Modo (Novo Painel ou Entrar em um) */}
          <div className="flex p-1 bg-[#111827] border border-slate-800 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => setMode('new')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                mode === 'new' ? 'bg-violet-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Criar Painel
            </button>
            <button
              type="button"
              onClick={() => setMode('join')}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                mode === 'join' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Usar Convite
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Nome */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como devemos te chamar?"
                  className="w-full pl-10 pr-4 py-3 bg-[#111827] border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* E-mail */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-[#111827] border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* Senha */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Senha (Mín. 6 caracteres)</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-[#111827] border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* Campo Condicional: Chave de Convite */}
            {mode === 'join' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1.5 ml-1 flex items-center gap-1">
                  <Key className="w-3 h-3" /> Chave do Workspace
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={inviteKey}
                    onChange={(e) => setInviteKey(e.target.value)}
                    placeholder="Cole o código aqui..."
                    className="w-full px-4 py-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-sm text-amber-100 font-mono placeholder-amber-500/30 outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Mensagens de Erro ou Sucesso */}
            {message && (
              <div className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 ${
                message.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                {message.type === 'success' && <ShieldCheck className="w-4 h-4 shrink-0" />}
                {message.text}
              </div>
            )}

            {/* Botão de Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 mt-2 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                mode === 'new' 
                  ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/20' 
                  : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-lg shadow-amber-500/20'
              }`}
            >
              {loading ? 'Processando...' : (
                <>
                  {mode === 'new' ? 'Criar minha conta' : 'Entrar no painel'} 
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Link para Login */}
          <div className="mt-6 pt-6 border-t border-slate-800/60 text-center">
            <p className="text-xs text-slate-500">
              Já tem uma conta?{' '}
              <button onClick={onGoToLogin} className="text-violet-400 font-bold hover:text-violet-300 hover:underline transition-all">
                Faça login
              </button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}