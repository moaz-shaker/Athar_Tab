/** Toolbar popup: floating card with the next prayer, a live countdown and today's times. */
const $ = (id) => document.getElementById(id);
let snap = null;

function pad(n) { return String(n).padStart(2, '0'); }

function tick() {
  if (!snap) return;
  const now = Date.now();
  let left = Math.max(0, Math.floor((snap.nextAt - now) / 1000));
  if (now >= snap.nextAt) { load(); return; }
  $('pp-count').textContent = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  const prev = [...snap.list].reverse().find((p) => p.name !== 'Sunrise' && p.at <= now);
  const start = prev ? prev.at : snap.nextAt - 6 * 3600 * 1000;
  const pct = Math.min(100, Math.max(0, ((now - start) / (snap.nextAt - start)) * 100));
  $('pp-bar-fill').style.width = pct + '%';
  snap.list.forEach((p) => {
    const row = document.querySelector(`[data-name="${p.name}"]`);
    if (row) row.classList.toggle('is-past', p.at <= now && p.name !== snap.nextName);
  });
}

function render() {
  document.documentElement.dir = snap.rtl ? 'rtl' : 'ltr';
  document.documentElement.lang = snap.lang;
  $('pp-next-label').textContent = snap.title;
  $('pp-next-name').textContent = snap.nextLabel;
  $('pp-next-time').textContent = snap.nextTime;
  $('pp-city').textContent = snap.city;
  $('pp-open').textContent = snap.lang === 'ar' ? 'فتح أثر تاب' : 'Open Athar Tab';
  $('pp-list').replaceChildren(...snap.list.map((p) => {
    const li = document.createElement('li');
    li.className = 'pp-row' + (p.name === 'Sunrise' ? ' is-sun' : '') + (p.name === snap.nextName ? ' is-next' : '');
    li.dataset.name = p.name;
    const n = document.createElement('span'); n.textContent = p.label;
    const t = document.createElement('span'); t.className = 't'; t.textContent = p.time;
    li.append(n, t);
    return li;
  }));
  tick();
}

async function load() {
  try {
    const res = await chrome.runtime.sendMessage({ action: 'getPrayerSnapshot' });
    if (res && res.success) { snap = res.snap; render(); return; }
  } catch (_) { /* background asleep or no data */ }
  $('pp-next-name').textContent = '—';
}

$('pp-open').addEventListener('click', async () => {
  try { await chrome.tabs.create({}); } catch (_) { /* ignore */ }
  window.close();
});

load();
setInterval(tick, 1000);
