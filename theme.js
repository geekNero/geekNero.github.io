(function () {
  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function themeColors() {
    const s = getComputedStyle(document.documentElement);
    return {
      text: s.getPropertyValue('--text').trim(),
      grid: s.getPropertyValue('--grid').trim(),
      accent: s.getPropertyValue('--accent').trim()
    };
  }

  // Use this when creating Plotly charts so they match dark/light mode automatically
  window.plotlyLayout = function (extra = {}) {
    const { text, grid } = themeColors();
    return Object.assign({
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { family: "JetBrains Mono, monospace", size: 14, color: text },
      margin: { t: 32, r: 20, b: 48, l: 58 },
      xaxis: Object.assign({ gridcolor: grid, zerolinecolor: grid }, extra.xaxis),
      yaxis: Object.assign({ gridcolor: grid, zerolinecolor: grid }, extra.yaxis)
    }, extra, {
      xaxis: Object.assign({ gridcolor: grid, zerolinecolor: grid }, extra.xaxis),
      yaxis: Object.assign({ gridcolor: grid, zerolinecolor: grid }, extra.yaxis)
    });
  };

  function syncPlotly() {
    if (!window.Plotly) return;
    const { text, grid, accent } = themeColors();
    document.querySelectorAll('.chart').forEach((el) => {
      if (el.data) {
        Plotly.restyle(el, { 'line.color': accent });
        Plotly.relayout(el, {
          'font.color': text,
          'xaxis.gridcolor': grid,
          'xaxis.zerolinecolor': grid,
          'yaxis.gridcolor': grid,
          'yaxis.zerolinecolor': grid
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    const updateLabel = () => {
      const target = currentTheme() === 'dark' ? 'light' : 'dark';
      btn.textContent = target === 'light' ? 'Light mode' : 'Dark mode';
      btn.setAttribute('aria-label', `Switch to ${target} mode`);
    };
    updateLabel();

    btn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      if (next === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      try { localStorage.setItem('theme', next); } catch {}
      updateLabel();
      syncPlotly();
    });
  });
})();
