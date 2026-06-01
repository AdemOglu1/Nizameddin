import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import * as Babel from '@babel/standalone';

interface KonsolMesaji {
  tip: 'log' | 'error' | 'warn';
  mesaj: string;
  zaman: Date;
}

interface UcBoyutluOnizlemeProps {
  kod: string;
}

export function UcBoyutluOnizleme({ kod }: UcBoyutluOnizlemeProps) {
  const montajRef = useRef<HTMLDivElement>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [konsolMesajlari, setKonsolMesajlari] = useState<KonsolMesaji[]>([]);

  useEffect(() => {
    if (!montajRef.current) return;

    // SAHNE KURULUMU
    const sahne = new THREE.Scene();
    sahne.background = new THREE.Color('#1e1e1e');
    const kamera = new THREE.PerspectiveCamera(75, montajRef.current.clientWidth / montajRef.current.clientHeight, 0.1, 1000);
    const isleyici = new THREE.WebGLRenderer({ antialias: true });
    
    isleyici.setSize(montajRef.current.clientWidth, montajRef.current.clientHeight);
    montajRef.current.innerHTML = '';
    montajRef.current.appendChild(isleyici.domElement);

    const ortamIsigi = new THREE.AmbientLight(0xffffff, 0.5);
    sahne.add(ortamIsigi);
    const noktaIsik = new THREE.PointLight(0xffffff, 1);
    noktaIsik.position.set(10, 10, 10);
    sahne.add(noktaIsik);

    kamera.position.z = 5;

    let guncellemeFonksiyonu: ((zaman: number) => void) | null = null;
    let animasyonId: number;

    // Kötü niyetli olabilecek kodları basitçe yakalamak için güvenlik kontrolü (Sandbox)
    const tehlikeliKelimeler = ['require(', 'process.', 'import(', 'eval(', 'child_process', 'fs.'];
    const tehlikeliMi = tehlikeliKelimeler.some(kelime => kod.includes(kelime));

    if (tehlikeliMi) {
      setHata("Güvenlik Uyarısı: Sisteminizde zarara yol açabilecek bazı node/tarayıcı API'lerinin kullanımı engellenmiştir.");
      return;
    }

    const ozelKonsol = {
      log: (...args: any[]) => setKonsolMesajlari(o => [...o, { tip: 'log', mesaj: args.join(' '), zaman: new Date() }]),
      error: (...args: any[]) => setKonsolMesajlari(o => [...o, { tip: 'error', mesaj: args.join(' '), zaman: new Date() }]),
      warn: (...args: any[]) => setKonsolMesajlari(o => [...o, { tip: 'warn', mesaj: args.join(' '), zaman: new Date() }]),
    };

    const sonsuzDonguEklentisi = ({ types: t }: any) => {
      return {
        visitor: {
          "WhileStatement|ForStatement|DoWhileStatement"(path: any) {
            const startVar = path.scope.generateUidIdentifier("loopStart");
            path.scope.parent.push({ id: startVar, init: t.callExpression(t.identifier("Date.now"), []) });
            
            const timeCheck = t.ifStatement(
              t.binaryExpression(
                ">",
                t.binaryExpression("-", t.callExpression(t.identifier("Date.now"), []), startVar),
                t.numericLiteral(1000)
              ),
              t.throwStatement(t.newExpression(t.identifier("Error"), [t.stringLiteral("Sonsuz döngü tespit edildi! (Zaman aşımı)")]))
            );
            
            if (t.isBlockStatement(path.node.body)) {
              path.node.body.body.unshift(timeCheck);
            } else {
              path.node.body = t.blockStatement([timeCheck, path.node.body]);
            }
          }
        }
      };
    };

    try {
      setKonsolMesajlari([]); 
      
      const babelSonucu = Babel.transform(kod, {
        plugins: [sonsuzDonguEklentisi],
        presets: ["env"]
      });
      const guvenliKod = babelSonucu.code || kod;

      const kullaniciFonksiyonu = new Function('THREE', 'scene', 'sahne', 'console', guvenliKod);
      const sonuc = kullaniciFonksiyonu(THREE, sahne, sahne, ozelKonsol);
      
      if (typeof sonuc === 'function') {
        guncellemeFonksiyonu = sonuc;
      }
      setHata(null);
    } catch (h: any) {
      console.error('Kullanıcı Kod Hatası:', h);
      setHata(h.message || 'Betik çalıştırılırken hata oluştu');
    }

    const canlandir = (zaman: number) => {
      animasyonId = requestAnimationFrame(canlandir);
      if (guncellemeFonksiyonu) {
        try {
          guncellemeFonksiyonu(zaman);
        } catch (h) {
          console.error("Çalışma zamanı hatası:", h);
          guncellemeFonksiyonu = null; 
        }
      }
      isleyici.render(sahne, kamera);
    };

    canlandir(0);

    const boyutDegisimi = () => {
      if (!montajRef.current) return;
      kamera.aspect = montajRef.current.clientWidth / montajRef.current.clientHeight;
      kamera.updateProjectionMatrix();
      isleyici.setSize(montajRef.current.clientWidth, montajRef.current.clientHeight);
    };

    window.addEventListener('resize', boyutDegisimi);

    return () => {
      window.removeEventListener('resize', boyutDegisimi);
      cancelAnimationFrame(animasyonId);
      isleyici.dispose();
      sahne.clear();
    };
  }, [kod]);

  return (
    <div className="relative w-full h-full bg-[#1e1e1e] overflow-hidden rounded-md border border-[#3c3c3c] flex flex-col backdrop-blur-sm shadow-xl">
      <div ref={montajRef} className="flex-1 w-full" />
      
      <div className="h-48 border-t border-[#3c3c3c] bg-[#1e1e1e]/90 flex flex-col">
        <div className="h-8 bg-[#2d2d2d]/80 flex items-center px-4 text-xs font-semibold text-neutral-400 border-b border-[#3c3c3c]">
          KONSOL / ÇIKTI
        </div>
        <div className="flex-1 overflow-y-auto p-2 font-mono text-xs">
          {konsolMesajlari.length === 0 && !hata && (
            <div className="text-neutral-600 italic">Henüz bir çıktı yok.</div>
          )}
          {hata && (
            <div className="text-red-400 mb-1 border-l-2 border-red-500 pl-2">
              <span className="font-bold">Sistem Hatası:</span> {hata}
            </div>
          )}
          {konsolMesajlari.map((msg, i) => (
            <div key={i} className={`mb-1 border-l-2 pl-2 ${msg.tip === 'error' ? 'text-red-400 border-red-500' : msg.tip === 'warn' ? 'text-yellow-400 border-yellow-500' : 'text-neutral-300 border-blue-500'}`}>
              <span className="text-neutral-500 text-[10px] mr-2">[{msg.zaman.toLocaleTimeString()}]</span>
              {msg.mesaj}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
