(() => {
  function initializeChart(chart) {
    const figure = chart.closest('figure');
    const table = figure.querySelector('table');

    function showFallback() {
      chart.replaceChildren();
      const message = document.createElement('p');
      message.className = 'chart-status';
      message.textContent = 'The interactive chart could not load. The exact timings are shown below.';
      chart.append(message);
      figure.querySelector('details').open = true;
    }

    if (!window.Plotly) {
      showFallback();
      return;
    }

    // The accessible table is also the source of the plotted values.
    const ranges = Array.from(table.querySelectorAll('thead th')).slice(1).map(cell => cell.textContent.trim());
    const colors = ['#5b8fd9', '#72b47e', '#cf79a2', '#a180ee', '#d9a34b'];
    const seriesColors = {
      naive: colors[0], ultra_naive: colors[1], prezza: colors[2],
      inplace_fingerprint_v1: colors[3], inplace_fingerprint_v2: colors[4],
      inplace_fingerprint_v3: '#61c3cc', inplace_fingerprint_v4: '#e58b72'
    };
    const surface = getComputedStyle(document.documentElement).getPropertyValue('--surface').trim();
    const traces = Array.from(table.querySelectorAll('tbody tr')).map((row, index) => ({
      type: 'scatter',
      mode: 'lines+markers',
      name: row.querySelector('th').textContent.trim(),
      x: ranges,
      y: Array.from(row.querySelectorAll('td'), cell => Number(cell.textContent)),
      line: {
        color: seriesColors[row.dataset.algorithm] || colors[index], width: 2.5, shape: 'linear',
        dash: row.dataset.algorithm === 'inplace_fingerprint_v4' ? 'dot' : 'solid'
      },
      marker: { color: seriesColors[row.dataset.algorithm] || colors[index], size: 11, symbol: 'circle', line: { color: surface, width: 3 } },
      hovertemplate: '%{x} characters<br>%{y:.2f} ns<extra>%{fullData.name}</extra>'
    }));

    const yMax = Number(chart.dataset.yMax) || 1600;
    const layout = window.plotlyLayout({
      autosize: true,
      margin: { t: 20, r: 20, b: traces.length > 4 ? 180 : 150, l: 76 },
      xaxis: {
        title: { text: 'LCE length (characters)', standoff: 16 },
        type: 'category',
        categoryorder: 'array',
        categoryarray: ranges,
        showgrid: false,
        fixedrange: true,
        automargin: true
      },
      yaxis: {
        title: { text: 'Query time (ns)', standoff: 12 },
        range: [0, yMax],
        tickmode: 'array',
        tickvals: [0, 1, 2, 3, 4].map(step => step * yMax / 4),
        tickformat: ',d',
        griddash: 'dash',
        zeroline: false,
        fixedrange: true,
        automargin: true
      },
      legend: {
        orientation: 'h',
        x: 0.5,
        y: traces.length > 4 ? -0.28 : -0.3,
        xanchor: 'center',
        yanchor: 'top',
        font: { size: 12 },
        traceorder: 'normal'
      },
      hovermode: 'closest',
      uirevision: chart.id
    });

    chart.replaceChildren();
    try {
      Promise.resolve(Plotly.newPlot(chart, traces, layout, {
        responsive: true,
        displaylogo: false,
        modeBarButtonsToRemove: ['zoom2d', 'pan2d', 'select2d', 'lasso2d', 'zoomIn2d', 'zoomOut2d', 'autoScale2d', 'resetScale2d'],
        toImageButtonOptions: { format: 'svg', filename: chart.id, width: 1100, height: 520 }
      })).catch(showFallback);
    } catch {
      showFallback();
    }
  }

  document.querySelectorAll('.query-time-chart').forEach(initializeChart);
})();
