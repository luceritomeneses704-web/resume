/* 证书轮播 + 进场动画 */
(function () {
  'use strict';

  const carousels = document.querySelectorAll('.carousel');
  carousels.forEach(initCarousel);

  // 滚动渐入
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    document.querySelectorAll('.section, .hero').forEach((el) => {
      el.classList.add('fade-in');
      obs.observe(el);
    });
  }

  function initCarousel(root) {
    const slides = Array.from(root.querySelectorAll(':scope > *'));
    if (!slides.length) return;

    const prevBtn = document.querySelector('[data-dir="prev"]');
    const nextBtn = document.querySelector('[data-dir="next"]');
    const nowEl = document.getElementById('cNow');
    const totalEl = document.getElementById('cTotal');

    if (totalEl) totalEl.textContent = String(slides.length);

    function indexFromScroll() {
      const sl = root.scrollLeft;
      let best = 0, bestDist = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - sl);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }

    let raf = null;
    root.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const i = indexFromScroll();
        if (nowEl) nowEl.textContent = String(i + 1);
        raf = null;
      });
    }, { passive: true });

    function go(dir) {
      const i = indexFromScroll();
      const next = Math.max(0, Math.min(slides.length - 1, i + dir));
      const target = slides[next];
      if (target) {
        root.scrollTo({ left: target.offsetLeft - root.offsetLeft, behavior: 'smooth' });
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(1));

    // 键盘左右键
    root.tabIndex = 0;
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });

    // 触摸滑动跟随
    let dragging = false, startX = 0, startScroll = 0;
    root.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      startScroll = root.scrollLeft;
      root.style.cursor = 'grabbing';
    });
    root.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      root.scrollLeft = startScroll - (e.clientX - startX);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
      root.addEventListener(ev, () => { dragging = false; root.style.cursor = ''; })
    );
  }
})();
