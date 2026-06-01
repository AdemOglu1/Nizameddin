import * as React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { vscodeDark } from '@uiw/codemirror-theme-vscode';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { yCollab } from 'y-codemirror.next';

interface KodEditoruProps {
  kod: string;
  degisimde: (deger: string) => void;
  dosyaAdi: string;
  ortakCalismaAktif: boolean;
  wsUrl: string;
  odaIsmi: string;
}

const ureticiRastgeleRenk = () => {
  const renkler = ['#f56565', '#ed8936', '#ecc94b', '#48bb78', '#38b2ac', '#4299e1', '#667eea', '#9f7aea', '#ed64a6'];
  return renkler[Math.floor(Math.random() * renkler.length)];
};

export function KodEditoru({ kod, degisimde, dosyaAdi, ortakCalismaAktif, wsUrl, odaIsmi }: KodEditoruProps) {
  const [yjsEklentisi, setYjsEklentisi] = React.useState<any[]>([]);

  React.useEffect(() => {
    if (!ortakCalismaAktif) {
      setYjsEklentisi([]);
      return;
    }

    // Yjs Dökümanı Oluştur
    const ydoc = new Y.Doc();
    // Odada bu dosyaya özel bir metin yarat (örneğin: roomName + fileName)
    const bilesikOdaIsmi = `${odaIsmi}-${dosyaAdi}`;
    const ytext = ydoc.getText('codemirror');

    const saglayici = new WebsocketProvider(wsUrl, bilesikOdaIsmi, ydoc);

    // Kendi kullanıcımızın (imlecin) bilgilerini belirt
    saglayici.awareness.setLocalStateField('user', {
      name: 'Anonim ' + Math.floor(Math.random() * 100),
      color: ureticiRastgeleRenk(),
      colorLight: '#3c3c3c'
    });

    // Sunucudan gelen ilk içerikle senkronize olması için biraz bekle ama lokal kod boş değilse ve sunucu boşsa doldur
    // WebsocketProvider kendisi ytext'e eşitleyecektir. Ancak codemirror ilk değeri ytext'ten almalı.
    // Başlangıçta eğer ytext boşsa ve bizde "kod" varsa, onu senkronize etmek için:
    let ilkBaglanti = true;
    saglayici.on('sync', (isSynced: boolean) => {
      if (isSynced && ilkBaglanti) {
        ilkBaglanti = false;
        if (ytext.toString() === '') {
           ytext.insert(0, kod);
        }
      }
    });

    setYjsEklentisi([yCollab(ytext, saglayici.awareness)]);

    return () => {
      saglayici.disconnect();
      ydoc.destroy();
    };
  }, [ortakCalismaAktif, wsUrl, odaIsmi, dosyaAdi]);

  return (
    <div className="w-full h-full overflow-hidden bg-[#1e1e1e]">
      <CodeMirror
        value={ortakCalismaAktif ? undefined : kod}
        height="100%"
        extensions={[javascript({ jsx: true }), ...yjsEklentisi]}
        theme={vscodeDark}
        onChange={(deger) => degisimde(deger)}
        className="h-full text-sm font-mono"
        style={{ height: '100%' }}
      />
    </div>
  );
}
