(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boot = document.querySelector('.boot');
  const topbar = document.querySelector('.topbar');
  const railProgress = document.getElementById('rail-progress');
  const darkZones = [...document.querySelectorAll('.case--buddy, .footer')];

  const finishBoot = () => {
    if (!boot) return;
    boot.classList.add('is-done');
    window.setTimeout(() => boot.remove(), reduced ? 30 : 1100);
  };
  if (reduced) finishBoot();
  else window.setTimeout(finishBoot, 1050);

  const setExpanded = (button, open) => {
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!button.dataset.closedLabel) button.dataset.closedLabel = button.getAttribute('aria-label') || '';
    if (button.dataset.closedLabel) {
      button.setAttribute('aria-label', open ? button.dataset.closedLabel.replace(/^Open/, 'Close') : button.dataset.closedLabel);
    }
  };

  document.querySelectorAll('.door-card').forEach((card) => {
    const button = card.querySelector('.door-slab');
    if (!button) return;
    button.addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      card.classList.toggle('is-open', open);
      setExpanded(button, open);
    });
  });

  const threshold = document.querySelector('.threshold');
  if (threshold) {
    threshold.addEventListener('click', () => {
      const open = !threshold.classList.contains('is-open');
      threshold.classList.toggle('is-open', open);
      setExpanded(threshold, open);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.door-card.is-open').forEach((card) => {
      card.classList.remove('is-open');
      const button = card.querySelector('.door-slab');
      if (button) setExpanded(button, false);
    });
    if (threshold?.classList.contains('is-open')) {
      threshold.classList.remove('is-open');
      setExpanded(threshold, false);
    }
  });

  const railRoom = document.getElementById('rail-room');
  const roomLabels = {
    house: 'the house',
    ent: 'door 01',
    'working-set': 'door 02',
    aether: 'door 03',
    buddy: 'door 04',
    alive: 'door 05',
    'sign-flow': 'door 06',
    arzi: 'door 07',
    more: 'more rooms',
    writing: 'writing',
  };
  if (railRoom && 'IntersectionObserver' in window) {
    let currentLabel = '';
    let fadeTimer = 0;
    const setRailRoom = (label) => {
      if (label === currentLabel) return;
      currentLabel = label;
      railRoom.classList.remove('is-visible');
      window.clearTimeout(fadeTimer);
      fadeTimer = window.setTimeout(() => {
        railRoom.textContent = label;
        if (label) railRoom.classList.add('is-visible');
      }, reduced ? 0 : 220);
    };
    const roomObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        setRailRoom(roomLabels[entry.target.id] || '');
      });
    }, { threshold: 0.28 });
    Object.keys(roomLabels).forEach((id) => {
      const section = document.getElementById(id);
      if (section) roomObserver.observe(section);
    });
  }

  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
  }

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let pointerFrame = 0;
  const hero = document.querySelector('.hero');

  const animatePointer = () => {
    currentX += (targetX - currentX) * 0.09;
    currentY += (targetY - currentY) * 0.09;
    if (threshold) {
      threshold.style.setProperty('--mx', currentX.toFixed(2));
      threshold.style.setProperty('--my', currentY.toFixed(2));
    }
    if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
      pointerFrame = requestAnimationFrame(animatePointer);
    } else {
      pointerFrame = 0;
    }
  };

  if (hero && threshold && !reduced && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 16;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(animatePointer);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(animatePointer);
    }, { passive: true });
  }

  let scrollFrame = 0;
  const updateScroll = () => {
    scrollFrame = 0;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (topbar) {
      topbar.classList.toggle('is-scrolled', scrollTop > 24);
      const probeY = 58;
      const overDark = darkZones.some((zone) => {
        const rect = zone.getBoundingClientRect();
        return rect.top <= probeY && rect.bottom >= probeY;
      });
      topbar.classList.toggle('on-dark', overDark);
    }
    if (railProgress) railProgress.style.height = `${Math.min(100, Math.max(0, (scrollTop / max) * 100)).toFixed(2)}%`;
  };
  const onScroll = () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScroll();
})();
