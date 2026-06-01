// Bu dosya ve proje tamamen Yapay Zeka (AI) tarafından oluşturulmuştur.
// Nizameddin kod editörü AI destekli bir şekilde geliştirilmiştir.

import { YanMenu, YanMenuSekmesi } from './YanMenu';
import { DosyalarPaneli } from './DosyalarPaneli';
import { GitPaneli } from './GitPaneli';
import { SohbetPaneli } from './SohbetPaneli';
import { KodEditoru } from './KodEditoru';
import { UcBoyutluOnizleme } from './UcBoyutluOnizleme';
import { AyarlarPaneli } from './AyarlarPaneli';
import { SanalDosya, SohbetMesaji, AyarlarDurumu } from './tipler';
import { FarkOnizleme } from './FarkOnizleme';
import { KarsilamaEkrani } from './KarsilamaEkrani';
import { MuzikCalar } from './MuzikCalar';
import { ProjeEkrani } from './ProjeEkrani';
import { VarlikYoneticisiPaneli } from './VarlikYoneticisiPaneli';
import { diffLines } from 'diff';
import JSZip from 'jszip';

const varsayilanKod = `// Nizameddin Sistemine Hoş Geldiniz
// 'sahne' (scene) ve 'THREE' objeleri burada genel(global) olarak kullanılabilir durumdadır.

const geometri = new THREE.TorusKnotGeometry(1, 0.3, 100, 16);
const materyal = new THREE.MeshNormalMaterial();
const dugum = new THREE.Mesh(geometri, materyal);
sahne.add(dugum);

// Buradan döndürülen fonksiyon animasyon için her karede (frame) çalıştırılır
return (zaman) => {
  dugum.rotation.x = zaman * 0.001;
  dugum.rotation.y = zaman * 0.002;
};
`;

const varsayilanKurallar = `# Nizameddin Yapay Zeka Kuralları

Bu dizin sizin projede asistan için belirlediğiniz kuralları içermektedir.
Asistan, bu dosyayı okuyarak hareket edebilir.

### Önerilen Kurallar
- Önceki özellikleri bozmadan sadece yeni eklemeler yap.
- Asla bir önceki versiyonda yapılan kodu tamamen silme (veya bir log bırakmadan silme).
- Mümkün olduğunca temiz kod yaz.
`;

const varsayilanLog = `[Nizameddin Kayıt Defteri] Uygulama Başlatıldı. Sadece ekleme yapılacak (Append-Only).\n=======================================================\n`;

