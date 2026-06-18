import { useState } from 'react';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface Props {
  onGoToRegister: () => void; // Função para alternar para a tela de cadastro
}

export default function Login({ onGoToRegister }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      // Executa a autenticação real no Supabase Auth
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Se der certo, o próprio Supabase dispara um evento global que o App.tsx vai ler!
    } catch (err) {
      console.error('Erro no login:', err);
      // Verifica se o erro é uma instância de Error
      const errorMessage = err instanceof Error ? err.message : 'E-mail ou palavra-passe incorreto.';
      setErrorMsg(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070a13] flex flex-col items-center justify-center p-4 antialiased font-sans">
      
      <div className="w-full max-w-md animate-in slide-in-from-bottom-4 fade-in duration-500">
        
        {/* Cabeçalho */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-violet-500/20 mb-4">
            P!
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">POP! MAKER</h1>
          <p className="text-sm text-slate-500 mt-1">Bem-vindo de volta! Faça login para continuar</p>
        </div>

        {/* Card do Formulário */}
        <div className="bg-[#0b0f19] border border-slate-800/60 rounded-3xl p-6 sm:p-8 shadow-2xl">
          
          <form onSubmit={handleLogin} className="space-y-4">
            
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
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Palavra-passe</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-[#111827] border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* Mensagem de Erro */}
            {errorMsg && (
              <div className="p-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            {/* Botão de Entrar */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
            >
              {loading ? 'A entrar...' : (
                <>
                  Entrar no sistema
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Link para Cadastro */}
          <div className="mt-6 pt-6 border-t border-slate-800/60 text-center">
            <p className="text-xs text-slate-500">
              Ainda não tem uma conta?{' '}
              <button onClick={onGoToRegister} className="text-violet-400 font-bold hover:text-violet-300 hover:underline transition-all">
                Registe-se aqui
              </button>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
