// 1. Scroll Reveal — плавное появление элементов при прокрутке
const revealItems = document.querySelectorAll('.reveal');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 100, 500)}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add('show'));
}

// 2. Cursor Trail — лёгкий след из затухающих частиц
(() => {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer || reduceMotion) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'cursor-trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  let width = 0;
  let height = 0;
  let animationFrame = 0;
  const particles = [];
  const maxParticles = 36;

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const addParticle = (x, y) => {
    particles.push({
      x,
      y,
      radius: Math.random() * 2.4 + 1.2,
      life: 1,
      decay: Math.random() * 0.025 + 0.018,
      driftX: (Math.random() - 0.5) * 0.7,
      driftY: (Math.random() - 0.5) * 0.7
    });

    if (particles.length > maxParticles) particles.shift();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= p.decay;
      p.x += p.driftX;
      p.y += p.driftY;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 225, 255, ${p.life * 0.42})`;
      ctx.shadowBlur = 12;
      ctx.shadowColor = 'rgba(190, 205, 255, 0.55)';
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;

    if (particles.length) {
      animationFrame = requestAnimationFrame(draw);
    } else {
      animationFrame = 0;
    }
  };

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    addParticle(event.clientX, event.clientY);
    addParticle(
      event.clientX + (Math.random() - 0.5) * 5,
      event.clientY + (Math.random() - 0.5) * 5
    );

    if (!animationFrame) animationFrame = requestAnimationFrame(draw);
  }, { passive: true });

  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();
})();

// 3. Плавный переход по внутренним HTML-ссылкам
document.querySelectorAll('a[href$=".html"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const url = new URL(link.href, window.location.href);
    const isSamePage = url.pathname === window.location.pathname;
    const hasModifier = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;

    if (
      hasModifier ||
      event.defaultPrevented ||
      link.target === '_blank' ||
      link.hasAttribute('download') ||
      url.origin !== window.location.origin ||
      isSamePage
    ) return;

    event.preventDefault();
    document.body.classList.add('fade-out');

    window.setTimeout(() => {
      window.location.href = url.href;
    }, 350);
  });
});

// 4. Возвращаем страницу в видимое состояние при переходе назад/вперёд
window.addEventListener('pageshow', () => {
  document.body.classList.remove('fade-out');
});
