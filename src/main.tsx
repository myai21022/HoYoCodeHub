import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import { ensureLocaleLoaded } from './data/i18n';
import { peekInitialLocale } from './hooks/usePreferences';
import { ensureLiquidGlassStyles } from './utils/liquidGlassStyles';
import App from './App.tsx';

function mount() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

const initialLocale = peekInitialLocale();
const needsGlass = document.documentElement.dataset.liquidGlass === 'on';

if (initialLocale === 'yue-HK' && !needsGlass) {
  mount();
} else {
  const tasks: Array<Promise<unknown>> = [];
  if (initialLocale !== 'yue-HK') {
    tasks.push(ensureLocaleLoaded(initialLocale));
  }
  if (needsGlass) {
    tasks.push(ensureLiquidGlassStyles());
  }
  void Promise.all(tasks)
    .catch(() => {})
    .finally(mount);
}
