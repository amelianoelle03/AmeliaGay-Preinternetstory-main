(() => {
  'use strict';

  const envelope = document.querySelector('.envelope-link');
  const story = document.querySelector('#story');
  const fold = document.querySelector('.fold-link');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let openingTimer;

  function showStory() {
    window.clearTimeout(openingTimer);
    envelope.classList.remove('is-opening');
    story.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    story.focus({ preventScroll: true });
  }

  envelope.addEventListener('click', (event) => {
    event.preventDefault();
    if (reducedMotion.matches || envelope.classList.contains('is-opening')) {
      showStory();
      return;
    }
    envelope.classList.add('is-opening');
    openingTimer = window.setTimeout(showStory, 1050);
  });

  fold.addEventListener('click', (event) => {
    event.preventDefault();
    window.clearTimeout(openingTimer);
    envelope.classList.remove('is-opening');
    document.querySelector('#envelope-screen').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    envelope.focus({ preventScroll: true });
  });

  // Never hide content while waiting for an observer or an animation.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));
  }

  const dialog = document.querySelector('.lightbox');
  if (dialog && typeof dialog.showModal === 'function') {
    const image = dialog.querySelector('.lightbox-image');
    const caption = dialog.querySelector('.lightbox-caption');
    const closeButton = dialog.querySelector('.lightbox-close');
    let trigger;

    document.querySelectorAll('.photo-link').forEach((link) => {
      link.addEventListener('click', (event) => {
        // Preserve normal link behavior for opening in another tab or window.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        const source = link.querySelector('img');
        image.src = link.href;
        image.alt = source.alt;
        caption.textContent = link.dataset.caption;
        try {
          dialog.showModal();
          event.preventDefault();
          trigger = link;
          closeButton.focus();
        } catch (error) {
          // If the browser cannot open the dialog, follow the image link instead.
        }
      });
    });

    closeButton.addEventListener('click', () => dialog.close());
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dialog.close();
      }
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (trigger) trigger.focus({ preventScroll: true });
    });
  }
})();