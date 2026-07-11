// Banco de dados IndexedDB para Offline First (PRD-3)
const DB_NAME = 'FilaPompeiaDB';
const STORE_NAME = 'sync_outbox';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveToOutbox(requestConfig) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const data = {
      ...requestConfig,
      timestamp: Date.now()
    };
    const req = store.add(data);
    req.onsuccess = () => {
      showOfflineActionFeedback();
      resolve();
    };
    req.onerror = () => reject(req.error);
  });
}

async function syncOfflineData() {
  const db = await openDB();
  const transaction = db.transaction(STORE_NAME, 'readonly');
  const store = transaction.objectStore(STORE_NAME);
  const request = store.getAll();

  request.onsuccess = async () => {
    const items = request.result || [];
    if (items.length === 0) return;
    
    // Garantir ordem cronológica
    items.sort((a, b) => a.timestamp - b.timestamp);

    for (const item of items) {
      try {
        const response = await fetch(item.path, {
          method: item.options.method,
          headers: item.options.headers,
          body: item.options.body
        });
        
        if (response.ok || response.status >= 400) {
          // Deleta do outbox se deu sucesso ou erro permanente de negócio (ex: 400, 404, etc)
          // Mas se falhar a conexão, o catch segura a requisição no IndexedDB
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(item.id);
          console.log(`[Offline Sync] Sincronizado com sucesso: ${item.path}`);
        }
      } catch (e) {
        console.error('[Offline Sync] Falha ao sincronizar requisição. Rede ainda indisponível.', e);
        return; // Interrompe para manter a ordem e não tentar as próximas
      }
    }
    
    // Feedback visual
    let banner = document.getElementById('offline-action-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'offline-action-banner';
      banner.style.cssText = 'background: #16a34a; color: white; text-align: center; padding: 4px; font-size: 12px; font-weight: bold; position: fixed; bottom: 0; width: 100%; z-index: 9999;';
      document.body.appendChild(banner);
    } else {
      banner.style.background = '#16a34a';
    }
    banner.textContent = '✅ Sincronização concluída com sucesso!';
    setTimeout(() => banner.remove(), 4000);
  };
}

function showOfflineActionFeedback() {
  let banner = document.getElementById('offline-action-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'offline-action-banner';
    banner.style.cssText = 'background: #ea580c; color: white; text-align: center; padding: 4px; font-size: 12px; font-weight: bold; position: fixed; bottom: 0; width: 100%; z-index: 9999;';
    document.body.appendChild(banner);
  }
  banner.textContent = '⚠️ Comando salvo localmente. Aguardando rede para sincronizar.';
}

window.addEventListener('online', syncOfflineData);
// Tenta sincronizar sempre que o script carregar (caso tenha fechado a página com pendências)
syncOfflineData();

window.offlineSync = { saveToOutbox, syncOfflineData };
