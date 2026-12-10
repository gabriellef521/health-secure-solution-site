// Health Secure Solution — site scripts
document.addEventListener('DOMContentLoaded', function () {

  /* Open enrollment countdown banner. Counts down to Dec 15, then to Jan 15,
     then goes away on its own after Jan 15, 2027. */
  (function () {
    var topbar = document.querySelector('.topbar');
    if (!topbar || document.querySelector('.deadline-banner')) return;
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var dec15 = new Date(2026, 11, 15);
    var jan15 = new Date(2027, 0, 15);
    var DAY = 86400000;
    function daysTo(d) { return Math.round((d - today) / DAY); }
    function countdown(n, startText) {
      var lead;
      if (n <= 0) { lead = '<span class="deadline-banner__count">LAST DAY</span>'; }
      else if (n === 1) { lead = '<span class="deadline-banner__count">1 DAY LEFT</span>'; }
      else { lead = '<span class="deadline-banner__count">' + n + ' DAYS LEFT</span>'; }
      return lead + ' to enroll for coverage starting <strong>' + startText + '</strong>. ';
    }
    var msg;
    if (today <= dec15) {
      msg = countdown(daysTo(dec15), 'January 1');
    } else if (today <= jan15) {
      msg = countdown(daysTo(jan15), 'February 1');
    } else {
      return;
    }
    var banner = document.createElement('div');
    banner.className = 'deadline-banner';
    banner.innerHTML = msg + '<a href="tel:6032335480">Call</a> or <a href="sms:+16032335480">text me</a>, I\'m happy to help.';
    topbar.parentNode.insertBefore(banner, topbar);
  })();

  /* Sticky call / text bar for phones (hidden on desktop by CSS) */
  if (!document.querySelector('.mobile-cta') && document.getElementById('quote-modal')) {
    var bar = document.createElement('div');
    bar.className = 'mobile-cta';
    bar.setAttribute('aria-label', 'Contact Gaby');
    bar.innerHTML = '<a href="tel:6032335480">Call</a>' +
      '<a href="sms:+16032335480">Text</a>' +
      '<a href="#" class="mobile-cta__primary" data-open-quote>Free Quote</a>';
    document.body.appendChild(bar);
  }

  /* Keep the deadline line in the "Before Your 2027 Plan Renews" section current. */
  (function () {
    var els = document.querySelectorAll('[data-deadline-line]');
    if (!els.length) return;
    var now = new Date();
    var text;
    if (now < new Date(2026, 11, 16)) {
      return; /* default text already says December 15 */
    } else if (now < new Date(2027, 0, 16)) {
      text = 'Open enrollment runs through January 15. Enroll by then for coverage starting February 1.';
    } else {
      text = 'Open enrollment has ended, but a big life change can open a Special Enrollment Period.';
    }
    els.forEach(function (el) { el.textContent = text; });
  })();

  /* Mobile nav toggle */
  var toggle = document.querySelector('.nav__toggle');
  var links = document.querySelector('.nav__links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); });
    });
  }

  /* Highlight current nav link */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a[href]').forEach(function (a) {
    var target = a.getAttribute('href');
    if (target === here || (here === '' && target === 'index.html')) {
      a.classList.add('active');
    }
  });

  /* Spam-bot protection: stamp any form's hidden "ts" field with the
     current time once it's actually visible to a person. Server-side
     checks reject submissions sent implausibly fast after this. */
  function stampFormTime(form) {
    var ts = form.querySelector('.js-form-ts');
    if (ts) ts.value = Date.now().toString();
  }

  /* Get A Quote modal */
  var openers = document.querySelectorAll('[data-open-quote]');
  var overlay = document.getElementById('quote-modal');
  if (overlay) {
    var closeBtn = overlay.querySelector('.modal__close');
    var quoteForm = overlay.querySelector('form');
    openers.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        overlay.classList.add('open');
        if (quoteForm) stampFormTime(quoteForm);
      });
    });
    function closeModal() { overlay.classList.remove('open'); }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* Animated stat counters */
  var counters = document.querySelectorAll('[data-count-to]');
  if (counters.length && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var to = parseInt(el.getAttribute('data-count-to'), 10) || 0;
        var suffix = el.getAttribute('data-suffix') || '';
        var duration = 1400;
        var start = null;
        function step(ts) {
          if (!start) start = ts;
          var progress = Math.min((ts - start) / duration, 1);
          el.textContent = Math.floor(progress * to) + suffix;
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = to + suffix;
        }
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { obs.observe(c); });
  }

  /* Stamp the Contact page form as soon as the page is ready, since
     that form is visible on load rather than opened like the modal. */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) stampFormTime(contactForm);

  /* Forms: front-end only placeholder.
     To make these forms actually send email, wire the action up to
     a form backend (e.g. Formspree, Namecheap PHP mail script, etc.) —
     see the notes at the bottom of contact.html */
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      if (status) {
        status.textContent = 'Thanks! This form is not yet connected to an email service — see the setup note below.';
        status.className = 'form-status success';
      }
      form.reset();
    });
  });

});
