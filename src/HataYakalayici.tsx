import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Copy, RefreshCw, Download } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  kodGonderilsinMi: boolean;
}

export class HataYakalayici extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    kodGonderilsinMi: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null, kodGonderilsinMi: false };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uygulama Çöktü:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private hataRaporuOlustur = () => {
    const { error, errorInfo, kodGonderilsinMi } = this.state;
    
    // Güvenli sistem bilgisi
    const sistemBilgisi = {
      zaman: new Date().toISOString(),
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      dil: navigator.language,
      url: window.location.href,
      hataMesaji: error?.message,
      hataYigini: error?.stack,
      bilesenYigini: errorInfo?.componentStack
    };

    let rapor = "=== NİZAMEDDİN HATA RAPORU ===\n";
    rapor += JSON.stringify(sistemBilgisi, null, 2);

    if (kodGonderilsinMi) {
      rapor += "\n\n=== EKLENEN KOD BAĞLAMI ===\n";
      rapor += "// (Kullanıcı kendi isteğiyle dahil etti)\n";
      try {
        const dosyalar = localStorage.getItem('nizameddin-dosyalar-yedek');
        const ayarlar = localStorage.getItem('nizameddin-ayarlar');
        rapor += "Local Storage Ayarlar Durumu: " + (ayarlar ? "Mevcut" : "Yok") + "\n\n";
        if (dosyalar) {
            rapor += "Dosyalar:\n" + dosyalar;
        } else {
            rapor += "Sistemde yerel bir yedek veya kod bağıntısı bulunamadı.";
        }
      } catch (e: any) {
        rapor += "Kod eklenirken hata alındı: " + e.message;
      }
    }

    return rapor;
  }

  private raporuKopyala = () => {
    const rapor = this.hataRaporuOlustur();
    navigator.clipboard.writeText(rapor).then(() => {
        alert("Hata raporu panoya kopyalandı.");
    }).catch(() => {
        alert("Kopyalama başarısız, lütfen manuel deneyin veya indirin.");
    });
  }
  
  private raporuIndir = () => {
    const rapor = this.hataRaporuOlustur();
    const blob = new Blob([rapor], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nizameddin-hata-${new Date().getTime()}.log`;
    a.click();
    URL.revokeObjectURL(url);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#1e1e1e] flex items-center justify-center p-4 font-sans text-neutral-300">
          <div className="bg-[#252526] border border-red-900/50 rounded-lg shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col">
            <div className="bg-red-900/20 px-6 py-4 border-b border-red-900/50 flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <h1 className="text-lg font-semibold text-red-400">Eyvah, Sistem Beklenmedik Bir Şekilde Çöktü</h1>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[80vh]">
              <p className="mb-4 text-sm text-neutral-400">
                Uygulama çalışırken kritik bir sorunla karşılaştı. Geliştiricilere sorunu çözmesi için yardımcı olmak isterseniz aşağıdaki anonim hata raporunu iletebilirsiniz. 
                <br/><strong className="text-white mt-1 block">Kişisel dosyalarınız ve yazdığınız kodlar siz onaylamadıkça ASLA bu rapora dahil edilmez.</strong>
              </p>

              <div className="bg-[#1e1e1e] border border-[#3c3c3c] rounded p-4 mb-4 text-xs font-mono text-red-300 overflow-x-auto">
                <div className="font-bold mb-2">{this.state.error?.toString()}</div>
              </div>

              <div className="flex items-center gap-2 mb-6 bg-[#1a1a1a] p-3 rounded border border-[#3c3c3c]">
                <input 
                  type="checkbox" 
                  id="kodGonderilsinMi"
                  checked={this.state.kodGonderilsinMi}
                  onChange={(e) => this.setState({ kodGonderilsinMi: e.target.checked })}
                  className="w-4 h-4 rounded border-neutral-600 bg-[#3c3c3c] accent-blue-500 cursor-pointer shrink-0"
                />
                <label htmlFor="kodGonderilsinMi" className="text-sm cursor-pointer text-neutral-300 hover:text-white transition-colors">
                   (İsteğe Bağlı) Hatayı üreten kodu da dahil et. Hatalı derlemelerde veya yapay zekanın neden olduğu çökmelerde sorunu çok daha hızlı çözmemizi sağlar.
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={this.raporuKopyala}
                  className="flex flex-1 items-center justify-center gap-2 bg-[#3c3c3c] hover:bg-[#4c4c4c] text-white px-4 py-2 rounded transition-colors text-sm font-medium"
                >
                  <Copy size={16} />
                  Raporu Kopyala
                </button>
                <button 
                  onClick={this.raporuIndir}
                  className="flex flex-1 items-center justify-center gap-2 bg-[#3c3c3c] hover:bg-[#4c4c4c] text-white px-4 py-2 rounded transition-colors text-sm font-medium"
                >
                  <Download size={16} />
                  Kaydet (.log)
                </button>
                <button 
                   onClick={() => window.location.reload()}
                   className="flex flex-1 items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded transition-colors shadow-lg shadow-blue-500/20 text-sm font-medium"
                >
                  <RefreshCw size={16} />
                  Yeniden Başlat
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
