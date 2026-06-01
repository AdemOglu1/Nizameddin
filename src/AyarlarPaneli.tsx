import React, { useRef } from 'react';
import { Settings, FolderDown, Save, Info } from 'lucide-react';
import { AyarlarDurumu } from './tipler';

interface AyarlarPaneliProps {
  ayarlar: AyarlarDurumu;
  ayarlariGuncelle: (yeniAyarlar: Partial<AyarlarDurumu>) => void;
  klasorSec: () => void;
  hedefKlasorZatenSecili: boolean;
}

export function AyarlarPaneli({ ayarlar, ayarlariGuncelle, klasorSec, hedefKlasorZatenSecili }: AyarlarPaneliProps) {
  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] border-r border-[#252526] text-neutral-300 w-80 shrink-0">
      <div className="p-4 border-b border-[#252526] text-sm font-semibold text-neutral-300 uppercase tracking-wide flex items-center gap-2 bg-[#252526]">
        <Settings size={16} /> Ayarlar
      </div>
      
      <div className="p-4 flex-1 overflow-y-auto space-y-6">
        {/* Proje Adı */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-neutral-400 block">Proje Adı</label>
          <input 
            type="text" 
            value={ayarlar.projeAdi}
            onChange={(e) => ayarlariGuncelle({ projeAdi: e.target.value })}
            className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
            placeholder="OyunProjesi"
          />
        </div>

        {/* Yedekleme Sıklığı */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-neutral-400 block">Yedekleme Periyodu (Dakika)</label>
          <input 
            type="number" 
            min="1"
            value={ayarlar.yedeklemePeriyodu}
            onChange={(e) => ayarlariGuncelle({ yedeklemePeriyodu: parseInt(e.target.value) || 1 })}
            className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
          />
        </div>

        {/* Sıkıştırma Formatı */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-neutral-400 block">Sıkıştırma Programı</label>
          <select 
            value={ayarlar.sikistirmaAraci}
            onChange={(e) => ayarlariGuncelle({ sikistirmaAraci: e.target.value as any })}
            className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200 appearance-none"
          >
            <option value="zip">WinZIP / 7-Zip (.zip)</option>
            <option value="7z">7-Zip (.7z)</option>
            <option value="rar">WinRAR (.rar)</option>
          </select>
          <div className="text-xs text-amber-500 flex items-start gap-1 mt-1">
            <Info size={14} className="shrink-0 mt-0.5" />
            <p className="leading-tight">Tarayıcı tabanlı yetki sınırları nedeniyle tüm dosyalar dahili jszip kütüphanesi ile zıplenir ancak isteğinize göre son uzantı .rar veya .7z olarak isimlendirilebilir.</p>
          </div>
        </div>

        {/* Hedef Klasör */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-neutral-400 block">Otomatik Yedekleme Klasörü</label>
          <button 
            onClick={klasorSec}
            className="w-full bg-[#3c3c3c] hover:bg-[#4c4c4c] border border-[#454545] rounded-md px-3 py-2 text-sm transition-colors flex items-center justify-center gap-2"
          >
            <FolderDown size={16} />
            {hedefKlasorZatenSecili ? 'Klasör Seçildi - Değiştir' : 'Yerel Klasör Seç'}
          </button>
          {!hedefKlasorZatenSecili && (
            <p className="text-xs text-neutral-500 mt-1">
              Yedekleme için bilgisayarınızdan bir klasör seçmelisiniz.
            </p>
          )}
        </div>

        {/* Yedekleme Aktif/Pasif */}
        <div className="pt-4 border-t border-[#3c3c3c]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox"
              checked={ayarlar.yedeklemeAktif}
              onChange={(e) => ayarlariGuncelle({ yedeklemeAktif: e.target.checked })}
              className="w-4 h-4 rounded border-neutral-600 bg-[#3c3c3c] accent-blue-500"
            />
            <span className="text-sm font-medium text-neutral-300">Otomatik Yedeklemeyi Başlat</span>
          </label>
        </div>

        {/* AI Sağlayıcı */}
        <div className="pt-4 border-t border-[#3c3c3c] space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-400 block">Yapay Zeka (LLM) Sağlayıcısı</label>
            <select 
              value={ayarlar.yapayZekaSaglayici}
              onChange={(e) => ayarlariGuncelle({ yapayZekaSaglayici: e.target.value as any })}
              className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200 appearance-none"
            >
              <option value="gemini">Google Gemini (Varsayılan)</option>
              <option value="ozel">Özel API (Lokal/Ağ LLM - OpenAI Uyumlu)</option>
            </select>
            <p className="text-xs text-neutral-500 mt-1">Sunucu, internet bağlantısına ihtiyaç duymadan bu adrese istek atabilir.</p>
          </div>

          {ayarlar.yapayZekaSaglayici === 'ozel' && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-400 block">API Adresi (Endpoint URL)</label>
                <input 
                  type="text" 
                  value={ayarlar.ozelLlmUrl}
                  onChange={(e) => ayarlariGuncelle({ ozelLlmUrl: e.target.value })}
                  className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
                  placeholder="http://localhost:11434/v1/chat/completions"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-400 block">Model Adı</label>
                <input 
                  type="text" 
                  value={ayarlar.ozelLlmModel}
                  onChange={(e) => ayarlariGuncelle({ ozelLlmModel: e.target.value })}
                  className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
                  placeholder="llama3"
                />
              </div>
            </>
          )}
        </div>

        {/* Ortak Çalışma (Multiplayer) */}
        <div className="pt-4 border-t border-[#3c3c3c] space-y-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox"
              checked={ayarlar.ortakCalismaAktif}
              onChange={(e) => ayarlariGuncelle({ ortakCalismaAktif: e.target.checked })}
              className="w-4 h-4 rounded border-neutral-600 bg-[#3c3c3c] accent-blue-500"
            />
            <span className="text-sm font-medium text-blue-400">Gerçek Zamanlı Ortak Çalışma</span>
          </label>
          <div className="text-xs text-neutral-500 mb-2">Aynı dosya üzerinde yüzlerce kişi ile eşzamanlı olarak çakışmasız kod yazın.</div>
          
          {ayarlar.ortakCalismaAktif && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-400 block">WebSocket Sunucu URL</label>
                <input 
                  type="text" 
                  value={ayarlar.ortakCalismaOdaAramaUrl}
                  onChange={(e) => ayarlariGuncelle({ ortakCalismaOdaAramaUrl: e.target.value })}
                  className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
                  placeholder="ws://localhost:3000"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-400 block">Oda (Room) Adı</label>
                <input 
                  type="text" 
                  value={ayarlar.ortakCalismaOdaIsmi}
                  onChange={(e) => ayarlariGuncelle({ ortakCalismaOdaIsmi: e.target.value })}
                  className="w-full bg-[#3c3c3c] border border-[#454545] rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 text-neutral-200"
                  placeholder="nizameddin-room-1"
                />
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
