(() => {
  'use strict';
  let installPrompt = null;
  const standalone = window.matchMedia('(display-mode: standalone)');
  const isInstalled = () => standalone.matches || navigator.standalone === true;
  const panel = document.getElementById('install-panel');
  const button = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  let installing = false;

  function updateVisibility() {
    if (isInstalled()) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateVisibility();
  });

  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    panel.hidden = true;
  });

  if (standalone.addEventListener) standalone.addEventListener('change', updateVisibility);
  else if (standalone.addListener) standalone.addListener(updateVisibility);

  button.addEventListener('click', async () => {
    if (installing || isInstalled()) return;
    if (installPrompt) {
      installing = true;
      button.disabled = true;
      const prompt = installPrompt;
      installPrompt = null;
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === 'accepted') panel.hidden = true;
      } catch (error) {
        showInstructions();
      } finally {
        installing = false;
        button.disabled = false;
      }
      return;
    }
    if (!help.hidden) help.hidden = true;
    else showInstructions();
  });

  function showInstructions() {
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(navigator.userAgent);
    if (ios) {
      help.textContent = 'En Safari, toca Compartir y luego «Agregar a inicio».';
    } else if (android) {
      help.textContent = 'Abre esta página en Chrome y toca ⋮ > «Instalar aplicación» o «Añadir a pantalla de inicio».';
    } else {
      help.textContent = 'Abre el menú de Chrome o Edge y busca «Instalar aplicación» o «Instalar esta página como aplicación».';
    }
    help.hidden = false;
  }

  updateVisibility();

  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        .catch(error => console.warn('No se pudo activar el acceso sin conexión:', error));
    });
  }
})();
