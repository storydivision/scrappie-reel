(function () {
  var current = null;

  // Video.js loads once, on demand (cached on window.__vjsLoadPromise).
  function ensureVjsLoaded() {
    if (window.videojs) return Promise.resolve();
    if (window.__vjsLoadPromise) return window.__vjsLoadPromise;
    window.__vjsLoadPromise = new Promise(function (resolve, reject) {
      var a = window.__vjsAssets;
      if (!a) { reject(new Error('vjs assets missing')); return; }
      var pending = 2, settled = false;
      function done() { if (!settled && --pending === 0) { settled = true; resolve(); } }
      function fail(e) { if (!settled) { settled = true; reject(e); } }
      var link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = a.css; link.onload = done; link.onerror = fail;
      document.head.appendChild(link);
      var s = document.createElement('script');
      s.src = a.js; s.onload = done; s.onerror = fail;
      document.head.appendChild(s);
    });
    return window.__vjsLoadPromise;
  }

  function initVjsPlayer(el) {
    if (el.__vjsPlayer) return el.__vjsPlayer;
    // Poster rides in data-poster so 20+ closed players don't each fetch one on page load.
    if (el.dataset.poster) el.setAttribute('poster', el.dataset.poster);
    var player = videojs(el, {
      playsinline: true,
      // 'none': warmed players hold a source but fetch no playlists/segments until play().
      // ('metadata' made VHS buffer ~30s of every warmed film: 35MB in 8s idle.)
      preload: 'none',
      playbackRates: [0.5, 1, 1.25, 1.5, 2],
      html5: { vhs: { overrideNative: false, enableLowInitialPlaylist: true } }
    });
    player.addClass('vjs-reel');
    // The native <video poster> would show from tap until frame 1 (still, then a cut to frame 1).
    // Video.js's own poster layer covers the not-yet-started state and hides on play, so drop the
    // native one: after a tap the frame stays black (spinner) until the video's first frame.
    player.ready(function () { player.tech(true).el().removeAttribute('poster'); });
    el.__vjsPlayer = player;
    return player;
  }

  function setVjsSources(player, el) {
    var hls = el.getAttribute('data-hls');
    var mp4 = el.getAttribute('data-mp4');
    var sources = [];
    if (hls) sources.push({ src: hls, type: 'application/vnd.apple.mpegurl' });
    if (mp4) sources.push({ src: mp4, type: 'video/mp4' });
    player.src(sources);
    if (hls && mp4 && !player.__vjsFallbackWired) {
      player.__vjsFallbackWired = true;
      var tried = false;
      player.on('error', function () {
        if (tried || !player.error()) return;
        tried = true;
        player.reset();
        player.src({ src: mp4, type: 'video/mp4' });
      });
    }
  }

  // Warm path: init + buffer before the tap so play() can run inside the click gesture.
  function setupVjs(el) {
    if (el.__vjsSetupStarted) return;
    el.__vjsSetupStarted = true;
    ensureVjsLoaded().then(function () {
      if (!window.videojs) return;
      setVjsSources(initVjsPlayer(el), el);
    }).catch(function (e) { console.error('vjs load failed', e); });
  }

  function stop(dialog) {
    var iframe = dialog.querySelector('iframe[data-src]');
    if (iframe) iframe.removeAttribute('src');
    var el = dialog.querySelector('video[data-vjs]');
    var p = el && el.__vjsPlayer;
    if (!p) return;
    p.pause();
    // Re-setting the source drops VHS's loader, so a closed film stops buffering (preload none
    // keeps it idle) while the player stays warm for iOS. Reopening starts from the top.
    if (p.hasStarted()) setVjsSources(p, el);
  }

  function open(id) {
    var dialog = document.getElementById(id);
    if (!dialog || !dialog.showModal) return false;
    // Prev/next swaps dialogs: skip the fade-in or the page flashes through the backdrop.
    dialog.classList.toggle('is-swap', !!current && current !== dialog);
    if (current && current !== dialog) closeDialog(current);
    if (!dialog.open) dialog.showModal();
    // Warm prev/next players so the swap lands on the warm path (no Video.js re-skin, iOS play() works).
    dialog.querySelectorAll('.player-nav [data-film]').forEach(warm);
    current = dialog;

    var iframe = dialog.querySelector('iframe[data-src]');
    if (iframe) iframe.src = iframe.getAttribute('data-src') + '&autoplay=1';

    var el = dialog.querySelector('video[data-vjs]');
    if (el) {
      if (el.__vjsPlayer) {
        // MUST stay a direct synchronous call in the click handler: iOS rejects unmuted
        // play() not traceable to a user gesture. No .then/await/event wrapping.
        el.__vjsPlayer.play().catch(function () {});
      } else {
        // Cold path: tapped before pre-init finished; may need a second tap on iOS.
        ensureVjsLoaded().then(function () {
          if (current !== dialog) return;
          var p = initVjsPlayer(el);
          setVjsSources(p, el);
          el.__vjsSetupStarted = true;
          p.play().catch(function () {});
        }).catch(function (e) { console.error('vjs load failed', e); });
      }
    }
    return true;
  }

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-film]');
    if (trigger) {
      if (open(trigger.getAttribute('data-film'))) e.preventDefault();
      return;
    }
    var closer = e.target.closest('[data-close]');
    if (closer) { closeDialog(closer.closest('dialog')); return; }
    // Click on the dialog's own backdrop area (outside .player-inner) closes it.
    if (e.target.matches && e.target.matches('dialog.player')) closeDialog(e.target);
  });

  // Stop playback synchronously: the async 'close' event can be deferred (e.g. background tabs).
  function closeDialog(d) {
    stop(d);
    if (current === d) current = null;
    d.close();
  }

  // Explicit Escape: native close requests can be throttled/ignored without fresh user activation.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && current) { e.preventDefault(); closeDialog(current); }
  });

  document.querySelectorAll('dialog.player').forEach(function (d) {
    d.addEventListener('cancel', function () { stop(d); if (current === d) current = null; }); // Escape
    d.addEventListener('close', function () { if (!d.open) stop(d); if (current === d && !d.open) current = null; });
  });

  var tiles = document.querySelectorAll('.tile[data-film]');

  // Hover trailers (pointer devices only).
  if (window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    tiles.forEach(function (tile) {
      var v = tile.querySelector('video[data-trailer]');
      if (!v) return;
      v.addEventListener('playing', function () { tile.classList.add('is-playing'); });
      tile.addEventListener('mouseenter', function () { v.play().catch(function () {}); });
      tile.addEventListener('mouseleave', function () { tile.classList.remove('is-playing'); v.pause(); });
    });
  }

  // Pre-init players for tiles near the viewport.
  function warm(tile) {
    var d = document.getElementById(tile.getAttribute('data-film'));
    var el = d && d.querySelector('video[data-vjs]');
    if (el) setupVjs(el);
  }
  // Warm-up (loads Video.js, ~200KB) waits for the first sign of a person: pointer, touch,
  // scroll or key. Keeps it off the critical path (LCP/TBT, Lighthouse "unused JS").
  // A tap that is the very first interaction takes the cold path.
  function startWarm() {
    warmEvents.forEach(function (t) { removeEventListener(t, startWarm, true); });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          warm(entry.target);
          io.unobserve(entry.target);
        });
      }, { rootMargin: '300px 0px' });
      tiles.forEach(function (t) { io.observe(t); });
    } else {
      tiles.forEach(warm);
    }
    // Hero reel button points at a film too.
    document.querySelectorAll('.reel-btn[data-film]').forEach(warm);
  }
  var warmEvents = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'];
  warmEvents.forEach(function (t) { addEventListener(t, startWarm, { capture: true, passive: true, once: true }); });

  // Deep link: /#film-<slug> opens that film (no autoplay: no gesture).
  if (location.hash.indexOf('#film-') === 0) open(location.hash.slice(1));
})();
