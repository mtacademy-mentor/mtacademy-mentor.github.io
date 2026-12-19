// This classic script runs before styles so language and header geometry match first paint.
const mentorshipCampaign = (() => {
  const PROMOTION_CAMPAIGN_CONFIG = Object.freeze({
    campaignId: 'december-2026-35off',
    discountPercentage: 35,
    startTimestamp: '2026-12-01T00:00:00+02:00',
    endTimestamp: '2027-01-01T00:00:00+02:00',
    whatsappUrl: 'https://wa.me/201032105166',
    whatsappMessages: Object.freeze({
      ar: 'أهلاً م/ محمد، عايز أستفيد من عرض ديسمبر وخصم 35% على برنامج الـ Online Mentorship.',
      en: 'Hi Mohamed, I’d like to claim the December 35% discount on the Online Mentorship Program.'
    }),
    popupStorageKey: 'promotionPopupSeen:december-2026-35off',
    popupOpeningDelay: 900
  });

  const root = document.documentElement;
  try {
    if (localStorage.getItem('preferredLanguage') === 'en') {
      root.lang = 'en';
      root.dir = 'ltr';
    }
  } catch { /* Arabic is the static default. */ }
  root.classList.add('interactive');
  window.addEventListener('load', () => {
    if (!root.hasAttribute('data-ready')) root.classList.remove('interactive', 'offer-pending');
  }, { once: true });
  const now = Date.now();
  if (now >= Date.parse(PROMOTION_CAMPAIGN_CONFIG.startTimestamp)
      && now < Date.parse(PROMOTION_CAMPAIGN_CONFIG.endTimestamp)) {
    root.classList.add('offer-pending');
  }
  return PROMOTION_CAMPAIGN_CONFIG;
})();
