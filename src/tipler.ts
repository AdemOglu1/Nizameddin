export interface SanalDosya {
  isim: string;
  icerik: string;
}

export interface SohbetMesaji {
  rol: 'kullanici' | 'asistan';
  icerik: string;
}

export interface UygulamaDurumu {
  dosyalar: SanalDosya[];
  aktifDosyaIndeksi: number;
  sohbetGecmisi: SohbetMesaji[];
}

export type YanMenuSekmesi = 'dosyalar' | 'varliklar' | 'arama' | 'git' | 'sohbet' | 'ayarlar';

export interface AyarlarDurumu {
  projeAdi: string;
  yedeklemePeriyodu: number; // dakika cinsinden
  sikistirmaAraci: 'zip' | '7z' | 'rar';
  yedeklemeAktif: boolean;
  yapayZekaSaglayici: 'gemini' | 'ozel';
  ozelLlmUrl: string;
  ozelLlmModel: string;
  ortakCalismaAktif: boolean;
  ortakCalismaOdaAramaUrl: string;
  ortakCalismaOdaIsmi: string;
}

