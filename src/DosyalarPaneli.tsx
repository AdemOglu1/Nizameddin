import React, { useState } from 'react';
import { FileCode, Plus, Trash2 } from 'lucide-react';
import { SanalDosya } from './tipler';

interface DosyalarPaneliProps {
  dosyalar: SanalDosya[];
  aktifDosyaIndeksi: number;
  dosyaSec: (indeks: number) => void;
  dosyaEkle: (isim: string) => void;
  dosyaSil: (indeks: number) => void;
}

export function DosyalarPaneli({ dosyalar, aktifDosyaIndeksi, dosyaSec, dosyaEkle, dosyaSil }: DosyalarPaneliProps) {
  const [yeniDosyaIsmi, setYeniDosyaIsmi] = useState('');
  const [ekleniyor, setEkleniyor] = useState(false);

  const olusturmaIslemi = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && yeniDosyaIsmi.trim()) {
      dosyaEkle(yeniDosyaIsmi.trim());
      setYeniDosyaIsmi('');
      setEkleniyor(false);
    } else if (e.key === 'Escape') {
      setEkleniyor(false);
      setYeniDosyaIsmi('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#181818] border-r border-neutral-800 text-neutral-300 w-64 shrink-0">
      <div className="p-3 border-b border-neutral-800 text-xs font-semibold text-neutral-400 uppercase tracking-wide flex justify-between items-center bg-[#252526]">
        <span>Gezgin</span>
        <button className="hover:text-white transition-colors" onClick={() => setEkleniyor(true)}>
          <Plus size={14} />
        </button>
      </div>
      <div className="py-2 flex-1 overflow-y-auto">
        {ekleniyor && (
          <div className="px-3 py-1 flex items-center gap-2">
            <FileCode size={14} className="text-neutral-500" />
            <input 
              autoFocus
              className="bg-[#1e1e1e] border border-blue-500 rounded px-1 flex-1 text-sm outline-none text-neutral-200"
              value={yeniDosyaIsmi}
              onChange={e => setYeniDosyaIsmi(e.target.value)}
              onKeyDown={olusturmaIslemi}
              onBlur={() => setEkleniyor(false)}
              placeholder="sahne.js"
            />
          </div>
        )}
        {dosyalar.map((d, i) => (
          <div 
            key={i}
            onClick={() => dosyaSec(i)}
            className={
              "px-3 py-1 text-sm flex items-center justify-between cursor-pointer group select-none " +
              (aktifDosyaIndeksi === i ? "bg-[#37373d] text-white" : "hover:bg-[#2a2d2e] text-neutral-300")
            }
          >
            <div className="flex items-center gap-2">
               <FileCode size={14} className={aktifDosyaIndeksi === i ? "text-yellow-400" : "text-neutral-500"} />
               <span className="truncate">{d.isim}</span>
            </div>
            {dosyalar.length > 1 && (
              <button 
                onClick={(e) => { e.stopPropagation(); dosyaSil(i); }}
                className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
