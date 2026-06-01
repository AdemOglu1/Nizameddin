# Nizameddin Editörü
Bu proje tamamen Antigravity AI tarafından oluşturulmuştur.

Nizameddin, Three.js ve React tabanlı, yapay zeka (Gemini & Özel LLM) destekli, VS Code'a benzer arayüze sahip 3 boyutlu web tabanlı bir kod editörüdür. Hem internet bağlantısı ile Google Gemini kullanarak hem de tamamen internet bağlantısı olmadan çevrimdışı yerel ağınızda kurduğunuz özel LLM (örn. Ollama) modelleriyle çalışabilmektedir.

Ayrıca otomatik yedekleme, git benzeri kaynak kontrolü yeteneklerine sahiptir. Windows, Linux ve macOS işletim sistemlerinde NodeJS ortamında çalışacak şekilde tasarlanmıştır.

## Güvenlik ve Koruma (Sandbox)

Açık kaynak projelerde kodların başka kişiler tarafından çalıştırılabileceğini düşünerek, kötü niyetli yapay zeka çıktıları veya kullanıcıların bilgisayarlara zarar vermesini engellemek için güvenlik mekanizmaları bulunmaktadır:

- **Electron Açığı Koruması (NodeIntegration Kapalı):** Masaüstü varyasyonlarında "NodeIntegration" yapısı kapatılmış ve tam bağlam izolasyonu (ContextIsolation) sağlanarak tarayıcı penceresinin `fs`, `child_process` gibi tehlikeli sistem komutlarına ulaşması donanımsal mantıkla engellenmiştir.
- **Tehlikeli API Tespiti:** Ekrandaki 3B derleyici çalışırken kod içerisindeki veri stringleri kontrol edilir; araya sıkıştırılmış gizli format istekleri, disk işlemleri, process veya require( ) çağrıları tespit edildiğinde kod derlenmez ve sistem korumaya alınır.
- **Sonsuz Döngü Koruması:** Web arayüzünde kullanıcıların yazdığı kodlar Babel ile taranarak sonsuz döngülere (`while(true)`) karşı otomatik zaman aşımı engeli yerleştirilmiştir.
- **Path Traversal Engeli:** API uç noktalarında, klasör hiyerarşisinin dışına (`../../`) çıkılıp sistem dosyalarına ulaşılmasını engelleyen güvenlik filtreleri mevcuttur.

## Özellikler

- **Gerçek Zamanlı Ortak Çalışma (Multiplayer)**: Ayarlardan etkinleştirerek Google Docs gibi yüzlerce kişiyle eşzamanlı ve çakışmasız olarak aynı proje dosyasında kod yazın. (Yjs & WebSockets ile desteklenmektedir.)
- **Çökme ve Hata Takip Sistemi (Özel Güvenlikli)**: Beklenmedik hatalarda kişisel veya özel kodlarınızı dahil etmeden anonim hata ve çökme raporları toplayarak arayüzün beyaz ekranda kalmasını veya sonlanmasını önler.
- **Canlı 3B Önizleme ve Konsol**: Three.js entegrasyonu sayesinde kodunuzu yazarken sonucu anında sağ ekranda görün. Alt taraftaki entegre konsoldan log çıktılarınızı takip edin.
- **Varlık Yöneticisi (Asset Manager)**: Resim (.png, .jpg) ve 3B modellerinizi (.glb, .gltf) tek tıkla projenize yükleyip doğrudan kodunuza entegre edin.
- **Yapay Zeka Asistanı**: Sağdaki asistan paneli üzerinden Gemini veya kendi yerel LLM servisinizi (Ollama) kullanarak kod oluşturun, hata çözün.
- **Sanal Dosya Sistemi ve Sürüm Kontrolü**: Kodlarınızı ayrı dosyalarda tutun, "İşleme (Commit)" noktaları yaratarak geçmiş projelere kolayca dönün.
- **Oyun Dışa Aktarma (HTML Export)**: Yaptığınız projeyi internetten bağımsız, herkesin kendi telefon veya bilgisayar browserından açabileceği tek bir HTML dosyası olarak tek tıkla dışarı aktarın.
- **Otomatik Yedekleme Tutucu**: Kodlarınızın periyodik olarak arşivlenerek (`.zip`, `.7z`, `.rar` formatında) bilgisayarınıza yedeklenmesini sağlayın.
- **Kurulum İçermeyen LLM Serbestliği**: API limitlerine takılmadan Ollama kurarak llama3, mistral gibi yerel modelleri bağlayın.

---

## 🚀 Kurulum Adımları

Nizameddin editörünü kendi bilgisayarınızda (Windows, Linux veya macOS) ya da sunucularınızda (VPS) çalıştırmak oldukça kolaydır. 

### Ön Koşullar

