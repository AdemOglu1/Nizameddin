import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Music, SkipForward, X } from 'lucide-react';

const RADYOLAR = [
  { isim: 'Lofi Çalışma Ritimleri', url: 'https://stream.zeno.fm/f3wvbbqmdg8uv' },
  { isim: 'Derin Odak (Ambient)', url: 'https://ice1.somafm.com/dronezone-128-mp3' },
  { isim: 'Klasik Odaklanma', url: 'https://live.wfmt.com/wfmt/listen.stream' },
  { isim: 'Cyberpunk / Synthwave', url: 'https://ice6.somafm.com/defcon-128-mp3' }
];

export function MuzikCalar() {
  const [acik, setAcik] = useState(false);
  const [caliyor, setCaliyor] = useState(false);
  const [seciliRadyo, setSeciliRadyo] = useState(0);
  const [ses, setSes] = useState(0.4);
  const sesReferansi = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (sesReferansi.current) {
      sesReferansi.current.volume = ses;
    }
  }, [ses]);

  const oynatDurdur = () => {
    if (caliyor) {
      sesReferansi.current?.pause();
      setCaliyor(false);
    } else {
      sesReferansi.current?.play().then(() => {
        setCaliyor(true);
      }).catch(e => {
        console.log("Oynatma hatası, tarayıcı engellemiş olabilir:", e);
        setCaliyor(false);
      });
    }
  };

  const sonrakiRadyo = () => {
    const yeniIndeks = (seciliRadyo + 1) % RADYOLAR.length;
    setSeciliRadyo(yeniIndeks);
    setCaliyor(false);
    setTimeout(() => {
      if (acik) { // Eğer açık bırakılmışsa direkt başlayabilir
        sesReferansi.current?.play().then(() => setCaliyor(true)).catch(() => {});
      }
    }, 150);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
      <audio 
        ref={sesReferansi} 
        src={RADYOLAR[seciliRadyo].url} 
        preload="none"
      />
      
      {acik && (
        <div className="bg-[#252526] border border-[#3c3c3c] rounded-xl p-4 shadow-2xl w-64 text-sm transition-all">
          <div className="flex justify-between items-center mb-4">
            <span className="text-neutral-300 font-medium flex items-center gap-2">
              <Music size={16} className="text-blue-400" />
              Odak Modu Müzikleri
            </span>
            <button onClick={() => setAcik(false)} className="text-neutral-500 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>
          
          <div className="mb-4 bg-[#1e1e1e] border border-[#3c3c3c] rounded p-2 text-center text-xs text-blue-300 truncate font-semibold">
            {RADYOLAR[seciliRadyo].isim}
          </div>

          <div className="flex items-center justify-center gap-4 mb-4">
            <button 
              onClick={oynatDurdur}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-full p-3 transition-colors shadow-lg shadow-blue-500/20"
            >
              {caliyor ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
            </button>
            <button 
              onClick={sonrakiRadyo}
              className="text-neutral-400 hover:text-white transition-colors bg-[#3c3c3c] hover:bg-[#4c4c4c] p-2 rounded-full"
              title="Sonraki İstasyon"
            >
              <SkipForward size={16} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {ses === 0 ? <VolumeX size={16} className="text-neutral-400 shrink-0" /> : <Volume2 size={16} className="text-neutral-400 shrink-0" />}
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05" 
              value={ses} 
              onChange={(e) => setSes(parseFloat(e.target.value))}
              className="flex-1 h-1.5 bg-[#3c3c3c] rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>
      )}

      {!acik && (
        <button 
          onClick={() => setAcik(true)}
          className={`bg-[#252526] border border-[#3c3c3c] rounded-full p-3 shadow-lg hover:bg-[#2d2d2d] transition-all flex items-center justify-center ${caliyor ? 'text-blue-400 shadow-blue-500/20' : 'text-neutral-400'}`}
          title="Müzik Çaları Aç"
        >
          <Music size={22} className={caliyor ? 'animate-pulse' : ''} />
        </button>
      )}
    </div>
  );
}
