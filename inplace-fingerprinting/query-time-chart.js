(() => {
  const chart = document.getElementById('query-time-chart');
  if (!chart) return;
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
  const colors = ['#5b9bd5', '#d9a34b', '#aa85d4', '#70ae8d'];
  const traces = Array.from(table.querySelectorAll('tbody tr')).map((row, index) => ({
    type: 'bar',
    name: row.querySelector('th').textContent.trim(),
    x: ranges,
    y: Array.from(row.querySelectorAll('td'), cell => Number(cell.textContent)),
    marker: { color: colors[index] },
    hovertemplate: '%{x} characters<br>%{y:.2f} ns<extra>%{fullData.name}</extra>'
  }));

  const layout = window.plotlyLayout({
    autosize: true,
    barmode: 'group',
    bargap: 0.22,
    bargroupgap: 0.1,
    margin: { t: 20, r: 20, b: 150, l: 76 },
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
      range: [0, 1600],
      tickmode: 'array',
      tickvals: [0, 400, 800, 1200, 1600],
      tickformat: ',d',
      fixedrange: true,
      automargin: true
    },
    legend: {
      orientation: 'h',
      x: 0,
      y: -0.3,
      xanchor: 'left',
      yanchor: 'top',
      font: { size: 12 },
      traceorder: 'normal'
    },
    hovermode: 'closest',
    uirevision: 'query-time'
  });

  chart.replaceChildren();
  try {
    Promise.resolve(Plotly.newPlot(chart, traces, layout, {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['zoom2d', 'pan2d', 'select2d', 'lasso2d', 'zoomIn2d', 'zoomOut2d', 'autoScale2d', 'resetScale2d'],
      toImageButtonOptions: { format: 'svg', filename: 'lce-query-time', width: 1100, height: 520 }
    })).catch(showFallback);
  } catch {
    showFallback();
  }
})();
