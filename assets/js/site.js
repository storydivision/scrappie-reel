(function () {
  // Hero video: some mobile browsers ignore the autoplay attribute until nudged.
  var v = document.querySelector('.hero-video');
  if (v) {
    v.muted = true;
    var kick = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    kick();
    v.addEventListener('loadedmetadata', kick);
    v.addEventListener('canplay', kick);
  }

  // Reassemble obfuscated email into a mailto link.
  document.querySelectorAll('.obf-email[data-u]').forEach(function (el) {
    var addr = el.getAttribute('data-u') + '@' + el.getAttribute('data-d');
    var a = document.createElement('a');
    a.href = 'mailto:' + addr;
    a.textContent = addr;
    el.replaceWith(a);
  });

  // Contact reveal: Turnstile check -> endpoint returns { email, phone }. Script loads only on click.
  var rv = document.querySelector('.contact-reveal');
  if (rv) rv.addEventListener('click', function () {
    if (rv.dataset.busy) return;
    rv.dataset.busy = '1';
    var box = document.getElementById('contact-details');
    var slot = box.querySelector('.contact-turnstile');
    var status = box.querySelector('.contact-status');
    var fail = function () { status.textContent = rv.dataset.failed; delete rv.dataset.busy; };
    box.hidden = false;
    rv.setAttribute('aria-expanded', 'true');
    status.textContent = rv.dataset.checking;
    var link = function (href, text) { var a = document.createElement('a'); a.href = href; a.textContent = text; var li = document.createElement('li'); li.appendChild(a); return li; };
    window.__scrappieTurnstile = function () {
      window.turnstile.render(slot, {
        sitekey: rv.dataset.sitekey,
        callback: function (token) {
          fetch(rv.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token }) })
            .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function (d) {
              var ul = document.createElement('ul');
              ul.className = 'contact-links';
              if (d.phone) ul.appendChild(link('tel:' + d.phone.replace(/[^\d+]/g, ''), d.phone));
              if (d.email) ul.appendChild(link('mailto:' + d.email, d.email));
              slot.remove();
              status.textContent = '';
              box.prepend(ul);
              ul.querySelector('a') && ul.querySelector('a').focus();
            })
            .catch(fail);
        },
        'error-callback': fail
      });
    };
    var sc = document.createElement('script');
    sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__scrappieTurnstile';
    sc.async = true;
    sc.onerror = fail;
    document.head.appendChild(sc);
  });

  // Mobile menu (native popover): close after picking a link.
  var menu = document.getElementById('menu');
  if (menu && menu.hidePopover) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.hidePopover(); });
  }
})();