Bilgisayarınızda veya sunucunuzda aşağıdaki araçların kurulu olması gerekmektedir:
1. **Node.js** (v18.0.0 veya üzeri)
   - İndirme Linki: [https://nodejs.org/](https://nodejs.org/)
2. **NPM** (Node.js ile birlikte gelir)
3. **(İsteğe Bağlı) Yerel Yapay Zeka için Ollama**: Eğer Google Gemini servisini kullanmak istemez ve tamamen internetsiz çalışmak isterseniz Ollama kurabilirsiniz. [https://ollama.com/](https://ollama.com/)

### 1- Bağımlılıkların Yüklenmesi

Projeyi bilgisayarınıza indirdikten (veya zip'ten çıkardıktan) sonra, terminalinizi veya komut satırını bu klasörün içinde açın ve şu komutu çalıştırın:

```bash
npm install
```
*Bu komut gerekli olan React, Three.js, Express, JSZip, Babel vb. gereksinimleri indirecektir.*

### 2- Ortam Değişkenlerinin (API Anahtarlarının) Ayarlanması

Proje ana dizininde bulunan `.env.example` dosyasının adını `.env` olarak değiştirin veya yeni bir `.env` dosyası oluşturun ve içerisine Google Gemini API kullanacaksanız asistan anahtarınızı ekleyin.

```env
# Google Gemini API kullanmak için (Ayarlardan Özel LLM seçerseniz zorunlu değildir)
GEMINI_API_KEY="BURAYA_API_ANAHTARINIZI_YAZIN"
```

*Yerel yapay zeka (örn. Ollama) kullanacaksanız arayüzdeki "Ayarlar" sekmesinden URL adresini vererek Gemini API anahtarını boş bırakabilirsiniz.*

### 3- Geliştirme (Development) Sunucusunun Başlatılması

Geliştirme modunda başlatıp kodların anında derlenmesi için aşağıdaki komutu kullanın:

```bash
npm run dev
```

Sunucu başlayacaktır. Tarayıcınızı açın ve adres çubuğuna şunu yazın:
[http://localhost:3000](http://localhost:3000)

---

## 🛠 Kullanım ve Ayarlar

Sisteme giriş yaptıktan sonra:

### Yapay Zeka Kullanımı
Arayüzde sağ menüden **Ayarlar (Çark)** ikonuna tıklayın:
- İnternet varken ve Gemini API'si varsa: **Google Gemini (Varsayılan)** olarak kalsın.
- İnternetsiz veya Kendi LLM'iniz ile: **Özel API** seçeneğini seçin. API URL adresini girin. Örneğin arka planda Ollama çalıştırıyorsanız:
  - Adres: `http://localhost:11434/v1/chat/completions`
  - Model Adı: Ollama'ya yüklediğiniz model adı (Örn: `llama3` veya `phi3`)

### Otomatik Yedekleme Kullanımı
Arayüzden **Ayarlar** panelindeki yedekleme kısmına gidin:
1. Yedekleme aralığınızı dakika cinsinden belirleyin (Örn: 5 dakika).
2. Format (zip) seçin.
3. Otomatik olarak indirilenler klasörüne gitmesini istemiyorsanız, yerel bilgisayarınızdan bir hedef arşiv klasörü gösterin.
4. "Otomatik Yedeklemeyi Başlat" kutusunu işaretleyin. Belirlenen sürede tüm kod dosyalarınız şifrelenip zip dosyasında arşivlenecektir.

---

## 📦 Uygulamayı Yayına Alma (Production Build)

Eğer bu aracı bir sunucuya (VPS) yükleyip internet üzerinden (veya şirket içi ağınızda) bir hizmet olarak sunmak istiyorsanız:

1. Önce projeyi derleyin (Build):
```bash
npm run build
```

2. Ardından sunucuyu üretim modunda başlatın:
```bash
npm run start
```

Uygulamanız kullanıma hazır olacak ve diğer bilgisayarlar `http://sunucu_ip_adresi:3000` üzerinden düzenleyiciye ulaşabilecektir.

---

## 🖥 Masaüstü Uygulaması (.exe, .AppImage, .dmg) Olarak Çalıştırmak

Kullanıcılarınızın tarayıcı veya node kullanmakla uğraşmadan direkt çift tıklayarak bir masaüstü uygulaması olarak açabilmesi için **Electron** entegrasyonu mevcuttur.

Masaüstü (GUI) olarak direkt açmak isterseniz:
```bash
npm run masaustu
```

**Kendi Bilgisayarınızda (Windows) `.exe` Üretmek:**
Eğer projenizi arkadaşlarınıza veya internetsiz başka bir bilgisayara gönderecekseniz, derlemek için:

```bash
npm run exe-yap
```
Bu komut, Windows uyumlu `.exe` kurulum veya portatif uygulamanızı derler ve `masaustu-surum` klasörünün içerisine kaydeder.

**⭐ Windows İçin Otomatik Paketleme (Kurulumu-Baslat.bat):**
Eğer komut satırı veya terminal ile uğraşmak istemiyorsanız, doğrudan proje klasöründeki **`Kurulumu-Baslat.bat`** dosyasına **sağ tıklayıp "Yönetici olarak çalıştır"** diyebilirsiniz. Bu otomatik araç, tüm paketi arkaplanda derleyip hazırlayacak ve sonucu doğrudan `masaustu-surum` klasörüne atacaktır.

**Linux İçin (.AppImage) Üretmek:**
Linux kullanıcıları için her dağıtımda çalışan bir AppImage derlemek isterseniz:
```bash
npm run linux-yap
```

**macOS İçin (.dmg) Üretmek:**
Uygulamayı Mac kullanıcıları için paketlemek isterseniz (bu işlemi bir macOS cihazda yapmanız önerilir):
```bash
npm run mac-yap
```

---

## 🐧 Linux İçin Otomatik Kurulum Scripti (kurulum.sh)
Terminal ile uğraşmayı kolaylaştırmak için proje dizinindeki `kurulum.sh` dosyasını kullanabilirsiniz. Özellikle Linux sunucu (VPS) üzerinde kuruyorsanız bu dosya size zaman kazandıracaktır.

Terminalde şu kodları çalıştırarak otomatik kurulumu yapabilirsiniz:
```bash
chmod +x kurulum.sh
./kurulum.sh
```
Script; Node.js'in kurulu olup olmadığını kontrol eder, bağımlılıkları yükler ve otomatik olarak son sürümü derleyip projeyi ayağa kaldırmaya hazır hale getirir.
