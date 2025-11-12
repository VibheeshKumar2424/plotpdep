const form = document.getElementById('predict-form');
const resultCard = document.getElementById('result-card');
const predValue = document.getElementById('pred-value');
const projectionsList = document.getElementById('projections-list');
const errorBox = document.getElementById('error');
const loading = document.getElementById('loading');
let chart = null;

function niceCurrency(x) {
  return '₹ ' + Number(x).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.classList.add('d-none');
  resultCard.classList.add('d-none');
  loading.classList.remove('d-none');

  const payload = {
    locality: document.getElementById('locality').value,
    lat: Number(document.getElementById('lat').value),
    lon: Number(document.getElementById('lon').value),
    year: Number(document.getElementById('year').value),
    plot_area_sqft: Number(document.getElementById('plot_area_sqft').value),
    price_per_sqft: Number(document.getElementById('price_per_sqft').value),
    distance_to_main_road_m: Number(document.getElementById('distance_to_main_road_m').value),
    nearest_school_m: Number(document.getElementById('nearest_school_m').value),
    nearest_bus_stop_m: Number(document.getElementById('nearest_bus_stop_m').value),
    nearest_railway_km: Number(document.getElementById('nearest_railway_km').value),
    nearest_metro_km: Number(document.getElementById('nearest_metro_km').value),
    nearest_hospital_m: Number(document.getElementById('nearest_hospital_m').value),
    amenities_count: Number(document.getElementById('amenities_count').value),
    infrastructure_score: Number(document.getElementById('infrastructure_score').value),
    crime_index: Number(document.getElementById('crime_index').value)
  };

  try {
    const response = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!data.success) throw new Error(data.error || 'Prediction failed');

    const base = data.prediction;
    predValue.innerText = niceCurrency(base);

    projectionsList.innerHTML = '';
    const labels = [];
    const vals = [];
    for (const [key, val] of Object.entries(data.projections)) {
      labels.push(key);
      vals.push(val);
      const li = document.createElement('li');
      li.textContent = `${key.replace(/_/g, ' ')} : ${niceCurrency(val)}`;
      projectionsList.appendChild(li);
    }

    // Draw chart
    if (chart) chart.destroy();
    const ctx = document.getElementById('proj-chart');
    chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Predicted Value (₹)',
            data: vals,
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } }
      }
    });

    loading.classList.add('d-none');
    resultCard.classList.remove('d-none');
  } catch (err) {
    loading.classList.add('d-none');
    errorBox.innerText = err.message || 'Server error';
    errorBox.classList.remove('d-none');
  }
});

document.getElementById('reset-btn').addEventListener('click', () => {
  form.reset();
  resultCard.classList.add('d-none');
  errorBox.classList.add('d-none');
});
