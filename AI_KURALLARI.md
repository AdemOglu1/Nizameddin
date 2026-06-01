# AI Geliştirme İlkeleri (AI Principles)

Bu dosya, bu projede çalışan tüm yapay zeka asistanları (AI ajanları) için **kesin ve değiştirilemez** kuralları içerir. Yeni bir geliştirme yaparken veya kod yazarken bu kurallara harfiyen uyulmalıdır.

## 1. Mevcut Yapıyı Bozmamak (En Önemli Kural)
- Yeni bir özellik eklerken veya mevcut bir kodu güncellerken, **çalışan eski yapıyı bozma ihtimali olan her türlü değişiklikten kaçınılmalıdır**.
- Eğer mevcut ve çalışan bir fonksiyona veya bileşene müdahale edilmesi gerekiyorsa, bu müdahalenin geriye dönük uyumluluğu (backward compatibility) koruduğundan %100 emin olunmalıdır.
- Şüphe duyulan durumlarda, kod doğrudan değiştirilmek yerine önce yeni bir dosya veya fonksiyon olarak kurgulanmalı, test edilmeli ve ancak onaylandıktan sonra entegre edilmelidir.

## 2. Geliştirme Süreci ve Adımları
- **Önce Analiz Et:** Kod yazmaya başlamadan önce, projenin mevcut yapısını, kullanılacak dosyaları ve bağımlılıkları araştır (Research).
- **Plan Yap:** Karmaşık değişiklikler için mutlaka bir plan (Implementation Plan) oluştur ve kullanıcıdan onay al.
- **Küçük ve Güvenli Adımlar:** Değişiklikleri devasa bloklar halinde yapmak yerine, küçük, test edilebilir ve izlenebilir adımlarla (task) gerçekleştir.

## 3. Kod Standartları ve Stil
- Projenin mevcut kodlama stiline, isimlendirme standartlarına ve mimarisine (örneğin Vite, TypeScript veya kullanılan framework kuralları) sadık kalınmalıdır.
- Gereksiz yere kütüphane veya paket eklenmemeli, projenin bağımlılıkları minimumda tutulmalıdır.

## 4. Test ve Doğrulama
- Yapılan herhangi bir değişikliğin, mevcut sistemi bozmadığını doğrulamak için (varsa) testler çalıştırılmalı veya uygulamanın ayağa kalktığı (build/dev) kontrol edilmelidir.

---
*Not: Bu dosyadaki kurallar proje ihtiyaçlarına göre kullanıcı (USER) tarafından her zaman güncellenebilir ve genişletilebilir. AI aracı işe başlamadan önce her zaman bu kuralları göz önünde bulundurmalıdır.*
