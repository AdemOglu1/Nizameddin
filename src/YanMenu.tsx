import React from 'react';
import { Files, Search, GitBranch, Bot, Settings, Image as ImageIcon } from 'lucide-react';

export type YanMenuSekmesi = 'dosyalar' | 'varliklar' | 'arama' | 'git' | 'sohbet' | 'ayarlar';

interface YanMenuProps {
  aktifSekme: YanMenuSekmesi;
  sekmeDegistir: (sekme: YanMenuSekmesi) => void;
}

export function YanMenu({ aktifSekme, sekmeDegistir }: YanMenuProps) {
  const sekmeler = [
    { id: 'dosyalar', icon: Files },
    { id: 'varliklar', icon: ImageIcon },
    { id: 'arama', icon: Search },
    { id: 'git', icon: GitBranch },
    { id: 'sohbet', icon: Bot },
  ];

  return (
    <div className="w-12 shrink-0 bg-[#333333] flex flex-col justify-between h-full border-r border-[#252526]">
      <div className="flex flex-col items-center py-2 space-y-4">
        {sekmeler.map(sekme => (
          <button
            key={sekme.id}
            onClick={() => sekmeDegistir(sekme.id as YanMenuSekmesi)}
            className={
              "p-2 rounded-md transition-colors " +
              (aktifSekme === sekme.id ? "text-white" : "text-neutral-500 hover:text-neutral-300")
            }
          >
            <sekme.icon size={24} strokeWidth={1.5} />
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center py-4 text-neutral-500">
        <button 
          onClick={() => sekmeDegistir('ayarlar')}
          className={
            "p-2 rounded-md transition-colors " +
            (aktifSekme === 'ayarlar' ? "text-white" : "text-neutral-500 hover:text-neutral-300")
          }
        >
          <Settings size={24} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
