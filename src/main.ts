import './style.css';
import { initUI } from './ui';
import { processExistingAds } from './filter';
import { initBufferController } from './buffer';

/**
 * Bootstrap the Kleinanzeigen Plus UserScript
 */
function init(): void {
  console.log('[Kleinanzeigen Plus] Initializing client-side filter & infinite scroll engine...');
  
  // 1. Inject Control Panel UI
  initUI();
  
  // 2. Filter initially loaded ads
  processExistingAds();
  
  // 3. Setup infinite scroll buffer controller
  initBufferController();
}

// Ensure DOM is ready before initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
