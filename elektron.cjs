const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let anaPencere;
let sunucuSureci;

function pencereOlustur() {
  anaPencere = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "Nizameddin Editör",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  // Backend'e bağlanılacak adresimiz:
  anaPencere.loadURL('http://localhost:3000');
  
  anaPencere.on('closed', () => {
    anaPencere = null;
  });
}

app.whenReady().then(() => {
  // Uygulama exe haline gelene kadar production modunda çalışacak
  // Sunucuyu fork / spawn yardımıyla başlatıyoruz
  const sunucuYolu = path.join(__dirname, 'dist', 'server.cjs');
  sunucuSureci = spawn('node', [sunucuYolu], {
    env: { ...process.env, NODE_ENV: 'production' }
  });

  sunucuSureci.stdout.on('data', (veri) => {
    console.log(`Sunucu: ${veri}`);
    // Sunucu başlatıldığında veya port üzerinden dinlediğinde webview sayfasına yönlendir.
    if (!anaPencere) {
      if (veri.toString().includes('3000') || veri.toString().toLowerCase().includes('running')) {
        pencereOlustur();
      }
    }
  });

  sunucuSureci.stderr.on('data', (veri) => {
    console.error(`Sunucu Hatası: ${veri}`);
  });

  // Eğer çok uzun süre stdout logu vermezse diye (Güvence):
  setTimeout(() => {
    if(!anaPencere) pencereOlustur();
  }, 2000);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
  if (sunucuSureci) {
    sunucuSureci.kill();
  }
});

app.on('quit', () => {
  if (sunucuSureci) {
    sunucuSureci.kill();
  }
});
