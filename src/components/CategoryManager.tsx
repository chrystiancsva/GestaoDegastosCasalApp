import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Tag, Trash2, Edit2 } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  color: string;
}

interface Props {
  walletId: string | null;
}

export default function CategoryManager({ walletId }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Estados do formulário
  const [name, setName] = useState('');
  const [color, setColor] = useState('#8B5CF6'); // Cor padrão (Roxo)
  const [loading, setLoading] = useState(false);
  
  // Estado para controlar se estamos editando (guarda o ID da categoria)
  const [editingId, setEditingId] = useState<string | null>(null);

  // Busca as categorias existentes
  useEffect(() => {
    async function fetchCategories() {
      if (!walletId) return;
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, color')
        .eq('wallet_id', walletId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setCategories(data);
      }
    }
    fetchCategories();
  }, [walletId]);

  // Prepara o formulário para edição
  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setColor(cat.color);
    // Rola a tela suavemente para o topo (útil no celular)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancela a edição e limpa o form
  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setColor('#8B5CF6');
  };

  // Função para criar ou atualizar categoria
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletId || !name.trim()) return;
    setLoading(true);

    try {
      if (editingId) {
        // --- MODO EDIÇÃO (UPDATE) ---
        const { data, error } = await supabase
          .from('categories')
          .update({ 
            name: name.trim(), 
            color: color 
          })
          .eq('id', editingId)
          .select()
          .single();

        if (error) throw error;

        // Atualiza a lista na tela
        if (data) {
          setCategories(categories.map(c => c.id === editingId ? data : c));
          handleCancelEdit(); // Limpa o formulário
        }

      } else {
        // --- MODO CRIAÇÃO (INSERT) ---
        const newCategory = {
          wallet_id: walletId,
          name: name.trim(),
          color: color,
          icon: 'tag' // Ícone padrão
        };

        const { data, error } = await supabase
          .from('categories')
          .insert([newCategory])
          .select()
          .single();

        if (error) throw error;

        // Adiciona na lista da tela imediatamente
        if (data) {
          setCategories([data, ...categories]);
          setName(''); // Limpa o campo de texto
        }
      }
    } catch (err) {
      console.error('Erro ao salvar categoria:', err);
      alert('Erro ao salvar categoria. Verifique se o nome já não existe.');
    } finally {
      setLoading(false);
    }
  };

  // Função para deletar categoria
  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm('Tem certeza que deseja deletar esta categoria?');
    if (!confirmDelete) return;

    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      
      // Remove da tela
      setCategories(categories.filter(c => c.id !== id));
      
      // Se a pessoa excluiu a categoria que estava editando, limpa o form
      if (editingId === id) {
        handleCancelEdit();
      }
    } catch (err) {
      console.error('Erro ao deletar:', err);
      alert('Erro ao deletar a categoria.');
    }
  };

  return (
    <div className="w-full max-w-2xl flex flex-col gap-8 animate-in fade-in duration-200">
      
      {/* FORMULÁRIO DE NOVA/EDITAR CATEGORIA */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl shadow-xl overflow-hidden transition-all">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${editingId ? 'bg-blue-500/10 text-blue-400' : 'bg-violet-500/10 text-violet-400'}`}>
            {editingId ? <Edit2 className="w-4 h-4" /> : <Tag className="w-4 h-4" />}
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            {editingId ? 'Editar Categoria' : 'Nova Categoria'}
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nome da Categoria</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Assinaturas, Delivery..."
              className="w-full px-3.5 py-2.5 bg-[#1f2937] border border-slate-700/50 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-slate-500"
              required
            />
          </div>

          <div className="w-full md:w-24">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cor</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full h-[38px] p-1 bg-[#1f2937] border border-slate-700/50 rounded-xl cursor-pointer outline-none transition-all focus:border-slate-500
                         [&::-webkit-color-swatch-wrapper]:p-0 
                         [&::-webkit-color-swatch]:border-none 
                         [&::-webkit-color-swatch]:rounded-lg
                         [&::-moz-color-swatch]:border-none 
                         [&::-moz-color-swatch]:rounded-lg"
            />
          </div>

          <div className="w-full md:w-auto flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading}
                className="flex-1 md:flex-none h-[38px] px-5 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-bold text-[11px] uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 md:flex-none h-[38px] px-6 disabled:opacity-50 text-white font-bold text-[11px] uppercase tracking-wider rounded-xl transition-all shadow-lg cursor-pointer disabled:cursor-not-allowed ${
                editingId 
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20' 
                  : 'bg-violet-600 hover:bg-violet-700 shadow-violet-600/20'
              }`}
            >
              {loading ? 'Salvando...' : (editingId ? 'Atualizar' : 'Adicionar')}
            </button>
          </div>
        </form>
      </div>

      {/* LISTA DE CATEGORIAS EXISTENTES */}
      <div className="bg-[#0b0f19] border border-slate-800/50 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800/60">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Categorias Cadastradas</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-5">
          {categories.length === 0 ? (
            <p className="text-xs text-slate-500 col-span-full text-center py-4">Nenhuma categoria criada ainda.</p>
          ) : (
            categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-3 bg-[#111827] border border-slate-800 rounded-xl group hover:border-slate-700 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: cat.color }}></span>
                  <span className="text-xs font-semibold text-white">{cat.name}</span>
                </div>
                
                {/* Botões de Ação (Aparecem no Hover) */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button
                    onClick={() => handleEdit(cat)}
                    className="text-slate-500 hover:text-blue-400 p-1.5 cursor-pointer transition-colors rounded-lg hover:bg-blue-500/10"
                    title="Editar categoria"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 cursor-pointer transition-colors rounded-lg hover:bg-rose-500/10"
                    title="Deletar categoria"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}