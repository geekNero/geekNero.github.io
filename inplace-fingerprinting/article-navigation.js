(() => {
  const contents = document.querySelector('.post-toc');
  if (!contents) return;
  const desktop = window.matchMedia('(min-width: 1200px)');
  const links = Array.from(contents.querySelectorAll('a[href^="#"]'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  const setLayout = () => {
    contents.open = desktop.matches;
    contents.querySelector('summary').tabIndex = desktop.matches ? -1 : 0;
  };
  desktop.addEventListener('change', setLayout);
  setLayout();

  links.forEach(link => link.addEventListener('click', () => {
    if (!desktop.matches) contents.open = false;
  }));

  let scheduled = false;
  function updateCurrent() {
    scheduled = false;
    let current = 0;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= 120) current = index;
    });
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateCurrent);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  updateCurrent();
})();
