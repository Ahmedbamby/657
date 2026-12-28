document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  document.querySelectorAll('.main-nav a').forEach(link => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href === currentPage || (currentPage === '' && href === 'index.html')) link.classList.add('active');
  });

  menuToggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  window.addEventListener('scroll', () => header?.classList.toggle('is-scrolled', window.scrollY > 20), { passive: true });
  const year = document.querySelector('#current-year');
  if (year) year.textContent = new Date().getFullYear();

  document.querySelectorAll('[data-track]').forEach(link => {
    link.addEventListener('click', () => {
      if (window.ttq?.track) window.ttq.track('Contact', { content_name: link.dataset.track });
    });
  });

  const filterTabs = document.querySelectorAll('.filter-tab');
  const projectCards = document.querySelectorAll('.project-card[data-category]');
  filterTabs.forEach(tab => tab.addEventListener('click', () => {
    filterTabs.forEach(item => item.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    projectCards.forEach(card => card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter));
    if (window.ttq?.track) window.ttq.track('Search', { search_string: filter });
  }));

  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const service = String(data.get('service') || 'استشارة عامة');
    const message = String(data.get('message') || '').trim();
    const body = `مرحباً، أرغب في طلب استشارة من النمور العصرية.%0A%0Aالاسم: ${encodeURIComponent(name)}%0Aالجوال: ${encodeURIComponent(phone)}%0Aالخدمة: ${encodeURIComponent(service)}%0Aالتفاصيل: ${encodeURIComponent(message || 'لا توجد تفاصيل إضافية')}`;
    const success = form.querySelector('.form-success');
    if (success) success.textContent = 'جاري تجهيز محادثة واتساب…';

    // TikTok accepts PII only as SHA-256 hashes. Raw form values are never sent to the pixel.
    if (window.ttq?.identify) {
      const encoder = new TextEncoder();
      const hash = async value => {
        const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(value));
        return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
      };
      const normalizedPhone = phone.replace(/\D/g, '').replace(/^0/, '966');
      const hashedPhone = normalizedPhone ? await hash(normalizedPhone) : '';
      window.ttq.identify({ phone_number: hashedPhone });
      window.ttq.track?.('Contact', { content_name: service });
    }
    window.open(`https://wa.me/966536768642?text=${body}`, '_blank', 'noopener');
    if (success) success.textContent = 'تم تجهيز رسالتك، أكمل الإرسال من واتساب.';
  });
});
