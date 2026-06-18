import { createClient } from '@supabase/supabase-js';

// Busca a URL e a Chave de acesso que você colou no seu arquivo .env.local
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Faz uma validação simples de segurança para te avisar no console caso esqueça de preencher o .env
if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Erro: Variáveis de ambiente do Supabase não encontradas. Verifique seu arquivo .env.local'
  );
}

// Cria e exporta a instância do cliente para ser usada em todo o projeto
export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');