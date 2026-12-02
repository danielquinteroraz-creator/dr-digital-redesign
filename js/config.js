(() => {
  const manifest = document.querySelector('link[data-manifest]');
  if (manifest && /^https?:$/.test(location.protocol)) manifest.rel = 'manifest';
  if (document.querySelector('base')) {
    document.querySelector('.skip').href = location.pathname + location.search + '#main';
  }

  // Confirm with the client: the old site also lists 020 3813 1417, Mon–Fri 10:00–18:00 and a 48-hour reply.
  const config = {
    phone: '+44 7476 593048',
    hours: 'Mon–Fri 09:00–18:00',
    reply: 'We aim to reply within 24 hours.',
    // Add verified client quotes here with permission. The original quote is in the homepage HTML.
    testimonials: []
  };

  for (const node of document.querySelectorAll('[data-config]')) {
    const key = node.dataset.config;
    node.textContent = config[key];
    if (key === 'phone') node.href = 'tel:' + config.phone.replace(/[^+\d]/g, '');
  }

  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.menu');
  if (menu && nav) {
    document.querySelector('.header').classList.add('js-menu');
    const toggle = open => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
    };
    menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') === 'false'));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        toggle(false);
        menu.focus();
      }
    });
  }

  for (const form of document.querySelectorAll('form[data-netlify]')) {
    const feedback = form.querySelector('[aria-live]');
    form.noValidate = true;
    form.addEventListener('submit', event => {
      let first;
      for (const field of form.querySelectorAll('[required]')) {
        const invalid = !field.validity.valid || !field.value.trim();
        if (invalid) {
          field.setAttribute('aria-invalid', 'true');
          first ||= field;
        } else {
          field.removeAttribute('aria-invalid');
        }
      }
      if (!first) return;
      event.preventDefault();
      feedback.textContent = first.validity.typeMismatch
        ? 'Enter a valid email address.'
        : 'Complete the required field: ' + first.labels[0].textContent + '.';
      first.focus();
    });
    form.addEventListener('input', event => {
      if (event.target.validity?.valid && event.target.value.trim()) event.target.removeAttribute('aria-invalid');
      feedback.textContent = '';
    });
  }

  const topic = document.querySelector('#topic');
  const requestedTopic = new URLSearchParams(location.search).get('topic');
  if (topic && [...topic.options].some(option => option.value === requestedTopic)) {
    topic.value = requestedTopic;
  }

  const reportDate = document.querySelector('[data-report-date]');
  if (reportDate) {
    const today = new Date();
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London', year: 'numeric', month: 'short', day: '2-digit'
    });
    const iso = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit'
    });
    reportDate.textContent = formatter.format(today);
    reportDate.dateTime = iso.format(today);
  }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
    const countObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const number = entry.target;
        const result = number.textContent;
        const end = parseInt(result, 10);
        const suffix = result.slice(String(end).length);
        const label = document.createElement('span');
        label.className = 'sr-only';
        label.textContent = result;
        const display = document.createElement('span');
        display.setAttribute('aria-hidden', 'true');
        display.textContent = result;
        number.replaceChildren(label, display);
        let started;
        const count = time => {
          started ??= time;
          const progress = Math.min(1, (time - started) / 560);
          display.textContent = Math.max(1, Math.round(end * (.65 + .35 * progress))) + suffix;
          if (progress < 1) requestAnimationFrame(count);
          else number.textContent = result;
        };
        requestAnimationFrame(count);
        countObserver.unobserve(number);
      }
    }, { threshold: .4 });
    document.querySelectorAll('.result strong,.case strong.stat').forEach(node => countObserver.observe(node));
  }

  const trace = document.querySelector('[data-trace]');
  if (!trace) return;
  const monitor = trace.closest('.monitor');
  const metrics = [...monitor.querySelectorAll('[data-metric]')];
  const final = metrics.map(node => Number(node.dataset.metric));
  const start = [124, 1.2, 54, 205];
  const status = monitor.querySelector('.status');
  const area = monitor.querySelector('.trace-area');
  const pause = monitor.querySelector('.monitor-toggle');
  const curve = trace.getAttribute('points').split(' ').map(point => point.split(',').map(Number));
  const pulse = [155,155,153,136,174,64,210,123,156,156,154,159,143,170,93,193,136,158,152,155,145,158,133,166,155];
  let origin;
  let paused = false;
  let complete = false;
  function finish() {
    trace.setAttribute('points', curve.map(point => point.join(',')).join(' '));
    trace.style.removeProperty('stroke-dasharray');
    trace.style.removeProperty('stroke-dashoffset');
    area.setAttribute('d', 'M' + curve.map(point => point.join(',')).join('L') + 'L576 244H0Z');
    metrics.forEach((node, i) => {
      node.textContent = i === 1 ? final[i].toFixed(1) + '×' : '£' + final[i];
    });
    status.textContent = '● Healthy';
    monitor.classList.remove('is-running', 'is-unstable');
    monitor.classList.toggle('is-live', !paused);
    complete = true;
  }
  pause.hidden = false;
  pause.addEventListener('click', () => {
    paused = !paused;
    monitor.classList.toggle('is-paused', paused);
    pause.textContent = paused ? 'Resume' : 'Pause';
    pause.setAttribute('aria-label', paused ? 'Resume monitor motion' : 'Pause monitor motion');
    finish();
  });
  monitor.classList.add('is-running', 'is-unstable');
  status.textContent = '● Unstable';
  function draw(time) {
    if (complete) return;
    origin ??= time;
    const elapsed = time - origin;
    const t = Math.min(1, Math.max(0, (elapsed - 790) / 1780));
    const progress = t * t * (3 - 2 * t);
    const points = curve.map(([x,y], i) => x + ',' + (pulse[i] + (y - pulse[i]) * progress));
    trace.setAttribute('points', points.join(' '));
    trace.style.strokeDasharray = '1';
    trace.style.strokeDashoffset = String(1 - Math.min(1, elapsed / 730));
    area.setAttribute('d', t ? 'M' + points.join('L') + 'L576 244H0Z' : '');
    metrics.forEach((node, i) => {
      const value = start[i] + (final[i] - start[i]) * progress;
      node.textContent = i === 1 ? value.toFixed(1) + '×' : '£' + Math.round(value);
    });
    if (t < 1) requestAnimationFrame(draw);
    else finish();
  }
  requestAnimationFrame(draw);
})();
