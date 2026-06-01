import React, { useState } from 'react';
import { Upload, Image as ImageIcon, FileBox } from 'lucide-react';

interface VarlikYoneticisiPaneliProps {
  projeKlasoru: string | null;
  kodUygula: (kodParcasi: string) => void;
}

export function VarlikYoneticisiPaneli({ projeKlasoru, kodUygula }: VarlikYoneticisiPaneliProps) {
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');
  const [varliklar, setVarliklar] = useState<{ isim: string, url: string }[]>([]);

  const dosyaYukle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dosyalar = e.target.files;
    if (!dosyalar || dosyalar.length === 0 || !projeKlasoru) return;

    setYukleniyor(true);
    setHata('');

    const dosya = dosyalar[0];
    const okuyucu = new FileReader();

    okuyucu.onloadend = async () => {
      const base64Veri = okuyucu.result as string;

      try {
        const yanit = await fetch('/api/varlik-yukle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            hedefKlasor: projeKlasoru,
            dosyaAdi: dosya.name,
            base64Veri: base64Veri
          })
        });

        const sonuc = await yanit.json();
        if (sonuc.basari) {
          setVarliklar(onceki => [...onceki, { isim: dosya.name, url: sonuc.url }]);
        } else {
          setHata(sonuc.hata || 'Yükleme başarısız oldu');
        }
      } catch (err: any) {
        setHata("Sunucu hatası: " + err.message);
      } finally {
        setYukleniyor(false);
      }
    };

    okuyucu.readAsDataURL(dosya);
  };

  const kodaEkle = (v: { isim: string, url: string }) => {
    let kod = '';
    if (v.isim.endsWith('.png') || v.isim.endsWith('.jpg') || v.isim.endsWith('.jpeg')) {
      kod = `const dokuYukleyici = new THREE.TextureLoader();\nconst doku = dokuYukleyici.load('${v.url}');\n// materyal.map = doku; // Kullanım örneği`;
    } else if (v.isim.endsWith('.gltf') || v.isim.endsWith('.glb')) {
      kod = `// Import harici GltfLoader gerektirebilir\n/* \nimport { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';\nconst yukleyici = new GLTFLoader();\nyukleyici.load('${v.url}', (gltf) => { sahne.add(gltf.scene); });\n*/`;
    } else {
      kod = `// Varlık URL'si: '${v.url}'`;
    }
    kodUygula(kod);
  };

  if (!projeKlasoru) {
    return <div className="p-4 text-sm text-neutral-400">Lütfen önce bir proje açın.</div>;
  }

  return (
    <div className="flex flex-col h-full bg-[#252526] text-white">
      <div className="p-3 border-b border-[#3c3c3c] bg-[#2d2d2d] flex justify-between items-center backdrop-blur-md bg-opacity-80">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-300">Varlıklar (Assets)</h3>
      </div>
      
      <div className="p-4 border-b border-[#3c3c3c]">
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-[#3c3c3c] rounded-lg cursor-pointer bg-[#1e1e1e] hover:bg-[#2a2d2e] transition-all hover:border-blue-500 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
            <Upload className="w-8 h-8 mb-3 text-neutral-400" />
            <p className="mb-2 text-sm text-neutral-400"><span className="font-semibold text-blue-400">Yüklemek için tıkla</span> veya sürükle bırak</p>
            <p className="text-xs text-neutral-500">PNG, JPG, GLTF, GLB</p>
          </div>
          <input type="file" className="hidden" onChange={dosyaYukle} accept=".png,.jpg,.jpeg,.gltf,.glb" disabled={yukleniyor} />
        </label>
        {yukleniyor && <div className="mt-2 text-xs text-blue-400 text-center animate-pulse">Yükleniyor...</div>}
        {hata && <div className="mt-2 text-xs text-red-400 text-center">{hata}</div>}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {varliklar.length === 0 ? (
          <div className="text-center text-xs text-neutral-500 mt-10">Henüz hiç varlık yüklenmedi.</div>
        ) : (
          varliklar.map((v, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-[#1e1e1e] rounded-md border border-[#3c3c3c] hover:border-blue-500/50 transition-colors group">
              <div className="flex items-center gap-3 overflow-hidden">
                {v.isim.match(/\.(png|jpg|jpeg)$/i) ? <ImageIcon size={18} className="text-blue-400 shrink-0" /> : <FileBox size={18} className="text-emerald-400 shrink-0" />}
                <span className="text-sm truncate text-neutral-300" title={v.isim}>{v.isim}</span>
              </div>
              <button 
                onClick={() => kodaEkle(v)}
                className="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded transition-colors opacity-0 group-hover:opacity-100 shrink-0 shadow-lg shadow-blue-500/20"
                title="Kodu Önizlemeye Ekle"
              >
                Kullan
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
