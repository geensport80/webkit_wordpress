document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.querySelector('[data-test="mobile-menu-button"]');
  const drawer = document.querySelector('[data-test="mobile-nav-drawer"]');

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isHidden = drawer.hasAttribute('hidden');
      if (isHidden) {
        drawer.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  const form = document.querySelector('[data-test="contact-form"]');
  const emailInput = document.querySelector('#contact-email');
  const errorEl = document.querySelector('[data-test="contact-error-message"]');

  if (form && emailInput && errorEl) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = emailInput.value.trim();
      if (!value || !value.includes('@')) {
        errorEl.removeAttribute('hidden');
      } else {
        errorEl.setAttribute('hidden', '');
      }
    });
  }
});
