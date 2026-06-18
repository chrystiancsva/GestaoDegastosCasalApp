import { useState } from 'react';
import { Key, Copy, CheckCircle2, ShieldCheck, Users, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react'; // Nova importação do QR Code

interface Props {
  walletId: string | null;
}

export default function ShareWorkspace({ walletId }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (walletId) {
      navigator.clipboard.writeText(walletId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-3xl flex flex-col gap-6 animate-in fade-in duration-200">
      
      {/* Alerta de Segurança Responsivo */}
      <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 md:p-5 rounded-2xl flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center">
        <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-emerald-400 mb-1">Compartilhamento Seguro Ativo</h4>
          <p className="text-xs text-emerald-400/80 leading-relaxed">
            O acesso é concedido exclusivamente pela chave criptografada. Nenhum e-mail ou dado pessoal é exposto.
          </p>
        </div>
      </div>

      {/* Painel Principal (Responsivo: Coluna no Mobile, Linha no Desktop) */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        
        {/* Cabeçalho */}
        <div className="p-4 md:p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Key className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Chave de Convite</h3>
        </div>

        {/* Corpo do Painel */}
        <div className="p-6 md:p-10 flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">
          
          {/* Lado Esquerdo / Topo (QR Code) */}
          <div className="flex flex-col items-center shrink-0">
            <div className="bg-white p-3.5 rounded-2xl shadow-lg ring-4 ring-white/5 transition-all hover:scale-105">
              {walletId ? (
                <QRCodeSVG 
                  value={walletId} 
                  size={150} 
                  level="H" // Alta tolerância a erros (fácil leitura pelo celular)
                  includeMargin={false}
                  fgColor="#0f172a" // Cor escura do Tailwind para combinar
                />
              ) : (
                <div className="w-[150px] h-[150px] bg-slate-200 animate-pulse rounded-xl flex items-center justify-center">
                  <QrCode className="w-10 h-10 text-slate-400" />
                </div>
              )}
            </div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-4">Escaneie para copiar</p>
          </div>

          {/* Lado Direito / Base (Textos e Input) */}
          <div className="flex-1 w-full flex flex-col items-center md:items-start text-center md:text-left">
            <Users className="w-10 h-10 text-slate-700 mb-4 hidden md:block" />
            <h4 className="text-lg md:text-xl font-bold text-white mb-2">Convide para o seu painel</h4>
            <p className="text-xs md:text-sm text-slate-400 mb-8 max-w-sm">
              Mostre o QR Code presencialmente ou envie a chave abaixo para a pessoa colar durante a criação da conta.
            </p>

            {/* Input e Botão de Copiar */}
            <div className="w-full relative group">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 text-left">
                Sua Chave de Acesso Única
              </label>
              
              {/* O flex-col no SM faz o botão descer no celular pequeno, e o flex-row junta no desktop */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
                <input
                  type="text"
                  readOnly
                  value={walletId || 'Carregando chave...'}
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-slate-700 rounded-xl text-xs md:text-sm text-slate-300 font-mono tracking-wider outline-none cursor-default"
                />
                
                <button
                  onClick={handleCopy}
                  disabled={!walletId}
                  className={`flex items-center justify-center h-[44px] md:h-[46px] px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 shrink-0 ${
                    copied 
                      ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' 
                      : 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-lg shadow-amber-500/20'
                  }`}
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" /> Copiar
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}