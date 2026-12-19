// Shared site behavior
(() => {
  const html = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMenuQuery = window.matchMedia('(max-width: 1100px)');

  const PROMOTION_CAMPAIGN_CONFIG = mentorshipCampaign;
  const promotionState = {
    active: false,
    banner: null,
    callouts: [],
    countdownElements: null,
    endTimeoutId: null,
    evaluate: null,
    intervalId: null,
    listenersAttached: false,
    popup: null,
    popupDialog: null,
    popupSeenFallback: false,
    popupTimeoutId: null,
    previouslyFocusedElement: null,
    resizeObserver: null,
    startTimeoutId: null,
    background: []
  };

  const getLanguage = () => (html.lang === 'en' ? 'en' : 'ar');
  const whatsapp = message => {
    const url = new URL(PROMOTION_CAMPAIGN_CONFIG.whatsappUrl);
    if (url.origin !== 'https://wa.me') throw new Error('Invalid WhatsApp destination');
    url.searchParams.set('text', message);
    return url.href;
  };

  const updateBookingLinks = () => {
    const arabic = getLanguage() === 'ar';
    document.querySelectorAll('.plan').forEach(plan => {
      const name = plan.querySelector('.plan-name').textContent.trim();
      const link = plan.querySelector('.plan-cta');
      link.href = whatsapp(arabic ? `أهلاً م/ محمد، عايز أعرف تفاصيل الـ ${name}`
        : `Hi Mohamed, I'd like to learn more about the ${name}.`);
      link.setAttribute('aria-label', arabic ? `اشترك الآن في ${name}` : `Subscribe now to the ${name}`);
    });
    const inquiry = document.querySelector('.payment-contact-link');
    if (inquiry) inquiry.href = whatsapp(arabic ? 'أهلاً م/ محمد، أنا مهتم بالاشتراك في البرنامج التدريبي'
      : "Hi Mohamed, I'd like to join the mentorship program.");
  };

  const measurePromotionHeight = () => {
    const { banner } = promotionState;
    if (!banner || banner.hidden || !document.body.classList.contains('promo-active')) return;

    const height = Math.ceil(banner.getBoundingClientRect().height);
    html.style.setProperty('--promo-banner-height', height > 0 ? `${height}px` : '0px');
  };

  const updatePromotionLocalization = () => {
    document.querySelectorAll('[data-promo-cta]').forEach((cta) => {
      cta.href = whatsapp(PROMOTION_CAMPAIGN_CONFIG.whatsappMessages[getLanguage()]);
    });

    document.querySelectorAll('[data-promo-discount-value]').forEach((element) => {
      element.textContent = `${PROMOTION_CAMPAIGN_CONFIG.discountPercentage}%`;
    });

    measurePromotionHeight();
    window.requestAnimationFrame(measurePromotionHeight);
  };

  const renderPromotionCountdown = (remainingMilliseconds) => {
    const remainingSeconds = Math.floor(Math.max(0, remainingMilliseconds) / 1000);
    const values = {
      days: Math.floor(remainingSeconds / 86400),
      hours: Math.floor((remainingSeconds % 86400) / 3600),
      minutes: Math.floor((remainingSeconds % 3600) / 60),
      seconds: remainingSeconds % 60
    };

    Object.entries(values).forEach(([unit, value]) => {
      promotionState.countdownElements?.[unit]?.forEach((element) => {
        element.textContent = String(value).padStart(2, '0');
      });
    });
  };

  const hasSeenPromotionPopup = () => {
    try {
      return promotionState.popupSeenFallback
        || sessionStorage.getItem(PROMOTION_CAMPAIGN_CONFIG.popupStorageKey) === 'true';
    } catch (_) {
      return promotionState.popupSeenFallback;
    }
  };

  const markPromotionPopupSeen = () => {
    promotionState.popupSeenFallback = true;
    try {
      sessionStorage.setItem(PROMOTION_CAMPAIGN_CONFIG.popupStorageKey, 'true');
    } catch (_) { /* The in-memory flag prevents repeat openings on this page. */ }
  };

  const getPromotionPopupFocusableElements = () => {
    if (!promotionState.popupDialog) return [];

    return [...promotionState.popupDialog.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((element) => !element.hidden && element.getAttribute('aria-hidden') !== 'true');
  };

  const closePromotionPopup = ({ restoreFocus = true } = {}) => {
    const { popup } = promotionState;
    const wasOpen = Boolean(popup && !popup.hidden);

    if (popup) {
      popup.classList.remove('is-open');
      popup.hidden = true;
    }
    document.body.classList.remove('promotion-popup-open');

    promotionState.background.forEach(el => { el.inert = false; });
    promotionState.background = [];
    if (wasOpen && restoreFocus) {
      const previousFocus = promotionState.previouslyFocusedElement;
      const safeFallback = document.getElementById('lang-switch')
        || document.querySelector('a[href], button:not([disabled])');
      const focusTarget = previousFocus?.isConnected && previousFocus !== document.body ? previousFocus : safeFallback;
      try {
        focusTarget?.focus({ preventScroll: true });
      } catch (_) { /* Focus restoration must never block the page. */ }
    }

    promotionState.previouslyFocusedElement = null;
  };

  const openPromotionPopup = () => {
    const { popup } = promotionState;
    if (!promotionState.active || !popup || !popup.hidden || hasSeenPromotionPopup()) return;

    if (document.body.classList.contains('menu-open') || document.querySelector('dialog[open]')) return;
    promotionState.previouslyFocusedElement = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    promotionState.background = [...document.body.children].filter(el => el !== popup && !el.inert);
    promotionState.background.forEach(el => { el.inert = true; });
    markPromotionPopupSeen();
    popup.hidden = false;
    document.body.classList.add('promotion-popup-open');
    window.requestAnimationFrame(() => {
      if (popup.hidden || !promotionState.active) return;
      popup.classList.add('is-open');
      popup.querySelector('[data-promo-popup-close]')?.focus({ preventScroll: true });
    });
  };

  const clearPromotionTimers = ({ includeStart = false } = {}) => {
    window.clearInterval(promotionState.intervalId);
    window.clearTimeout(promotionState.endTimeoutId);
    window.clearTimeout(promotionState.popupTimeoutId);
    promotionState.intervalId = null;
    promotionState.endTimeoutId = null;
    promotionState.popupTimeoutId = null;

    if (includeStart) {
      window.clearTimeout(promotionState.startTimeoutId);
      promotionState.startTimeoutId = null;
    }
  };

  const hidePromotion = ({ renderZero = false, includeStart = false } = {}) => {
    if (renderZero) renderPromotionCountdown(0);
    promotionState.active = false;
    clearPromotionTimers({ includeStart });
    promotionState.resizeObserver?.disconnect();
    promotionState.resizeObserver = null;
    if (promotionState.banner) promotionState.banner.hidden = true;
    promotionState.callouts.forEach((callout) => { callout.hidden = true; });
    closePromotionPopup();
    document.body.classList.remove('promo-active');
    html.style.setProperty('--promo-banner-height', '0px');
  };

  const schedulePromotionPopup = () => {
    if (!promotionState.popup || !promotionState.popup.hidden
      || promotionState.popupTimeoutId || hasSeenPromotionPopup()) return;

    promotionState.popupTimeoutId = window.setTimeout(() => {
      promotionState.popupTimeoutId = null;
      openPromotionPopup();
    }, PROMOTION_CAMPAIGN_CONFIG.popupOpeningDelay);
  };

  const revealPromotion = (remainingMilliseconds) => {
    const { banner } = promotionState;
    renderPromotionCountdown(remainingMilliseconds);
    if (promotionState.active) {
      schedulePromotionPopup();
      return;
    }
    promotionState.active = true;
    updatePromotionLocalization();
    if (banner) banner.hidden = false;
    promotionState.callouts.forEach((callout) => { callout.hidden = false; });
    if (banner) document.body.classList.add('promo-active');
    measurePromotionHeight();
    window.requestAnimationFrame(measurePromotionHeight);

    if (banner && 'ResizeObserver' in window && !promotionState.resizeObserver) {
      try {
        promotionState.resizeObserver = new ResizeObserver(measurePromotionHeight);
        promotionState.resizeObserver.observe(banner);
      } catch (_) { /* Direct measurements remain available as a fallback. */ }
    }

    if (!promotionState.intervalId) {
      promotionState.intervalId = window.setInterval(() => promotionState.evaluate?.(), 1000);
    }

    if (!promotionState.endTimeoutId) {
      promotionState.endTimeoutId = window.setTimeout(() => {
        promotionState.endTimeoutId = null;
        promotionState.evaluate?.();
      }, Math.min(Math.max(remainingMilliseconds, 0), 2147483647));
    }

    schedulePromotionPopup();
  };

  const initializePromotionCountdown = () => {
    promotionState.banner = document.getElementById('promotion-banner');
    promotionState.callouts = [...document.querySelectorAll('[data-promo-callout]')];
    promotionState.popup = document.querySelector('[data-promo-popup]');
    promotionState.popupDialog = promotionState.popup?.querySelector('[role="dialog"]') || null;
    promotionState.countdownElements = {
      days: [...document.querySelectorAll('[data-promo-days]')],
      hours: [...document.querySelectorAll('[data-promo-hours]')],
      minutes: [...document.querySelectorAll('[data-promo-minutes]')],
      seconds: [...document.querySelectorAll('[data-promo-seconds]')]
    };

    clearPromotionTimers({ includeStart: true });
    promotionState.resizeObserver?.disconnect();
    promotionState.resizeObserver = null;

    const startTime = Date.parse(PROMOTION_CAMPAIGN_CONFIG.startTimestamp);
    const endTime = Date.parse(PROMOTION_CAMPAIGN_CONFIG.endTimestamp);

    promotionState.evaluate = () => {
      const now = Date.now();

      if (now < startTime) {
        hidePromotion();
        window.clearTimeout(promotionState.startTimeoutId);
        promotionState.startTimeoutId = window.setTimeout(() => {
          promotionState.startTimeoutId = null;
          promotionState.evaluate?.();
        }, Math.min(startTime - now, 2147483647));
        return;
      }

      window.clearTimeout(promotionState.startTimeoutId);
      promotionState.startTimeoutId = null;

      if (now >= endTime) {
        hidePromotion({ renderZero: true, includeStart: true });
        return;
      }

      revealPromotion(endTime - now);
    };

    updatePromotionLocalization();

    if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime <= startTime) {
      promotionState.evaluate = null;
      hidePromotion({ includeStart: true });
      return;
    }

    if (!promotionState.listenersAttached) {
      window.addEventListener('resize', measurePromotionHeight, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        promotionState.evaluate?.();
        measurePromotionHeight();
      });
      document.addEventListener('click', (event) => {
        if (event.target.closest('[data-promo-popup-close]')) {
          closePromotionPopup();
          return;
        }

        if (event.target.closest('[data-promo-popup-primary]')) {
          closePromotionPopup();
          return;
        }

        if (event.target === promotionState.popup) closePromotionPopup();
      });
      document.addEventListener('keydown', (event) => {
        if (!promotionState.popup || promotionState.popup.hidden) return;

        if (event.key === 'Escape') {
          event.preventDefault();
          closePromotionPopup();
          return;
        }

        if (event.key !== 'Tab') return;
        const focusableElements = getPromotionPopupFocusableElements();
        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];
        const focusIsInside = promotionState.popupDialog?.contains(document.activeElement);

        if (!first || !last) {
          event.preventDefault();
          promotionState.popupDialog?.focus({ preventScroll: true });
        } else if (event.shiftKey && (document.activeElement === first || !focusIsInside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !focusIsInside)) {
          event.preventDefault();
          first.focus();
        }
      });
      promotionState.listenersAttached = true;
    }

    promotionState.evaluate();
  };

  const updateLocalizedAttributes = () => {
    const language = getLanguage();

    document.querySelectorAll('[data-label-ar][data-label-en]').forEach((element) => {
      element.setAttribute('aria-label', element.dataset[`label${language === 'ar' ? 'Ar' : 'En'}`]);
    });

    document.querySelectorAll('[data-alt-ar][data-alt-en]').forEach((image) => {
      image.alt = image.dataset[`alt${language === 'ar' ? 'Ar' : 'En'}`];
    });

    document.querySelectorAll('[data-ar][data-en]').forEach((element) => {
      const localizedValue = element.dataset[language];

      if (element.tagName === 'TITLE') element.textContent = localizedValue;
      else if (localizedValue) element.setAttribute('content', localizedValue);
    });

    updateBookingLinks();
    document.dispatchEvent(new Event('mentorship:language'));
  };

  const setLanguage = (language) => {
    const scrollPosition = window.scrollY;
    html.lang = language;
    html.dir = language === 'ar' ? 'rtl' : 'ltr';

    try {
      localStorage.setItem('preferredLanguage', language);
    } catch (_) { /* Language still changes when storage is unavailable. */ }

    updateLocalizedAttributes();
    updatePromotionLocalization();
    promotionState.evaluate?.();
    window.requestAnimationFrame(() => window.scrollTo({ top: scrollPosition, behavior: 'instant' }));
  };

  const initializeRevealAnimations = () => {
    const revealElements = new Set();
    const mobileMotion = window.matchMedia('(max-width: 700px)').matches;
    const stagger = mobileMotion ? 35 : 55;

    const register = (element, variant = 'fade-up', delay = 0) => {
      if (!element || element.closest('.hero')) return;
      element.dataset.reveal = variant;
      element.style.setProperty('--reveal-delay', `${Math.min(delay, mobileMotion ? 160 : 330)}ms`);
      revealElements.add(element);
    };

    const registerGroup = (selector, variant, columns = 4) => {
      document.querySelectorAll(selector).forEach((element, index) => {
        register(element, variant, (index % columns) * stagger);
      });
    };

    document.querySelectorAll('main section:not(.hero), .social-hub').forEach((section) => {
      register(section.querySelector(':scope > .s-tag'), 'fade-up');
      register(section.querySelector(':scope > .s-title'), 'fade-up', stagger);
      register(section.querySelector(':scope > .s-sub'), 'fade-in', stagger * 2);
    });

    register(document.querySelector('#about .about-inner > :first-child'), 'inline-start');
    register(document.querySelector('#about .about-numbers'), 'inline-end', stagger);
    registerGroup('#favikon-rankings .favikon-card', 'fade-up', 3);
    registerGroup('#services .srv', 'fade-up', 3);
    registerGroup('.countries-section .country-pill', 'scale-up', 4);
    registerGroup('#plans .plan', 'fade-up', 4);
    register(document.querySelector('#booking .booking-inner > :first-child'), 'inline-start');
    register(document.querySelector('#booking .booking-info'), 'inline-end', stagger);
    registerGroup('.social-grid .social-card', 'fade-up', 5);
    registerGroup('.reviews-slider-container', 'scale-up', 2);

    register(document.querySelector('.faq-eyebrow'), 'fade-up');
    register(document.querySelector('.faq-hero h1'), 'fade-up', stagger);
    register(document.querySelector('.faq-intro-copy'), 'inline-start', stagger * 2);
    register(document.querySelector('.faq-quick-facts'), 'inline-end', stagger * 2);
    register(document.querySelector('.faq-section-heading'), 'fade-up');
    registerGroup('.faq-list .faq-item', 'fade-up', 4);
    register(document.querySelector('.faq-closing'), 'scale-up');

    register(document.querySelector('.terms-hero h1'), 'fade-up');
    register(document.querySelector('.terms-intro'), 'fade-up', stagger);
    registerGroup('.terms-section', 'fade-up', 3);

    registerGroup('.footer-inner > *', 'fade-up', 4);
    register(document.querySelector('.footer-bottom'), 'fade-in', stagger * 2);

    const reveals = [...revealElements];
    const showImmediately = () => reveals.forEach((element) => element.classList.add('is-revealed'));

    if (!reveals.length || reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
      showImmediately();
      return;
    }

    try {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const clearRevealState = () => {
            entry.target.removeEventListener('transitionend', finishReveal);
            entry.target.removeAttribute('data-reveal');
            entry.target.style.removeProperty('--reveal-delay');
          };
          const finishReveal = (event) => {
            if (event.target !== entry.target || !['opacity', 'transform'].includes(event.propertyName)) return;
            clearRevealState();
          };
          entry.target.addEventListener('transitionend', finishReveal);
          entry.target.classList.add('is-revealed');
          window.setTimeout(clearRevealState, 1200);
          if (entry.target.matches('.plan.popular')) {
            window.setTimeout(() => {
              if (!reducedMotionQuery.matches) entry.target.classList.add('featured-highlight');
            }, 180);
          }
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

      html.classList.add('reveal-enabled');
      reveals.forEach((element) => observer.observe(element));
    } catch (_) {
      html.classList.remove('reveal-enabled');
      showImmediately();
    }
  };

  const initializeCounters = () => {
    const candidates = [...document.querySelectorAll('.stat .num, .abox-num')]
      .filter((element) => !element.querySelector('.rating-star'));
    const counters = [];
    const formatCount = new Intl.NumberFormat('en-US').format;

    candidates.forEach((element) => {
      const finalText = element.textContent.trim().replace(/\s+/g, '');
      const match = finalText.match(/^([\d,]+)(.*)$/);
      if (!match) return;

      const finalValue = Number(match[1].replace(/,/g, ''));
      if (!Number.isFinite(finalValue)) return;

      const suffix = match[2];
      const accessibleText = document.createElement('span');
      const visual = document.createElement('b');
      const numberText = document.createTextNode('0');
      accessibleText.className = 'sr-only';
      accessibleText.textContent = finalText;
      visual.className = 'count-visual';
      visual.setAttribute('aria-hidden', 'true');
      visual.append(numberText);

      if (suffix) {
        const suffixElement = document.createElement('span');
        suffixElement.className = 'count-suffix';
        suffixElement.textContent = suffix;
        visual.append(suffixElement);
      }

      element.replaceChildren(accessibleText, visual);
      counters.push({ element, finalValue, numberText, started: false });
    });

    const finish = (counter) => {
      counter.started = true;
      counter.numberText.nodeValue = formatCount(counter.finalValue);
    };

    const animate = (counter, duration = 900) => {
      if (counter.started || reducedMotionQuery.matches) {
        finish(counter);
        return;
      }

      counter.started = true;
      const startedAt = performance.now();
      const tick = (now) => {
        if (reducedMotionQuery.matches) {
          finish(counter);
          return;
        }

        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.numberText.nodeValue = formatCount(Math.round(counter.finalValue * eased));
        if (progress < 1) window.requestAnimationFrame(tick);
      };

      window.requestAnimationFrame(tick);
    };

    if (!counters.length) return;

    if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
      counters.forEach(finish);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const counter = counters.find(({ element }) => element === entry.target);
        if (counter?.element.closest('.hero')) {
          window.setTimeout(() => animate(counter, 800), 500);
        } else if (counter) {
          animate(counter);
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.45 });

    counters.forEach(({ element }) => observer.observe(element));
    reducedMotionQuery.addEventListener('change', (event) => {
      if (event.matches) counters.forEach(finish);
    });
  };

  const initializeAttentionEffects = () => {
    const bookingLink = document.querySelector('.payment-contact-link');
    if (!bookingLink || reducedMotionQuery.matches || !('IntersectionObserver' in window)) return;

    let interacted = false;
    const stopAttention = () => {
      interacted = true;
      bookingLink.classList.remove('attention-once');
    };
    ['pointerdown', 'focusin', 'click'].forEach((eventName) => {
      bookingLink.addEventListener(eventName, stopAttention, { once: true });
    });
    bookingLink.addEventListener('animationend', stopAttention, { once: true });

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      if (!interacted) bookingLink.classList.add('attention-once');
      observer.disconnect();
    }, { threshold: 0.65 });
    observer.observe(bookingLink);
  };

  const initializeNavigation = () => {
    const navbar = document.getElementById('navbar');
    const menuButton = document.getElementById('menu-btn');
    const menu = document.getElementById('nav-links');
    const languageButton = document.getElementById('lang-switch');
    const menuIcon = menuButton?.querySelector('i');

    if (!navbar) return;

    const isMenuOpen = () => Boolean(menu?.classList.contains('active'));

    const updateMenuButton = () => {
      if (!menuButton) return;

      const language = getLanguage();
      const open = isMenuOpen();
      const labelKey = `label${open ? 'Close' : 'Open'}${language === 'ar' ? 'Ar' : 'En'}`;
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', menuButton.dataset[labelKey]);
      menuIcon?.classList.toggle('fa-bars', !open);
      menuIcon?.classList.toggle('fa-times', open);
    };

    const closeMenu = ({ restoreFocus = false } = {}) => {
      if (!menu || !isMenuOpen()) return;

      menu.classList.remove('active');
      document.body.classList.remove('menu-open');
      updateMenuButton();

      if (restoreFocus) menuButton?.focus({ preventScroll: true });
    };

    const openMenu = () => {
      if (!menu || !mobileMenuQuery.matches) return;

      menu.classList.add('active');
      document.body.classList.add('menu-open');
      updateMenuButton();
      menu.querySelector('a')?.focus({ preventScroll: true });
    };

    menuButton?.addEventListener('click', () => {
      if (isMenuOpen()) closeMenu();
      else openMenu();
    });

    languageButton?.addEventListener('click', () => {
      setLanguage(getLanguage() === 'ar' ? 'en' : 'ar');
      updateMenuButton();
    });

    menu?.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu());
    });

    menu?.addEventListener('pointerdown', (event) => {
      if (event.target === menu) closeMenu({ restoreFocus: true });
    });

    document.addEventListener('pointerdown', (event) => {
      if (isMenuOpen() && !navbar.contains(event.target)) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (!isMenuOpen()) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu({ restoreFocus: true });
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = [...navbar.querySelectorAll('a[href], button:not([disabled])')]
        .filter((element) => element.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    });

    mobileMenuQuery.addEventListener('change', (event) => {
      if (!event.matches) closeMenu();
    });

    const sectionLinks = [...(menu?.querySelectorAll('a[href^="#"]') || [])]
      .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
      .filter(({ section }) => section);

    let scrollFrame = null;
    const updateNavigation = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);

      if (sectionLinks.length) {
        const promotionHeight = parseFloat(getComputedStyle(html).getPropertyValue('--promo-banner-height')) || 0;
        const marker = window.scrollY + Math.max(
          promotionHeight + navbar.offsetHeight + 40,
          window.innerHeight * 0.28
        );
        let current = sectionLinks[0];

        sectionLinks.forEach((candidate) => {
          if (candidate.section.offsetTop <= marker) current = candidate;
        });

        sectionLinks.forEach(({ link }) => {
          const active = link === current.link;
          link.classList.toggle('active', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }

      scrollFrame = null;
    };

    window.addEventListener('scroll', () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateNavigation);
    }, { passive: true });
    updateNavigation();
    updateMenuButton();
  };

  const initializeFaqControls = () => {
    const faqList = document.getElementById('faq-list');
    if (!faqList) return;

    const faqItems = [...faqList.querySelectorAll('.faq-item')];
    const expandAllButton = document.getElementById('expand-all');
    const collapseAllButton = document.getElementById('collapse-all');

    const updateControls = () => {
      const openCount = faqItems.filter((item) => item.open).length;
      if (expandAllButton) expandAllButton.disabled = openCount === faqItems.length;
      if (collapseAllButton) collapseAllButton.disabled = openCount === 0;
    };

    const setAllItemsOpen = (open) => {
      document.body.classList.add('bulk-faq-update');
      faqItems.forEach((item) => { item.open = open; });
      updateControls();
      window.requestAnimationFrame(() => document.body.classList.remove('bulk-faq-update'));
    };

    faqItems.forEach((item) => item.addEventListener('toggle', updateControls));
    expandAllButton?.addEventListener('click', () => setAllItemsOpen(true));
    collapseAllButton?.addEventListener('click', () => setAllItemsOpen(false));
    updateControls();
  };

  document.addEventListener('DOMContentLoaded', () => {
    html.classList.toggle('motion-enabled', !reducedMotionQuery.matches);
    html.dataset.ready = '';
    updateLocalizedAttributes();
    initializePromotionCountdown();
    html.classList.remove('offer-pending');
    initializeNavigation();
    initializeRevealAnimations();
    initializeCounters();
    initializeAttentionEffects();
    if (typeof initializeGalleries === 'function') initializeGalleries(getLanguage, reducedMotionQuery);
    initializeFaqControls();

    reducedMotionQuery.addEventListener('change', (event) => {
      if (event.matches) {
        html.classList.remove('motion-enabled');
        html.classList.remove('reveal-enabled');
        document.querySelectorAll('[data-reveal]').forEach((element) => element.classList.add('is-revealed'));
        document.querySelectorAll('.featured-highlight, .attention-once').forEach((element) => {
          element.classList.remove('featured-highlight', 'attention-once');
        });
      }
    });
  });
})();
