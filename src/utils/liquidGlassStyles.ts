let loadPromise: Promise<void> | null = null;

export function ensureLiquidGlassStyles(): Promise<void> {
  if (!loadPromise) {
    loadPromise = import('../styles/liquid-glass.css')
      .then(() => undefined)
      .catch((err) => {
        loadPromise = null;
        throw err;
      });
  }
  return loadPromise;
}
