import React, { useState, useEffect, useRef } from 'react';
import { FolderPlus, FolderOpen, Play } from 'lucide-react';
import * as THREE from 'three';

interface ProjeEkraniProps {
  projeAcildi: (hedefKlasor: string, dosyalar: any[]) => void;
}

export function ProjeEkrani({ projeAcildi }: ProjeEkraniProps) {
  const [klasorYolu, setKlasorYolu] = useState('C:\\Projeler\\YeniOyun');
  const [hata, setHata] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0a0a');
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    const geometry = new THREE.IcosahedronGeometry(2, 2);
    const material = new THREE.MeshBasicMaterial({ 
      color: 0x3b82f6, 
      wireframe: true, 
      transparent: true, 
      opacity: 0.15 
    });
    
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);
    camera.position.z = 5;

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      sphere.rotation.x += 0.001;
      sphere.rotation.y += 0.002;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      renderer.dispose();
      if (mountRef.current) mountRef.current.innerHTML = '';
    };
  }, []);

  const projeOlustur = async () => {
    setYukleniyor(true);
    setHata('');
    try {
      const yanit = await fetch('/api/proje-olustur', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hedefKlasor: klasorYolu })
      });
      const veri = await yanit.json();
      if (veri.basari) {
        projeAc();
      } else {
        setHata(veri.hata || 'Bilinmeyen bir hata oluştu');
        setYukleniyor(false);
      }
    } catch (e: any) {
      setHata(e.message);
      setYukleniyor(false);
    }
  };

  const projeAc = async () => {
    setYukleniyor(true);
    setHata('');
    try {
      const yanit = await fetch('/api/proje-ac', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hedefKlasor: klasorYolu })
      });
      const veri = await yanit.json();
      if (veri.basari) {
        projeAcildi(klasorYolu, veri.dosyalar);
      } else {
        setHata(veri.hata || 'Klasör bulunamadı veya açılamadı.');
      }
    } catch (e: any) {
      setHata("Sunucuya bağlanılamadı. " + e.message);
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center text-white overflow-hidden">
      {/* 3D Arka Plan */}
      <div ref={mountRef} className="absolute inset-0 z-0 pointer-events-none" />
      
      {/* İçerik */}
      <div className="relative z-10 max-w-xl w-full flex flex-col gap-8 animate-in fade-in zoom-in duration-700">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-24 h-24 bg-blue-600/10 backdrop-blur-md rounded-3xl flex items-center justify-center text-blue-400 border border-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
            <Play size={48} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">Nizameddin</h1>
            <p className="text-neutral-400 mt-2 font-medium tracking-wide">Premium Yapay Zeka Oyun Motoru</p>
          </div>
        </div>

        <div className="bg-[#121212]/70 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <div className="mb-8">
            <label className="block text-sm font-semibold text-neutral-300 mb-3 tracking-wide uppercase">
              Proje Dizin Yolu
            </label>
            <input 
              type="text" 
              value={klasorYolu}
              onChange={(e) => setKlasorYolu(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono text-sm"
              placeholder="C:\\Projeler\\Oyunum"
            />
          </div>

          {hata && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl flex items-center gap-3">
              <span className="font-bold">Hata:</span> {hata}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={projeOlustur}
              disabled={yukleniyor || !klasorYolu}
              className="group flex flex-col items-center justify-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-6 transition-all disabled:opacity-50 hover:border-green-500/50"
            >
              <FolderPlus size={28} className="text-green-400 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-sm">Yeni Proje Oluştur</span>
            </button>
            
            <button 
              onClick={projeAc}
              disabled={yukleniyor || !klasorYolu}
              className="group flex flex-col items-center justify-center gap-3 bg-blue-600/80 hover:bg-blue-500 border border-blue-400/50 rounded-xl py-6 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:shadow-[0_0_30px_rgba(59,130,246,0.6)]"
            >
              <FolderOpen size={28} className="group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-sm">Mevcut Projeyi Aç</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
