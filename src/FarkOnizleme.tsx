import React from 'react';
import { diffLines, Change } from 'diff';
import { Check, X } from 'lucide-react';

interface FarkOnizlemeProps {
  eskiKod: string;
  yeniKod: string;
  onayla: () => void;
  iptal: () => void;
}

export function FarkOnizleme({ eskiKod, yeniKod, onayla, iptal }: FarkOnizlemeProps) {
  const diffler = diffLines(eskiKod, yeniKod);

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-sm">
      <div className="p-3 bg-[#252526] border-b border-[#3c3c3c] flex items-center justify-between">
        <span className="text-neutral-300 font-medium">Yapay Zeka Değişiklik Önizlemesi</span>
        <div className="flex gap-2">
          <button 
            onClick={iptal}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#3c3c3c] hover:bg-[#4c4c4c] text-white rounded-md transition-colors"
          >
            <X size={14} /> İptal Eş
          </button>
          <button 
            onClick={onayla}
            className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-md transition-colors"
          >
            <Check size={14} /> Değişiklikleri Onayla
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-4 font-mono whitespace-pre text-left leading-relaxed">
        {diffler.map((parca: Change, index: number) => {
          let sinif = "text-neutral-300";
          let arkaplan = "";
          
          if (parca.added) {
            sinif = "text-green-400";
            arkaplan = "bg-green-500/10";
          } else if (parca.removed) {
            sinif = "text-red-400 line-through opacity-70";
            arkaplan = "bg-red-500/10";
          }

          return (
            <div key={index} className={`w-full ${arkaplan}`}>
              <span className={sinif}>{parca.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
