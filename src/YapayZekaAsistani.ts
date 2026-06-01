// src/YapayZekaAsistani.ts
/**
 * Nizameddin projesi için güvenli AI asistanı.
 * her kod değişikliği öncesi IlkeDosyasi.md dosyasındaki yasaklı kalıplara
 * bakar ve ihlal edilirse işlemi iptal eder.
 */
import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const PROJE_DIZINI = path.resolve(__dirname, '..');
const ILKE_DOSYASI = path.join(PROJE_DIZINI, 'IlkeDosyasi.md');

// Ilke dosyasını parse edip yasaklı yol kalıplarını döndürür
function parseIlkeDosyasi(): string[] {
  // Zorunlu ilke dosyası
  const zorunlu = fs.readFileSync(ILKE_DOSYASI, 'utf-8');
  const yasaklar: string[] = [];
  let scanning = false;
  for (const satir of zorunlu.split(/\r?\n/)) {
    if (/^## Yasaklı İşlemler/.test(satir)) { scanning = true; continue; }
    if (scanning && satir.startsWith('##')) break; // sonraki başlık
    if (scanning) {
      const match = satir.match(/^\d+\.\s+`([^`]+)`/);
      if (match) yasaklar.push(match[1]);
    }
  }

  // Opsiyonel kullanıcı ilke dosyası (varsa)
  const kullaniciIlkesiPath = path.join(PROJE_DIZINI, 'KullaniciIlkeleri.md');
  if (fs.existsSync(kullaniciIlkesiPath)) {
    const kullanici = fs.readFileSync(kullaniciIlkesiPath, 'utf-8');
    let scanningEk = false;
    for (const satir of kullanici.split(/\r?\n/)) {
      if (/^## İzin Verilen Ek İşlemler/.test(satir)) { scanningEk = true; continue; }
      if (scanningEk && satir.startsWith('##')) break;
      if (scanningEk) {
        const match = satir.match(/^\-\s+`([^`]+)`/);
        if (match) yasaklar.push(match[1]); // izin verilen yollar da yasak listesine eklenmez, sadece kontrol amaçlı birleştiriyoruz
      }
    }
  }
  return yasaklar;
}

/** Dosyanın yasaklı kalıplar içinde olup olmadığını kontrol eder */
function isYasakliDosya(dosyaYolu: string, yasakliKaliplar: string[]): boolean {
  const rel = path.relative(PROJE_DIZINI, dosyaYolu).replace(/\\/g, '/');
  return yasakliKaliplar.some(kalip => {
    if (kalip.endsWith('/*')) {
      const base = kalip.slice(0, -2);
      return rel.startsWith(base);
    }
    return rel === kalip;
  });
}

/** İhlal yoksa komutu çalıştır, yoksa iptal et. */
export function kontrolVeCalistir(aciklama: string, komut: () => void, degistirilecekDosyalar: string[]): void {
  const yasakli = parseIlkeDosyasi();
  for (const dosya of degistirilecekDosyalar) {
    if (isYasakliDosya(dosya, yasakli)) {
      console.warn(`[AI KORUMA] ${dosya} ilke tarafından korundu – işlem iptal edildi.`);
      return;
    }
  }
  try {
    komut();
    console.log(`✅ ${aciklama} başarıyla tamamlandı.`);
  } catch (e) {
    console.error(`❌ ${aciklama} sırasında hata:`, e);
  }
}

// Örnek kullanım: README çevirme
export function guncelleReadme(): void {
  const readme = path.join(PROJE_DIZINI, 'README.md');
  const icerik = fs.readFileSync(readme, 'utf-8');
  const yeni = icerik.replace(/This project/g, 'Bu proje');
  kontrolVeCalistir('README çevirisi', () => {
    fs.writeFileSync(readme, yeni, 'utf-8');
    execSync('git add README.md', { stdio: 'ignore' });
    execSync('git commit -m "README Türkçeleştirildi"', { stdio: 'ignore' });
  }, [readme]);
}
