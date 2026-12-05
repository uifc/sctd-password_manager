(() => {
  const services = [
    { id: 'website', url: '/aplikacja/', timeId: 'websiteTime' },
    { id: 'shop', construction: true, timeId: 'shopTime' }
  ];

  const $ = (id) => document.getElementById(id);
  const stamp = () => new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  function setPill(id, state, label) {
    const pill = $(id);
    pill.className = 'status-pill ' + state;
    pill.querySelector('.status-label').textContent = label;
  }

  async function request(url, method) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      return await fetch(url + '?_status=' + Date.now(), {
        method,
        cache: 'no-store',
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  async function checkService(service) {
    const pillId = service.id + 'Status';
    if (service.construction) {
      setPill(pillId, 'is-construction', 'W BUDOWIE');
      $(service.timeId).textContent = stamp();
      return;
    }
    setPill(pillId, 'is-checking', 'SPRAWDZANIE');
    try {
      let response = await request(service.url, 'HEAD');
      if (!response.ok) response = await request(service.url, 'GET');
      if (!response.ok) throw new Error('HTTP ' + response.status);
      setPill(pillId, 'is-online', 'AKTYWNE');
    } catch (error) {
      setPill(pillId, 'is-offline', 'NIEAKTYWNE');
    }
    $(service.timeId).textContent = stamp();
  }

  async function refreshAll() {
    const button = $('refreshStatus');
    button.disabled = true;
    button.classList.add('is-loading');
    $('summaryDot').className = 'status-dot is-checking';
    $('summaryTitle').textContent = 'Trwa sprawdzanie usług SCYTHED';
    $('summaryDescription').textContent = 'Sprawdzamy dostępność aplikacji SCYTHED.';
    $('connectionTime').textContent = stamp();
    setPill('connectionStatus', navigator.onLine ? 'is-online' : 'is-offline', navigator.onLine ? 'AKTYWNE' : 'NIEAKTYWNE');

    const secure = window.isSecureContext;
    setPill('securityStatus', secure ? 'is-online' : 'is-offline', secure ? 'HTTPS / ZABEZPIECZONE' : 'BRAK HTTPS');
    $('securityTime').textContent = stamp();

    await Promise.all(services.map(checkService));

    const checked = services.filter((s) => !s.construction);
    const offline = checked.filter((s) => !$(s.id + 'Status').classList.contains('is-online'));
    const underConstruction = services.some((s) => s.construction);
    const note = underConstruction ? ' Sklep jest w budowie.' : '';

    if (offline.length === 0) {
      $('summaryDot').className = 'status-dot is-online';
      $('summaryTitle').textContent = 'Aplikacja SCYTHED działa';
      $('summaryDescription').textContent = 'Aplikacja jest dostępna.' + note;
    } else {
      $('summaryDot').className = 'status-dot is-offline';
      $('summaryTitle').textContent = 'Aplikacja SCYTHED jest niedostępna';
      $('summaryDescription').textContent = 'Nie można połączyć się z aplikacją.' + note;
    }

    $('lastCheck').textContent = 'Ostatnie sprawdzenie: ' + stamp();
    button.disabled = false;
    button.classList.remove('is-loading');
  }

  $('refreshStatus').addEventListener('click', refreshAll);
  window.addEventListener('online', () => setPill('connectionStatus', 'is-online', 'AKTYWNE'));
  window.addEventListener('offline', () => setPill('connectionStatus', 'is-offline', 'NIEAKTYWNE'));
  refreshAll();
})();
