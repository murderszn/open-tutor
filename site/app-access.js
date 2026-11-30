(function () {
  'use strict';

  var dialog = document.getElementById('app-access');
  var form = document.getElementById('app-access-form');
  var email = document.getElementById('app-access-email');
  var status = document.getElementById('app-access-status');
  var submit = form.querySelector('[type="submit"]');
  var requestController = null;

  function resetPending() {
    form.removeAttribute('aria-busy');
    submit.disabled = false;
    email.disabled = false;
  }

  document.querySelectorAll('[data-open-primer-demo]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        event.preventDefault();
        window.location.assign(window.location.origin + '/app/#/primer?demo=1');
      }
    });
  });

  document.querySelectorAll('[data-open-app]').forEach(function (button) {
    button.addEventListener('click', function () {
      status.textContent = '';
      dialog.showModal();
      email.focus();
    });
  });
  dialog.querySelector('[data-close-app-access]').addEventListener('click', function () {
    dialog.close();
  });
  dialog.addEventListener('click', function (event) {
    var bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', function () {
    if (requestController) requestController.abort();
    requestController = null;
    resetPending();
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (requestController || !form.reportValidity()) return;

    var config = window.OpenTutorAccess || {};
    var destination;
    try {
      if (!config.accessKey || !config.appUrl) throw new Error('Not configured');
      destination = new URL(config.appUrl, window.location.href);
      if (!['https:', 'http:'].includes(destination.protocol)) throw new Error('Invalid destination');
    } catch (error) {
      status.textContent = 'App access is coming soon. Please check back.';
      return;
    }
    if (form.elements.botcheck.checked) return;

    var controller = new AbortController();
    requestController = controller;
    var timeout = setTimeout(function () { controller.abort(); }, 15000);
    var address = email.value.trim();
    submit.disabled = true;
    email.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your email…';

    try {
      var response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: config.accessKey,
          email: address,
          subject: 'OpenTutor app access',
          from_name: 'OpenTutor',
          message: 'A parent or educator submitted their email to open the OpenTutor app.',
          botcheck: false,
        }),
      });
      var result = await response.json();
      if (controller.signal.aborted || requestController !== controller || !dialog.open) return;
      if (!response.ok || result.success !== true) {
        status.textContent = 'We couldn’t send your email. Please try again.';
        return;
      }
      status.textContent = 'Email received. Opening the app…';
      window.location.assign(destination.href);
    } catch (error) {
      if (requestController === controller && dialog.open) {
        status.textContent = error.name === 'AbortError'
          ? 'That took too long. Please try again.'
          : 'We couldn’t send your email. Check your connection and try again.';
      }
    } finally {
      clearTimeout(timeout);
      if (requestController === controller) {
        requestController = null;
        resetPending();
      }
    }
  });
})();
