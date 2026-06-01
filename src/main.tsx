import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import Uygulama from './Uygulama.tsx';
import { HataYakalayici } from './HataYakalayici.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HataYakalayici>
      <Uygulama />
    </HataYakalayici>
  </StrictMode>,
);