export default function Uygulama() {
  const [projeKlasoru, setProjeKlasoru] = useState<string | null>(null);
  const [aktifSekme, setAktifSekme] = useState<YanMenuSekmesi>('dosyalar');
  const [dosyalar, setDosyalar] = useState<SanalDosya[]>([]);
  const [aktifDosyaIndeksi, setAktifDosyaIndeksi] = useState(0);
  const [islemeler, setIslemeler] = useState<SanalDosya[][]>([]);
  const [sohbetGecmisi, setSohbetGecmisi] = useState<SohbetMesaji[]>([]);
  const [onizlenenKod, setOnizlenenKod] = useState<string | null>(null);

  // Ayarlar State
  const [ayarlar, setAyarlar] = useState<AyarlarDurumu>({
    projeAdi: 'Nizameddin_Projesi',
    yedeklemePeriyodu: 5,
    sikistirmaAraci: 'zip',
    yedeklemeAktif: false,
    yapayZekaSaglayici: 'gemini',
    ozelLlmUrl: 'http://localhost:11434/v1/chat/completions',
    ozelLlmModel: 'llama3',
    ortakCalismaAktif: false,
    ortakCalismaOdaAramaUrl: typeof window !== 'undefined' ? `${window.location.protocol === 'https:' ? 'wss://' : 'ws://'}${window.location.host}` : 'ws://localhost:3000',
    ortakCalismaOdaIsmi: 'nizameddin-room-1'
  });
  const [hedefKlasorZatenSecili, setHedefKlasorZatenSecili] = useState(false);
  const dizinTutucu = useRef<any>(null); // FileSystemDirectoryHandle

  const kodDegisimi = (yeniKod: string) => {
    setDosyalar(onceki => onceki.map((d, i) => {
      if (i === aktifDosyaIndeksi) {
        if (projeKlasoru) {
          fetch('/api/dosya-kaydet', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hedefKlasor: projeKlasoru, dosyaAdi: d.isim, icerik: yeniKod })
          }).catch(e => console.error("Kaydetme hatası:", e));
        }
        return { ...d, icerik: yeniKod };
      }
      return d;
    }));
  };

  const yapayZekaLogEkle = (eskiKod: string, yeniKod: string, dosyaAdi: string) => {
    try {
      const diffler = diffLines(eskiKod, yeniKod);
      let eklendi = 0;
      let silindi = 0;

      diffler.forEach(parca => {
        if (parca.added) eklendi += parca.count || 0;
        if (parca.removed) silindi += parca.count || 0;
      });

      if (eklendi > 0 || silindi > 0) {
        const zaman = new Date().toLocaleString('tr-TR');
        const satirIsmi = `[${zaman}] ${dosyaAdi} dosyası Yapay Zeka tarafından güncellendi. \n > (+) ${eklendi} satır eklendi, (-) ${silindi} satır silindi.\n---\n`;

        setDosyalar(onceki => {
          const logVarMi = onceki.find(d => d.isim === 'degisiklik_gunlugu.log');
          if (logVarMi) {
            return onceki.map(d => d.isim === 'degisiklik_gunlugu.log' ? { ...d, icerik: d.icerik + satirIsmi } : d);
          }
          return [...onceki, { isim: 'degisiklik_gunlugu.log', icerik: varsayilanLog + satirIsmi }];
        });
      }
    } catch (e) {
      console.warn("Log eklenirken hata:", e);
    }
  };

  const yapayZekaKoduUygula = (kodParcasi: string) => {
    setOnizlenenKod(kodParcasi);
  };

  const ayarlariGuncelle = (yeniAyarlar: Partial<AyarlarDurumu>) => {
    setAyarlar(onceki => ({ ...onceki, ...yeniAyarlar }));
  };

  const klasorSec = async () => {
    try {
      if ('showDirectoryPicker' in window) {
        // @ts-ignore
        const tutucu = await window.showDirectoryPicker();
        dizinTutucu.current = tutucu;
        setHedefKlasorZatenSecili(true);
      } else {
        alert("Tarayıcınız dosya sistemi erişimini desteklemiyor. Yedekler indirilenler klasörüne kaydedilecek.");
        setHedefKlasorZatenSecili(true);
      }
    } catch (hata) {
      console.warn("Klasör seçimi iptal edildi veya hata:", hata);
    }
  };

  const yedeklemeYap = async () => {
    if (dosyalar.length === 0) return;

    try {
      const zip = new JSZip();
      dosyalar.forEach(dosya => {
        zip.file(dosya.isim, dosya.icerik);
      });

      const icerik = await zip.generateAsync({ type: 'blob' });
      
      const suAn = new Date();
      const zamanDamgasi = suAn.getFullYear() + "-" + (suAn.getMonth() + 1).toString().padStart(2, '0') + "-" + suAn.getDate().toString().padStart(2, '0') + "_" + suAn.getHours().toString().padStart(2, '0') + "-" + suAn.getMinutes().toString().padStart(2, '0');
      const uzanti = ayarlar.sikistirmaAraci;
      const dosyaAdi = ayarlar.projeAdi + "_" + zamanDamgasi + "." + uzanti;

      if (dizinTutucu.current) {
        // File System Access API
        const dosyaTutucu = await dizinTutucu.current.getFileHandle(dosyaAdi, { create: true });
        const yazici = await dosyaTutucu.createWritable();
        await yazici.write(icerik);
        await yazici.close();
      } else {
        // İndirme olarak yedekle (Fallback)
        const url = URL.createObjectURL(icerik);
        const a = document.createElement('a');
        a.href = url;
        a.download = dosyaAdi;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      console.log("Yedekleme başarılı: " + dosyaAdi);
    } catch (error) {
      console.error("Yedekleme sırasında hata:", error);
    }
  };

  // Otomatik yedekleme döngüsü
  useEffect(() => {
    if (!ayarlar.yedeklemeAktif) return;

    const aralik = ayarlar.yedeklemePeriyodu * 60 * 1000;
    const zamanlayici = setInterval(() => {
      yedeklemeYap();
    }, aralik);

    return () => clearInterval(zamanlayici);
  }, [ayarlar.yedeklemeAktif, ayarlar.yedeklemePeriyodu, ayarlar.projeAdi, ayarlar.sikistirmaAraci, dosyalar]);

  const guncelDosya = dosyalar[aktifDosyaIndeksi];

  if (!projeKlasoru) {
    return <ProjeEkrani projeAcildi={(klasor, yuklenenDosyalar) => {
      setProjeKlasoru(klasor);
      setDosyalar(yuklenenDosyalar);
    }} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#1e1e1e] text-white overflow-hidden font-sans">
      <KarsilamaEkrani />
      <MuzikCalar />
      <YanMenu aktifSekme={aktifSekme} sekmeDegistir={setAktifSekme} />
      
      {/* Sol Panel */}
      {aktifSekme === 'dosyalar' && (
        <DosyalarPaneli 
          dosyalar={dosyalar} 
          aktifDosyaIndeksi={aktifDosyaIndeksi} 
          dosyaSec={setAktifDosyaIndeksi}
          dosyaEkle={(isim) => {
            setDosyalar(onceki => [...onceki, { isim, icerik: '// yeni dosya' }]);
            setAktifDosyaIndeksi(dosyalar.length);
          }}
          dosyaSil={(indeks) => {
            const yeniDosyalar = dosyalar.filter((_, i) => i !== indeks);
            setDosyalar(yeniDosyalar);
            if (aktifDosyaIndeksi >= yeniDosyalar.length) {
              setAktifDosyaIndeksi(yeniDosyalar.length - 1);
            }
          }}
        />
      )}

      {aktifSekme === 'varliklar' && (
        <div className="w-80 shrink-0 border-r border-[#252526] bg-[#1e1e1e]">
          <VarlikYoneticisiPaneli 
            projeKlasoru={projeKlasoru}
            kodUygula={yapayZekaKoduUygula}
          />
        </div>
      )}

      {aktifSekme === 'git' && (
        <GitPaneli 
          dosyalar={dosyalar} 
          islemeler={islemeler} 
          islemeYap={() => {
             setIslemeler(onceki => [...onceki, JSON.parse(JSON.stringify(dosyalar))]);
          }}
          geriYukle={(eskiDosyalar) => {
            setDosyalar(eskiDosyalar);
            setAktifDosyaIndeksi(0);
          }}
        />
      )}

      {aktifSekme === 'sohbet' && (
        <SohbetPaneli 
          sohbetGecmisi={sohbetGecmisi} 
          gecmisiGuncelle={setSohbetGecmisi} 
          mevcutKod={guncelDosya ? guncelDosya.icerik : ''} 
          kodUygula={yapayZekaKoduUygula} 
          ayarlar={ayarlar} 
        />
      )}

      {aktifSekme === 'ayarlar' && (
        <AyarlarPaneli 
          ayarlar={ayarlar}
          ayarlariGuncelle={ayarlariGuncelle}
          klasorSec={klasorSec}
          hedefKlasorZatenSecili={hedefKlasorZatenSecili}
        />
      )}

      {/* Ana Çalışma Alanı */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden border-l border-[#252526]">
        {/* Editor Bölümü */}
        <div className="flex-1 flex flex-col min-w-0 border-b lg:border-b-0 lg:border-r border-[#252526]">
          <div className="h-9 bg-[#2d2d2d] flex flex-row items-center px-4 text-sm text-neutral-400 border-b border-[#1e1e1e] gap-2">
            <span className="text-white border-b-2 border-blue-500 h-full flex items-center">{guncelDosya ? guncelDosya.isim : ''}</span>
          </div>
          <div className="flex-1 overflow-hidden relative">
            {onizlenenKod && guncelDosya ? (
              <FarkOnizleme 
                eskiKod={guncelDosya.icerik}
                yeniKod={onizlenenKod}
                onayla={() => {
                  yapayZekaLogEkle(guncelDosya.icerik, onizlenenKod, guncelDosya.isim);
                  kodDegisimi(onizlenenKod);
                  setOnizlenenKod(null);
                }}
                iptal={() => setOnizlenenKod(null)}
              />
            ) : (
              guncelDosya && (
                <KodEditoru 
                  kod={guncelDosya.icerik} 
                  degisimde={kodDegisimi} 
                  dosyaAdi={guncelDosya.isim}
                  ortakCalismaAktif={ayarlar.ortakCalismaAktif}
                  wsUrl={ayarlar.ortakCalismaOdaAramaUrl}
                  odaIsmi={ayarlar.ortakCalismaOdaIsmi}
                />
              )
            )}
          </div>
        </div>

        {/* 3D Önizleme Bölümü */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
          <div className="h-9 bg-[#2d2d2d] flex flex-row justify-between items-center px-4 text-xs font-semibold text-neutral-400 border-b border-[#1e1e1e] tracking-wide uppercase">
            <span>3 BOYUTLU ÖNİZLEME</span>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  if (!guncelDosya) return;
                  const htmlIcerik = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>\${guncelDosya.isim} - Dışa Aktarılan Proje</title>
    <style>
        body { margin: 0; overflow: hidden; background-color: #1e1e1e; }
        canvas { display: block; }
    </style>
</head>
<body>
    <script async src="https://unpkg.com/es-module-shims@1.8.0/dist/es-module-shims.js"></script>
    <script type="importmap">
      {
        "imports": {
          "three": "https://unpkg.com/three@0.160.0/build/three.module.js"
        }
      }
    </script>
    <script type="module">
        import * as THREE from 'three';

        const sahne = new THREE.Scene();
        sahne.background = new THREE.Color('#1e1e1e');
        
        const kamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        kamera.position.z = 5;
        
        const isleyici = new THREE.WebGLRenderer({ antialias: true });
        isleyici.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(isleyici.domElement);

        const ortamIsigi = new THREE.AmbientLight(0xffffff, 0.5);
        sahne.add(ortamIsigi);
        const noktaIsik = new THREE.PointLight(0xffffff, 1);
        noktaIsik.position.set(10, 10, 10);
        sahne.add(noktaIsik);

        window.addEventListener('resize', () => {
            kamera.aspect = window.innerWidth / window.innerHeight;
            kamera.updateProjectionMatrix();
            isleyici.setSize(window.innerWidth, window.innerHeight);
        });

        const kod = \`${guncelDosya.icerik.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;
        
        let guncellemeFonksiyonu = null;
        try {
            const kullaniciFonksiyonu = new Function('THREE', 'scene', 'sahne', kod);
            const sonuc = kullaniciFonksiyonu(THREE, sahne, sahne);
            if (typeof sonuc === 'function') {
                guncellemeFonksiyonu = sonuc;
            }
        } catch(e) {
            console.error("Dışa aktarılan kod çalışırken hata:", e);
            document.body.innerHTML = "<div style='color:red; padding:20px; font-family:sans-serif;'>Kod Hatası: " + e.message + "</div>";
        }

        const canlandir = (zaman) => {
            requestAnimationFrame(canlandir);
            if (guncellemeFonksiyonu) {
                guncellemeFonksiyonu(zaman);
            }
            isleyici.render(sahne, kamera);
        };
        
        requestAnimationFrame(canlandir);
    </script>
</body>
</html>`;
                  
                  const blob = new Blob([htmlIcerik], { type: 'text/html' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = guncelDosya.isim.split('.')[0] + '_oyun.html';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="text-blue-400 hover:text-blue-300 font-medium normal-case bg-blue-900/30 px-3 py-1 rounded transition-colors"
                title="Tarayıcılar İçin Basit HTML Çıktı"
              >
                Web Export
              </button>
              
              <button 
                onClick={async () => {
                  if (!guncelDosya) return;
                  const htmlIcerik = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>\${guncelDosya.isim} - Masaüstü Proje</title>
    <style>
        body { margin: 0; overflow: hidden; background-color: #1e1e1e; }
        canvas { display: block; }
    </style>
</head>
<body>
    <script async src="node_modules/es-module-shims/dist/es-module-shims.js"></script>
    <script type="importmap">
      {
        "imports": {
          "three": "./node_modules/three/build/three.module.js"
        }
      }
    </script>
    <script type="module">
        import * as THREE from 'three';

        const sahne = new THREE.Scene();
        sahne.background = new THREE.Color('#1e1e1e');
        
        const kamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        kamera.position.z = 5;
        
        const isleyici = new THREE.WebGLRenderer({ antialias: true });
        isleyici.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(isleyici.domElement);

        const ortamIsigi = new THREE.AmbientLight(0xffffff, 0.5);
        sahne.add(ortamIsigi);
        const noktaIsik = new THREE.PointLight(0xffffff, 1);
        noktaIsik.position.set(10, 10, 10);
        sahne.add(noktaIsik);

        window.addEventListener('resize', () => {
            kamera.aspect = window.innerWidth / window.innerHeight;
            kamera.updateProjectionMatrix();
            isleyici.setSize(window.innerWidth, window.innerHeight);
        });

        const kod = \`${guncelDosya.icerik.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;
        
        let guncellemeFonksiyonu = null;
        try {
            const kullaniciFonksiyonu = new Function('THREE', 'scene', 'sahne', kod);
            const sonuc = kullaniciFonksiyonu(THREE, sahne, sahne);
            if (typeof sonuc === 'function') {
                guncellemeFonksiyonu = sonuc;
            }
        } catch(e) {
            console.error("Dışa aktarılan kod çalışırken hata:", e);
            document.body.innerHTML = "<div style='color:red; padding:20px; font-family:sans-serif;'>Kod Hatası: " + e.message + "</div>";
        }

        const canlandir = (zaman) => {
            requestAnimationFrame(canlandir);
            if (guncellemeFonksiyonu) {
                guncellemeFonksiyonu(zaman);
            }
            isleyici.render(sahne, kamera);
        };
        
        requestAnimationFrame(canlandir);
    </script>
</body>
</html>`;
                  
                  const packageJson = {
                    "name": guncelDosya.isim.split('.')[0].toLowerCase().replace(/[^a-z0-9]/g, "-"),
                    "version": "1.0.0",
                    "description": "Nizameddin Engine Masaüstü Ürünü",
                    "main": "main.js",
                    "scripts": {
                      "start": "npx electron .",
                      "build:win": "npx electron-builder --win",
                      "build:mac": "npx electron-builder --mac",
                      "build:linux": "npx electron-builder --linux"
                    },
                    "dependencies": {
                      "three": "^0.160.0",
                      "es-module-shims": "^1.8.0"
                    },
                    "devDependencies": {
                      "electron": "^29.0.0",
                      "electron-builder": "^24.9.1"
                    },
                    "build": {
                      "appId": "com.nizameddin." + guncelDosya.isim.split('.')[0].toLowerCase().replace(/[^a-z0-9]/g, ""),
                      "productName": guncelDosya.isim.split('.')[0],
                      "directories": {
                        "output": "dist_build"
                      }
                    }
                  };

                  const mainJs = `
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function createWindow () {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    title: "${guncelDosya.isim.split('.')[0]}",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile('index.html');
  win.removeMenu();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
                  `;

                  const readmeText = `# Steam / Epic / Masaüstü Yayınlama

Bu zip dosyası Electron tabanlı bağımsız bir yazılım projesidir. 

**Çalıştırmak İçin:**
1. Bilgisayarınızda Node.js yüklü olduğundan emin olun (nodejs.org)
2. Klasörde komut istemcisi (Terminal / CMD) açın.
3. Bağımlılıkları yüklemek için yazın: \`npm install\`
4. Oyunu PC'de test etmek için yazın: \`npm start\`

**Steam veya Epic İçin .EXE (Yürütülebilir) Çıktı Almak:**
- Windows EXE: \`npm run build:win\`
- MacOS APP: \`npm run build:mac\`
- Linux AppImage: \`npm run build:linux\`

İşlem bitince çıktılarınız \`dist_build\` klasöründe hazır olacaktır.
`;
                  
                  const zip = new JSZip();
                  zip.file("package.json", JSON.stringify(packageJson, null, 2));
                  zip.file("main.js", mainJs);
                  zip.file("index.html", htmlIcerik);
                  zip.file("README.md", readmeText);

                  try {
                    const icerik = await zip.generateAsync({ type: 'blob' });
                    const url = URL.createObjectURL(icerik);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = guncelDosya.isim.split('.')[0] + '_SteamBuild.zip';
                    a.click();
                    URL.revokeObjectURL(url);
                  } catch (e) {
                    console.error("Zip oluşturma hatası:", e);
                  }
                }}
                className="text-purple-400 hover:text-purple-300 font-medium normal-case bg-purple-900/30 px-3 py-1 rounded transition-colors border border-purple-800/50"
                title="Masaüstü uygulaması olarak indir (.exe / .app altyapısı)"
              >
                PC Oyun Çıktısı (Steam / Epic)
              </button>
            </div>
          </div>
          <div className="flex-1 p-2 relative">
             {guncelDosya && (
               <UcBoyutluOnizleme kod={guncelDosya.icerik} />
             )}
          </div>
        </div>

      </div>
    </div>
  );
}
