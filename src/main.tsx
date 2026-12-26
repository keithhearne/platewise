import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';

registerSW({ immediate: true });
// Ask the browser to keep this app's data (profile, meals, photos) instead of clearing it when space runs low.
navigator.storage?.persist?.().catch(() => {});
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
