// The track always moves left-to-right. Reading direction follows the selected language.
function initializeGalleries(getLanguage, motion) {
  const viewer = document.querySelector('#viewer');
  const arabic = () => getLanguage() === 'ar';
  const canvas = viewer.querySelector('.viewer-canvas');
  const zoom = viewer.querySelector('[data-zoom]');
  let selection;

  function setZoom(expand) {
    zoom.setAttribute('aria-pressed', String(expand));
    canvas.classList.toggle('expanded', expand);
    if (expand) requestAnimationFrame(() => {
      canvas.scrollTo({
        top: (canvas.scrollHeight - canvas.clientHeight) / 2,
        left: (canvas.scrollWidth - canvas.clientWidth) / 2,
        behavior: 'instant'
      });
    });
  }

  function showImage(index) {
    const { links, container } = selection;
    if (!links[index]) return;
    selection.index = index;
    const image = viewer.querySelector('img');
    image.alt = links[index].querySelector('img').alt;
    image.src = links[index].href;
    setZoom(false);
    viewer.querySelector('#viewer-title').textContent =
      container.getAttribute('aria-label') + ' · ' + (index + 1) + (arabic() ? ' من ' : ' of ') + links.length;
    viewer.querySelector('[data-step="-1"]').disabled = index === 0;
    viewer.querySelector('[data-step="1"]').disabled = index === links.length - 1;
  }

  viewer.addEventListener('click', event => {
    if (event.target.closest('[data-zoom], .viewer-canvas img')) {
      setZoom(!canvas.classList.contains('expanded'));
    }
    const step = event.target.closest('[data-step]');
    if (step) showImage(selection.index + Number(step.dataset.step));
    if (event.target === viewer || event.target.closest('[data-close]')) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.target === canvas && canvas.classList.contains('expanded')) return;
    if (event.key === 'ArrowLeft') showImage(selection.index - 1);
    if (event.key === 'ArrowRight') showImage(selection.index + 1);
  });
  viewer.addEventListener('close', () => {
    selection.trigger.focus({ preventScroll: true });
    selection = null;
    viewer.querySelector('img').removeAttribute('src');
  });

  document.querySelectorAll('[data-gallery]').forEach(container => {
    const gallery = container.dataset.gallery;
    const track = container.querySelector('.reviews-slider');
    const slides = [...track.children];
    const links = [...track.querySelectorAll('a')];
    const previous = container.querySelector('.slider-prev');
    const next = container.querySelector('.slider-next');
    const loops = gallery === 'elsewedy';
    const region = container.closest('section');
    const dots = [...region.querySelectorAll('.elsewedy-dot')];
    const status = document.createElement('p');
    status.className = 'slider-status';
    status.id = gallery + '-status';
    status.setAttribute('aria-atomic', 'true');
    track.setAttribute('aria-describedby', status.id);
    container.append(status);
    let first = 0;
    let count = 1;
    let timer, frame;
    let paused = false;
    let inView = false;
    let toggle;

    const stride = () => slides.length > 1
      ? parseFloat(getComputedStyle(slides[0]).width) + parseFloat(getComputedStyle(track).columnGap)
      : track.clientWidth;
    function update() {
      const step = stride();
      if (!step) return;
      count = Math.max(1, Math.min(slides.length, Math.round(track.clientWidth / step)));
      first = Math.min(slides.length - count, Math.max(0, Math.round(track.scrollLeft / step)));
      if (!loops) {
        previous.disabled = first === 0;
        next.disabled = first + count === slides.length;
      }
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === first);
        if (i === first) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      links.forEach((link, i) => {
        link.tabIndex = i >= first && i < first + count ? 0 : -1;
      });
      const range = count > 1 ? (first + 1) + '–' + (first + count) : String(first + 1);
      status.dir = arabic() ? 'rtl' : 'ltr';
      const text = arabic() ? '\u2066' + range + '\u2069 من ' + slides.length : range + ' of ' + slides.length;
      if (status.textContent !== text) status.textContent = text;
    }

    function go(index) {
      const target = loops ? (index + slides.length) % slides.length
        : Math.max(0, Math.min(index, slides.length - count));
      track.scrollTo({ left: target * stride(), behavior: motion.matches ? 'instant' : 'smooth' });
    }

    function autoplay() {
      clearInterval(timer);
      status.setAttribute('aria-live', 'polite');
      if (!loops) return;
      toggle.hidden = motion.matches;
      toggle.textContent = paused ? (arabic() ? 'تشغيل تلقائي' : 'Play slideshow')
        : (arabic() ? 'إيقاف مؤقت' : 'Pause slideshow');
      const reading = region.matches(':hover, :focus-within') && document.activeElement !== toggle;
      if (!paused && inView && !document.hidden && !motion.matches && !reading
          && !viewer.open && !document.body.classList.contains('promotion-popup-open')) {
        status.setAttribute('aria-live', 'off');
        timer = setInterval(() => go(first + 1), 4000);
      }
    }
    function stop() {
      if (!loops) return;
      paused = true;
      autoplay();
    }
    if (loops) {
      toggle = document.createElement('button');
      toggle.className = 'rotation';
      toggle.type = 'button';
      toggle.addEventListener('click', () => {
        paused = !paused;
        if (!paused) toggle.focus({ preventScroll: true });
        autoplay();
      });
      region.querySelector('.elsewedy-dots').append(toggle);
      for (const type of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
        region.addEventListener(type, () => requestAnimationFrame(autoplay));
      }
      for (const type of ['touchstart', 'pointerdown', 'wheel']) {
        track.addEventListener(type, stop, { passive: true });
      }
      document.addEventListener('visibilitychange', autoplay);
      motion.addEventListener('change', autoplay);
      viewer.addEventListener('toggle', autoplay);
      new MutationObserver(autoplay).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          autoplay();
        }).observe(container);
      }
    }
    links.forEach((link, index) => link.addEventListener('click', event => {
      if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selection = { index, links, container, trigger: link };
      showImage(index);
      viewer.showModal();
    }));
    previous.addEventListener('click', () => { stop(); go(first - 1); });
    next.addEventListener('click', () => { stop(); go(first + 1); });
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => { stop(); go(index); });
      dot.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const i = (index + (event.key === 'ArrowRight' ? 1 : -1) + dots.length) % dots.length;
        dots[i].focus();
        dots[i].click();
      });
    });
    track.addEventListener('keydown', event => {
      const targets = { Home: 0, End: slides.length - 1, ArrowLeft: first - 1, ArrowRight: first + 1 };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      stop();
      track.focus({ preventScroll: true });
      go(targets[event.key]);
    });
    track.addEventListener('scroll', () => {
      clearTimeout(frame);
      frame = setTimeout(update, 100);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    function localize() {
      container.setAttribute('aria-roledescription', arabic() ? 'معرض' : 'carousel');
      slides.forEach((slide, index) => {
        const image = slide.querySelector('img');
        const n = index + 1;
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', arabic() ? 'شريحة' : 'slide');
        slide.setAttribute('aria-label', n + (arabic() ? ' من ' : ' of ') + slides.length);
        if (!image.dataset.altAr) {
          const labels = {
            achievements: ['إنجاز متدرب', 'Mentee achievement'],
            reviews: ['تقييم متدرب', 'Mentee review'],
            elsewedy: ['تدريب السويدي إليكتريك', 'Elsewedy Electric internship photo']
          };
          image.alt = labels[gallery][arabic() ? 0 : 1] + ' ' + n;
        }
        if (links[index]) links[index].setAttribute('aria-label', (arabic() ? 'تكبير ' : 'Enlarge ') + image.alt);
      });
      update();
      autoplay();
    }
    document.addEventListener('mentorship:language', localize);
    localize();
  });
}
