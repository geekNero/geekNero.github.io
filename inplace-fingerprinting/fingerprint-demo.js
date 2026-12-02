(() => {
  const figure = document.querySelector('[data-fingerprint-demo]');
  if (!figure) return;

  const image = figure.querySelector('img');
  const staticSource = image.getAttribute('src');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const controls = document.createElement('div');
  controls.className = 'diagram-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Fingerprint animation controls');

  const replay = document.createElement('button');
  replay.type = 'button';
  replay.textContent = 'Play animation';
  replay.setAttribute('aria-controls', image.id);

  const stop = document.createElement('button');
  stop.type = 'button';
  stop.textContent = 'Show final result';
  stop.setAttribute('aria-controls', image.id);
  stop.disabled = true;
  controls.append(replay, stop);
  figure.append(controls);

  let observer;
  let timer;
  let run = 0;
  let playing = false;

  // Image-context SVGs cannot run scripts. The fragment enables CSS animation;
  // a fresh URL starts each replay at the beginning, without inlining the SVG.
  function play() {
    if (reducedMotion.matches) return;
    observer?.disconnect();
    clearTimeout(timer);
    playing = true;
    stop.disabled = false;
    replay.textContent = 'Replay animation';
    const url = new URL(staticSource, document.baseURI);
    url.searchParams.set('run', `${Date.now()}-${++run}`);
    url.hash = 'animate';
    image.src = url.href;
  }

  function showFinalResult() {
    observer?.disconnect();
    clearTimeout(timer);
    playing = false;
    stop.disabled = true;
    image.src = staticSource;
  }

  image.addEventListener('load', () => {
    if (!playing) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      playing = false;
      stop.disabled = true;
    }, 4000);
  });
  image.addEventListener('error', () => {
    if (playing) showFinalResult();
  });
  replay.addEventListener('click', play);
  stop.addEventListener('click', showFinalResult);

  controls.hidden = reducedMotion.matches;
  reducedMotion.addEventListener('change', () => {
    controls.hidden = reducedMotion.matches;
    if (reducedMotion.matches) showFinalResult();
  });

  // Start only when the reader reaches the diagram, and only once automatically.
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) play();
    }, { threshold: 0.5 });
    observer.observe(image);
  }
})();
