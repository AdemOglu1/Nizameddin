@echo off
cd /d "%~dp0"
color 0B
echo =======================================================
echo          NIZAMEDDIN EDITOR - .EXE PAKETLEYICI
echo =======================================================
echo.
echo Bu islem, projeyi derleyip Windows icin cift tiklamalik
echo bagimsiz bir ".exe" (Kurulum) dosyasi olusturacaktir.
echo.
echo Lutfen islem bitene kadar bu pencereyi KAPATMAYIN...
echo (Bu islem bilgisayarinizin hizina gore 1-2 dakika surebilir)
echo.

call npm run exe-yap

echo.
echo =======================================================
echo ISLEM TAMAMLANDI!
echo Eger kirmizi renkli bir "Error" yazisi gormediyseniz,
echo su anda "masaustu-surum" klasoru icerisinde kurulum 
echo dosyaniz (.exe) hazir demektir.
echo.
echo Pencereyi kapatmak icin bir tusa basin...
echo =======================================================
pause > nul
