import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { WebSocketServer } from "ws";
// @ts-ignore
import { setupWSConnection } from "y-websocket/bin/utils";
import fs from "fs/promises";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function sunucuyuBaslat() {
  const uygulama = express();
  const PORT = 3000;

  uygulama.use(express.json({ limit: '50mb' }));
  uygulama.use(express.urlencoded({ limit: '50mb', extended: true }));

  uygulama.post("/api/proje-olustur", async (istek, cevap) => {
    try {
      const { hedefKlasor } = istek.body;
      await fs.mkdir(hedefKlasor, { recursive: true });
      
      const varsayilanKod = `// Nizameddin Sistemine Hoş Geldiniz\n// 'sahne' (scene) ve 'THREE' objeleri burada genel(global) olarak kullanılabilir durumdadır.\n\nconst geometri = new THREE.TorusKnotGeometry(1, 0.3, 100, 16);\nconst materyal = new THREE.MeshNormalMaterial();\nconst dugum = new THREE.Mesh(geometri, materyal);\nsahne.add(dugum);\n\nreturn (zaman) => {\n  dugum.rotation.x = zaman * 0.001;\n  dugum.rotation.y = zaman * 0.002;\n};\n`;
      const varsayilanKurallar = `# Nizameddin Yapay Zeka Kuralları\n\nBu dizin sizin projede asistan için belirlediğiniz kuralları içermektedir.\n`;
      const varsayilanLog = `[Nizameddin Kayıt Defteri] Uygulama Başlatıldı.\n=======================================================\n`;

      await fs.writeFile(path.join(hedefKlasor, 'ana.js'), varsayilanKod, 'utf-8');
      await fs.writeFile(path.join(hedefKlasor, 'kurallar.md'), varsayilanKurallar, 'utf-8');
      await fs.writeFile(path.join(hedefKlasor, 'degisiklik_gunlugu.log'), varsayilanLog, 'utf-8');

      cevap.json({ basari: true, mesaj: "Proje oluşturuldu" });
    } catch (hata: any) {
      console.error("Proje oluşturma hatası:", hata);
      cevap.status(500).json({ hata: hata.message });
    }
  });

  uygulama.post("/api/proje-ac", async (istek, cevap) => {
    try {
      const { hedefKlasor } = istek.body;
      const dosyalar = await fs.readdir(hedefKlasor);
      
      const okunanDosyalar = [];
      for (const dosyaAdi of dosyalar) {
        const tamYol = path.join(hedefKlasor, dosyaAdi);
        const stat = await fs.stat(tamYol);
        if (stat.isFile()) {
          const icerik = await fs.readFile(tamYol, 'utf-8');
          okunanDosyalar.push({ isim: dosyaAdi, icerik: icerik });
        }
      }
      
      cevap.json({ basari: true, dosyalar: okunanDosyalar });
    } catch (hata: any) {
      console.error("Proje açma hatası:", hata);
      cevap.status(500).json({ hata: hata.message });
    }
  });

  uygulama.post("/api/dosya-kaydet", async (istek, cevap) => {
    try {
      const { hedefKlasor, dosyaAdi, icerik } = istek.body;
      
      const gercekHedef = path.resolve(hedefKlasor);
      const tamYol = path.resolve(hedefKlasor, dosyaAdi);
      
      if (!tamYol.startsWith(gercekHedef)) {
        return cevap.status(403).json({ hata: "Güvenlik İhlali: Klasör dışına çıkılamaz!" });
      }

      await fs.writeFile(tamYol, icerik, 'utf-8');
      cevap.json({ basari: true });
    } catch (hata: any) {
      console.error("Dosya kaydetme hatası:", hata);
      cevap.status(500).json({ hata: hata.message });
    }
  });

  uygulama.post("/api/varlik-yukle", async (istek, cevap) => {
    try {
      const { hedefKlasor, dosyaAdi, base64Veri } = istek.body;
      
      const gercekHedef = path.resolve(hedefKlasor);
      const assetsKlasoru = path.resolve(hedefKlasor, 'assets');
      const tamYol = path.resolve(assetsKlasoru, dosyaAdi);

      if (!tamYol.startsWith(assetsKlasoru)) {
        return cevap.status(403).json({ hata: "Güvenlik İhlali: Varlık klasörü dışına çıkılamaz!" });
      }

      await fs.mkdir(assetsKlasoru, { recursive: true });

      const base64VeriTemiz = base64Veri.replace(/^data:(.*?);base64,/, "");
      await fs.writeFile(tamYol, Buffer.from(base64VeriTemiz, 'base64'));

      cevap.json({ basari: true, url: './assets/' + dosyaAdi });
    } catch (hata: any) {
      console.error("Varlık yükleme hatası:", hata);
      cevap.status(500).json({ hata: hata.message });
    }
  });

  uygulama.post("/api/sohbet", async (istek, cevap) => {
    try {
      const { istek: kullaniciIstegi, kodBaglami, ayarlar, gecmis } = istek.body;
      
      const sistemTalimati = `Sen Nizameddin adında, VS Code benzeri bir kodlama ortamına entegre edilmiş 
      uzman bir Three.js ve JavaScript oyun geliştiricisisin. 
      Kullanıcı dinamik olarak değerlendirilen bir JavaScript betiği(script) yazıyor. 
      Sistem, 'sahne' (THREE.Scene) ve 'THREE' objelerine küresel(global) erişim sağlıyor.
      Cevabını Markdown olarak döndür ve kodlar için \`\`\`javascript kullan.
      Kullanıcının Türkçe olarak istediği değişiklikleri sağlayacak tam ve eksiksiz kod blokları gönder.
      Örnek geçerli bir blok:
      \`\`\`javascript
      const geometri = new THREE.BoxGeometry();
      const materyal = new THREE.MeshNormalMaterial();
      const kup = new THREE.Mesh(geometri, materyal);
      sahne.add(kup);

      return (zaman) => {
        kup.rotation.x = zaman * 0.001;
      };
      \`\`\`
      `;

      const yapayZekaSaglayici = ayarlar?.yapayZekaSaglayici || 'gemini';

      if (yapayZekaSaglayici === 'ozel') {
        const ozelLlmUrl = ayarlar.ozelLlmUrl || "http://localhost:11434/v1/chat/completions";
        const ozelLlmModel = ayarlar.ozelLlmModel || "llama3";
        
        const mesajlar = [
          { role: 'system', content: sistemTalimati },
        ];
        
        if (Array.isArray(gecmis)) {
          gecmis.forEach((m: any) => {
            mesajlar.push({
              role: m.rol === 'kullanici' ? 'user' : 'assistant',
              content: m.icerik
            });
          });
        }
        
        mesajlar.push({
          role: 'user',
          content: "İşte kullanıcının mevcut kodu:\n```javascript\n" + kodBaglami + "\n```\n\nKullanıcı İsteği: " + kullaniciIstegi
        });

        const llmYanit = await fetch(ozelLlmUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: ozelLlmModel,
            messages: mesajlar,
            temperature: 0.7
          })
        });

        if (!llmYanit.ok) {
           throw new Error("Özel LLM API Hatası: " + llmYanit.statusText);
        }

        const llmVeri = await llmYanit.json();
        const metin = llmVeri.choices?.[0]?.message?.content || "Yanıt alınamadı.";
        
        return cevap.json({ metin: metin });
      }

      const yapayZekaIstegi = `İşte kullanıcının mevcut kodu:
\`\`\`javascript
${kodBaglami}
\`\`\`

Kullanıcı İsteği: ${kullaniciIstegi}`;

      const yanit = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: yapayZekaIstegi,
        config: { systemInstruction: sistemTalimati }
      });

      cevap.json({ metin: yanit.text });
    } catch (hata: any) {
      console.error(hata);
      cevap.status(500).json({ hata: hata.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    uygulama.use(vite.middlewares);
  } else {
    const distYolu = path.join(process.cwd(), 'dist');
    uygulama.use(express.static(distYolu));
    uygulama.get('*', (istek, cevap) => {
      cevap.sendFile(path.join(distYolu, 'index.html'));
    });
  }

  const sunucu = uygulama.listen(PORT, "0.0.0.0", () => {
    console.log("Sunucu çalışıyor: http://localhost:" + PORT);
  });

  const wss = new WebSocketServer({ server: sunucu });

  wss.on('connection', (ws, req) => {
    // URL üzerinden odaya katılma mantığı y-websocket utility tarafından yönetilir
    setupWSConnection(ws, req);
  });
}

sunucuyuBaslat();
