import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Code } from 'lucide-react';
import { SohbetMesaji, AyarlarDurumu } from './tipler';

interface YapayZekaPaneliProps {
  sohbetGecmisi: SohbetMesaji[];
  gecmisiGuncelle: React.Dispatch<React.SetStateAction<SohbetMesaji[]>>;
  mevcutKod: string;
  kodUygula?: (kod: string) => void;
  ayarlar: AyarlarDurumu;
}

export function YapayZekaPaneli({ sohbetGecmisi, gecmisiGuncelle, mevcutKod, kodUygula, ayarlar }: YapayZekaPaneliProps) {
  const [girdi, setGirdi] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const bitisRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bitisRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sohbetGecmisi]);

  const gonder = async () => {
    if (!girdi.trim()) return;
    
    const kullaniciMesaji = girdi.trim();
    setGirdi('');
    gecmisiGuncelle(onceki => [...onceki, { rol: 'kullanici', icerik: kullaniciMesaji }]);
    setYukleniyor(true);

    try {
      const yanit = await fetch('/api/sohbet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          istek: kullaniciMesaji,
          kodBaglami: mevcutKod,
          ayarlar: ayarlar,
          gecmis: sohbetGecmisi
        })
      });
      const veri = await yanit.json();
      
      gecmisiGuncelle(onceki => [...onceki, { rol: 'asistan', icerik: veri.metin }]);
    } catch (hata) {
      gecmisiGuncelle(onceki => [...onceki, { rol: 'asistan', icerik: 'Yapay zeka ile iletişim hatası.' }]);
    } finally {
      setYukleniyor(false);
    }
  };

  const tusaBasildi = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      gonder();
    }
  };

  const mesajiCozumle = (icerik: string) => {
    const parcalar = icerik.split(/(```[\w]*\n[\s\S]*?\n```)/g);
    return parcalar.map((parca, i) => {
      if (parca.startsWith('```')) {
        const kodEslesmesi = parca.match(/```[\w]*\n([\s\S]*?)\n```/);
        const kodParcasi = kodEslesmesi ? kodEslesmesi[1] : '';
        return (
          <div key={i} className="my-3 bg-neutral-900 rounded border border-neutral-700 overflow-hidden">
            <div className="bg-neutral-800 px-3 py-1 flex justify-between items-center text-xs text-neutral-400">
              <span>Kod Parçacığı</span>
              {kodUygula && (
                <button 
                  onClick={() => kodUygula(kodParcasi)}
                  className="hover:text-blue-400 flex items-center gap-1 transition-colors"
                >
                  <Code size={12}/> Editöre Uygula
                </button>
              )}
            </div>
            <pre className="p-3 text-xs overflow-x-auto text-blue-200">
              <code>{kodParcasi}</code>
            </pre>
          </div>
        );
      }
      return <p key={i} className="whitespace-pre-wrap">{parca}</p>;
    });
  };

  return (
    <div className="flex flex-col h-full bg-[#181818] border-r border-neutral-800 text-neutral-300 w-80 shrink-0">
      <div className="p-3 border-b border-neutral-800 text-xs font-semibold text-neutral-400 uppercase tracking-wide flex items-center gap-2">
        <Bot size={14} /> Nizameddin Asistanı
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-4 text-sm">
        {sohbetGecmisi.length === 0 && (
          <div className="text-center text-neutral-500 mt-10">
            <Bot size={32} className="mx-auto mb-2 opacity-50" />
            <p>Three.js ile ortam oluşturmak için Nizameddin'e sorun.</p>
          </div>
        )}
        
        {sohbetGecmisi.map((mesaj, indeks) => (
          <div key={indeks} className={"flex gap-3 " + (mesaj.rol === 'kullanici' ? 'flex-row-reverse' : '')}>
            <div className="shrink-0 mt-1">
              {mesaj.rol === 'kullanici' ? <User size={16} className="text-blue-400" /> : <Bot size={16} className="text-emerald-400" />}
            </div>
            <div className="leading-relaxed">
              {mesaj.rol === 'asistan' ? mesajiCozumle(mesaj.icerik) : mesaj.icerik}
            </div>
          </div>
        ))}
        {yukleniyor && (
          <div className="flex items-center gap-2 text-neutral-500">
            <div className="w-4 h-4 rounded-full border-2 border-neutral-600 border-t-emerald-500 animate-spin"></div>
            Düşünüyor...
          </div>
        )}
        <div ref={bitisRef} />
      </div>

      <div className="p-3 border-t border-neutral-800">
        <div className="relative">
          <textarea
            value={girdi}
            onChange={(e) => setGirdi(e.target.value)}
            onKeyDown={tusaBasildi}
            placeholder="Yapay zekadan 3 boyutlu kod yazmasını isteyin..."
            className="w-full bg-[#1e1e1e] border border-neutral-700 rounded-md py-2 pl-3 pr-10 text-sm resize-none focus:outline-none focus:border-blue-500 text-neutral-200 hide-scrollbar"
            rows={3}
          />
          <button 
            onClick={gonder}
            disabled={yukleniyor || !girdi.trim()}
            className="absolute bottom-3 right-3 text-neutral-400 hover:text-blue-400 disabled:opacity-50 transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
