// ============================================================================
// WiggleWaggle - private admin dashboard
// ----------------------------------------------------------------------------
// Shows only anonymous, aggregated counts (see server.js for exactly what
// is and isn't tracked). Protected by a simple shared "admin key" - good
// enough for a private prototype, not real authentication.
// ============================================================================

const app = document.getElementById('app');
let adminKey = sessionStorage.getItem('ww-admin-key') || '';

function renderKeyScreen(errorMessage) {
  app.innerHTML = `
    <div class="screen">
      <div class="card">
        <p class="eyebrow">WiggleWaggle Admin</p>
        <h1 style="font-size:1.6rem; margin: 8px 0 18px;">Enter the admin key</h1>
        <input id="key-input" type="password" class="field-input" placeholder="Admin key">
        ${errorMessage ? `<p style="color:var(--coral); font-weight:800;">${errorMessage}</p>` : ''}
        <button id="key-submit" class="big-button coral" style="width:100%; margin-top:12px;">View Dashboard</button>
      </div>
    </div>
  `;
  document.getElementById('key-submit').addEventListener('click', () => {
    adminKey = document.getElementById('key-input').value;
    sessionStorage.setItem('ww-admin-key', adminKey);
    loadStats();
  });
}

async function loadStats() {
  app.innerHTML = `<div class="screen"><p>Loading anonymous stats${'.'.repeat(3)}</p></div>`;
  try {
    const res = await fetch(`/api/admin/stats?key=${encodeURIComponent(adminKey)}`);
    if (res.status === 401) {
      renderKeyScreen('Wrong admin key - try again.');
      return;
    }
    const data = await res.json();
    renderDashboard(data);
  } catch (err) {
    app.innerHTML = `<div class="screen"><p>Could not load stats. Is the server running?</p></div>`;
  }
}

function statCard(label, value) {
  return `
    <div class="card" style="padding:18px;">
      <p class="eyebrow" style="margin-bottom:6px;">${label}</p>
      <p style="font-family:'Baloo 2', sans-serif; font-size:2rem; font-weight:800; color:var(--coral);">${value}</p>
    </div>
  `;
}

function breakdownList(title, obj) {
  const entries = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]);
  return `
    <div class="card" style="padding:18px; text-align:left;">
      <p class="eyebrow" style="margin-bottom:10px;">${title}</p>
      ${entries.length ? entries.map(([k, v]) => `
        <div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid var(--line);">
          <span style="font-weight:700;">${k}</span><span>${v}</span>
        </div>
      `).join('') : '<p style="color:#8a7fae;">No data yet.</p>'}
    </div>
  `;
}

function renderDashboard(data) {
  app.innerHTML = `
    <div class="screen" style="max-width:900px; margin:0 auto; align-items:stretch;">
      <p class="eyebrow">WiggleWaggle Admin</p>
      <h1 style="font-size:1.9rem; margin:8px 0 22px;">Anonymous usage overview</h1>

      <div class="grid-buttons cols-3" style="margin-bottom:18px;">
        ${statCard('Total visits', data.totalVisits)}
        ${statCard('Adventures started', data.adventuresStarted)}
        ${statCard('Outside mode starts', data.outsideModeStarts)}
        ${statCard('Completed missions', data.completedMissions)}
        ${statCard('Errors reported', data.errors)}
        ${statCard('Rooms right now', data.activeRooms || 0)}
      </div>

      <div class="grid-buttons" style="margin-bottom:18px;">
        ${breakdownList('Scenes played', data.scenesPlayed)}
        ${breakdownList('Drop-off point (TV closed here)', data.dropOff)}
      </div>

      ${breakdownList('Device types connected', data.deviceTypes)}

      <p style="color:#8a7fae; margin-top:18px; font-size:0.9rem;">
        This dashboard never shows child names, IP addresses, exact locations, photos,
        voice recordings, or personal profiles - only anonymous counts.
      </p>

      <div style="display:flex; gap:10px; margin-top:16px;">
        <button id="refresh-btn" class="big-button sky" style="flex:1;">🔄 Refresh</button>
        <button id="reset-btn" class="big-button outline" style="flex:1;">🗑️ Reset Counters</button>
      </div>
    </div>
  `;
  document.getElementById('refresh-btn').addEventListener('click', loadStats);
  document.getElementById('reset-btn').addEventListener('click', async () => {
    if (!confirm('Reset all anonymous counters to zero?')) return;
    await fetch(`/api/admin/reset?key=${encodeURIComponent(adminKey)}`, { method: 'POST' });
    loadStats();
  });
}

if (adminKey) {
  loadStats();
} else {
  renderKeyScreen();
}
