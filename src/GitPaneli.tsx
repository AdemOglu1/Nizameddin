import React, { useState } from 'react';
import { GitBranch, GitCommit, Plus, Check } from 'lucide-react';
import { SanalDosya } from './tipler';

interface GitPaneliProps {
  dosyalar: SanalDosya[];
  islemeler: SanalDosya[][];
  islemeYap: (mesaj: string) => void;
  geriYukle: (dosyalar: SanalDosya[]) => void;
}

export function GitPaneli({ dosyalar, islemeler, islemeYap, geriYukle }: GitPaneliProps) {
  const [mesaj, setMesaj] = useState('');

  const islemeKaydet = () => {
    if (!mesaj.trim()) return;
    islemeYap(mesaj.trim());
    setMesaj('');
  };

  return (
    <div className="flex flex-col h-full bg-[#181818] border-r border-neutral-800 text-neutral-300 w-80 shrink-0">
      <div className="p-3 border-b border-neutral-800 text-xs font-semibold text-neutral-400 uppercase tracking-wide flex items-center gap-2">
        <GitBranch size={14} /> Kaynak Kontrolü
      </div>
      
      <div className="p-3 flex-1 overflow-y-auto">
        <div className="mb-4">
          <label className="text-xs text-neutral-500 mb-1 block">İşleme Mesajı</label>
          <div className="flex gap-2">
            <input 
              value={mesaj}
              onChange={e => setMesaj(e.target.value)}
              placeholder="Sahne güncellendi..."
              className="flex-1 bg-[#1e1e1e] border border-neutral-700 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
            />
            <button 
              onClick={islemeKaydet}
              disabled={!mesaj.trim()}
              className="bg-neutral-800 text-neutral-300 px-3 py-1 rounded border border-neutral-700 hover:bg-neutral-700 disabled:opacity-50 transition-colors flex items-center gap-1 text-sm"
            >
              <Check size={14}/>
            </button>
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2 flex items-center gap-2">
            <GitCommit size={14} /> İşleme Geçmişi
          </div>
          {islemeler.length === 0 ? (
            <div className="text-neutral-500 text-xs py-4 text-center">Henüz işleme yok.</div>
          ) : (
             <div className="space-y-2">
               {islemeler.map((islemeDosyalari, indeks) => (
                 <div key={indeks} className="bg-neutral-900 border border-neutral-800 p-2 rounded text-xs flex justify-between items-center group">
                   <div className="truncate">
                    İşleme #{indeks + 1}
                   </div>
                   <button
                     title="Bu islemeyi geri yükle"
                     onClick={() => geriYukle(islemeDosyalari)}
                     className="text-neutral-500 hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"
                   >
                     Geri Yükle
                   </button>
                 </div>
               ))}
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
