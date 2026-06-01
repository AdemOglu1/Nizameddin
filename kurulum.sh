#!/bin/bash

echo "============================================="
echo " Nizameddin Editörü - Linux Kurulum Scripti "
echo "============================================="

# Node.js kontrolü
if ! command -v node &> /dev/null
then
    echo "[HATA] Node.js bulunamadı! Lütfen önce Node.js (v18 veya üzeri) yükleyin."
    echo "Örnek (Ubuntu/Debian) Kurulum Komutu:"
    echo "curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -"
    echo "sudo apt-get install -y nodejs"
    exit 1
fi

echo "[BAŞARILI] Node.js sürümünüz: $(node -v)"

echo "1. Gerekli kütüphaneler indiriliyor (npm install)..."
npm install

echo "2. Proje üretim ortamı için derleniyor (npm run build)..."
npm run build

echo "============================================="
echo "Kurulum Tamamlandı!"
echo ""
echo "Seçenekler:"
echo "1. Web sunucusu olarak başlatmak için:"
echo "   npm run start"
echo "   (Uygulamaya tarayıcıdan http://localhost:3000 adresiyle erişebilirsiniz)"
echo ""
echo "2. Masaüstü uygulaması olarak (.AppImage) derlemek için:"
echo "   npm run linux-yap"
echo "============================================="
