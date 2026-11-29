(function () {
  const $ = id => document.getElementById(id);
  async function api(fn, ...args) {
    const response = await fetch(window.SHOP_CONFIG.api, {method:'POST',credentials:'omit',cache:'no-store',
      headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn,args})});
    const data = await response.json();
    if (!data.ok) throw new Error(data.error || 'unavailable');
    return data.value;
  }
  function message(error) {
    return {alert_contact:'Enter a valid WhatsApp number and confirm that you want this alert.',
      alert_round:'The ordering round changed. Reopen this product to check availability.',alert_busy:'Too many tries. Please try again later.'}[error.message] ||
      'Could not save your request. Check your connection and try again.';
  }
  function attachAlert() {
    const dialog = $('dlg'), link = $('orderLink'), key = new URLSearchParams(location.search).get('item');
    if (!dialog || !link || !key || !/^Ask about (this|the next) round/i.test(link.textContent.trim()) || $('ah-round-toggle')) return;
    const trigger = document.createElement('button');
    trigger.type = 'button'; trigger.className = 'ah-buyer-secondary'; trigger.id = 'ah-round-toggle';
    trigger.setAttribute('aria-expanded','false'); trigger.textContent = 'Notify me about the next batch';
    const form = document.createElement('form');
    form.hidden = true;
    form.className = 'ah-buyer-form';
    form.innerHTML = `<label>WhatsApp number<input name="phone" autocomplete="tel" type="tel" required maxlength="24"></label>
      <label class="ah-buyer-check"><input name="consent" type="checkbox" required> Message me once when this option can be ordered.</label>
      <button class="ah-buyer-secondary" type="submit">Save alert</button><p role="status"></p>`;
    // Put the form in the scrollable detail area to leave space for the mobile keyboard.
    const content = dialog.querySelector('.dlg-body');
    if (!content) return;
    dialog.querySelector('.purchase')?.append(trigger);
    content.append(form);
    trigger.onclick = () => {
      form.hidden = !form.hidden; trigger.setAttribute('aria-expanded',String(!form.hidden));
      if (!form.hidden) { form.scrollIntoView({block:'nearest'}); form.elements.phone.focus({preventScroll:true}); }
    };
    form.onsubmit = async e => {
      e.preventDefault();
      const btn = form.querySelector('button'), status = form.querySelector('[role=status]');
      btn.disabled = true;
      try {
        const data = await api('joinRoundAlert',{itemId:key,phone:form.elements.phone.value,consent:form.elements.consent.checked});
        const result = document.createElement('p');
        result.setAttribute('role','status');
        result.textContent = 'Alert saved.';   // the same reply whether or not this number already had an alert
        if (data.key) {
          const stop = document.createElement('a');
          stop.href = 'request-status.html#alert=' + encodeURIComponent(data.key);
          stop.textContent = 'Cancel this alert';
          result.append(' ',stop);
        }
        form.replaceChildren(result);
      } catch (error) { status.textContent = message(error); btn.disabled = false; }
    };
  }
  if ($('dlg')) new MutationObserver(attachAlert).observe($('dlg'),{childList:true});
  attachAlert();
})();
