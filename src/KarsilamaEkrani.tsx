import React, { useState, useEffect } from 'react';
import { X, Play, FolderCode, GitBranch, Bot, Settings, Info } from 'lucide-react';

export function KarsilamaEkrani() {
  const [acik, setAcik] = useState(false);

  useEffect(() => {
    const goruldu = localStorage.getItem('nizameddin_karsilama');
    if (!goruldu) {
      setAcik(true);
    }
  }, []);

  const kapat = () => {
    localStorage.setItem('nizameddin_karsilama', 'evet');
    setAcik(false);
  };

  if (!acik) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-[#1e1e1e] border border-[#3c3c3c] rounded-xl shadow-2xl max-w-2xl w-full flex flex-col overflow-hidden text-neutral-300">
        
        {/* Başlık */}
        <div className="p-4 bg-[#252526] border-b border-[#3c3c3c] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/20 text-blue-400 p-2 rounded-lg">
              <Play size={20} fill="currentColor" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Nizameddin Editör'e Hoş Geldiniz</h2>
              <p className="text-xs text-neutral-400">Yapay zeka destekli 3B geliştirme ortamı</p>
            </div>
          </div>
          <button 
            onClick={kapat}
            className="text-neutral-500 hover:text-white transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Gövde */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
          <p className="text-sm leading-relaxed">
            Bu araç, her an yanınızda olan kodlama arkadaşınızdır. İster internete bağlı olun, ister tamamen yerel ağınızda (internetsiz) çalışın; Three.js projelerinizi hızla prototiplemenizi sağlar.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="bg-[#2a2a2a] p-4 rounded-lg flex items-start gap-3 border border-[#3c3c3c]">
              <FolderCode size={20} className="text-yellow-500 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-white mb-1">Gezgin ve Sahneler</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">Sol üstteki klasör ikonundan çalışma dosyalarınızı yönetin. Orta alanda kodunuzu yazın, sağ alanda anında 3 boyutlu sonucunu izleyin.</p>
              </div>
            </div>

            <div className="bg-[#2a2a2a] p-4 rounded-lg flex items-start gap-3 border border-[#3c3c3c]">
              <GitBranch size={20} className="text-orange-400 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-white mb-1">Kaynak Kontrolü</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">Riskli bir değişiklik yapmadan önce "Git" ikonuna basarak anlık "İşleme" (Commit) oluşturabilir, eski hallere tek tıkla dönebilirsiniz.</p>
              </div>
            </div>

            <div className="bg-[#2a2a2a] p-4 rounded-lg flex items-start gap-3 border border-[#3c3c3c]">
              <Bot size={20} className="text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-white mb-1">Yapay Zeka (LLM)</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">Yapay zekadan kod yazmasını isteyin. Üstelik kodlar doğrudan uygulanmaz, önce <strong className="text-white">Fark Gösterici (Diff)</strong> ile silinecek ve eklenecek kısımları önizler, isterseniz onaylarsınız.</p>
              </div>
            </div>

            <div className="bg-[#2a2a2a] p-4 rounded-lg flex items-start gap-3 border border-[#3c3c3c]">
              <Settings size={20} className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-white mb-1">Ayarlar: Yedek ve Çevrimdışı AI</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">Ayarlar simgesinden otomatik yedeklemeleri (zip/rar) kurabilir ve isterseniz Gemini yerine kendi bilgisayarınızdaki (örn. Ollama) yerel modelleri bağlayabilirsiniz.</p>
              </div>
            </div>

          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg flex gap-3 text-xs text-amber-200/80">
            <Info size={16} className="text-amber-500 shrink-0" />
            <p className="leading-relaxed">Tarayıcınızın dosya güvenliği kuralları gereği, yerel dosyalarınızı saklamak için ayarlar ekranından bir "Yedekleme Klasörü" yetkilendirmeniz önerilir.</p>
          </div>
        </div>

        {/* Alt Kısım */}
        <div className="p-4 bg-[#252526] border-t border-[#3c3c3c] flex justify-end">
          <button 
            onClick={kapat}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-md transition-colors shadow-lg shadow-blue-500/20"
          >
            Anladım, kodlamaya başla
          </button>
        </div>

      </div>
    </div>
  );
}
