const ADMIN_PASSWORD = 'kari123';
const loginPanel = document.getElementById('loginPanel');
const dashboard = document.getElementById('dashboard');
const loginMessage = document.getElementById('loginMessage');
const list = document.getElementById('applicationList');

if (sessionStorage.getItem('kariAdmin') === 'true') openDashboard();

document.getElementById('loginBtn').addEventListener('click', () => {
  if (document.getElementById('adminPassword').value === ADMIN_PASSWORD) {
    sessionStorage.setItem('kariAdmin', 'true');
    openDashboard();
  } else {
    loginMessage.textContent = 'Incorrect password.';
    loginMessage.className = 'form-message error';
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('kariAdmin');
  dashboard.classList.add('hidden');
  loginPanel.classList.remove('hidden');
});

document.getElementById('searchInput').addEventListener('input', renderApplications);
document.getElementById('statusFilter').addEventListener('change', renderApplications);
document.getElementById('clearBtn').addEventListener('click', () => {
  if (confirm('Delete every saved application?')) {
    localStorage.removeItem('kariFamilyApplications');
    renderApplications();
  }
});

function openDashboard() {
  loginPanel.classList.add('hidden');
  dashboard.classList.remove('hidden');
  renderApplications();
}

function getApplications() {
  return JSON.parse(localStorage.getItem('kariFamilyApplications') || '[]');
}

function saveApplications(apps) {
  localStorage.setItem('kariFamilyApplications', JSON.stringify(apps));
}

function updateStatus(id, status) {
  const apps = getApplications().map(app => app.id === id ? { ...app, status } : app);
  saveApplications(apps);
  renderApplications();
}

function deleteApplication(id) {
  if (!confirm('Delete this application?')) return;
  saveApplications(getApplications().filter(app => app.id !== id));
  renderApplications();
}

function renderApplications() {
  const apps = getApplications();
  document.getElementById('totalCount').textContent = apps.length;
  document.getElementById('pendingCount').textContent = apps.filter(a => a.status === 'Pending').length;
  document.getElementById('acceptedCount').textContent = apps.filter(a => a.status === 'Accepted').length;
  document.getElementById('rejectedCount').textContent = apps.filter(a => a.status === 'Rejected').length;

  const search = document.getElementById('searchInput').value.toLowerCase();
  const filter = document.getElementById('statusFilter').value;
  const filtered = apps.filter(app => app.discordName.toLowerCase().includes(search) && (filter === 'all' || app.status === filter));

  if (!filtered.length) {
    list.innerHTML = '<div class="empty glass">No applications found.</div>';
    return;
  }

  list.innerHTML = filtered.map(app => `
    <article class="application-card glass">
      <div class="app-top">
        <div>
          <h3>${escapeHtml(app.discordName)}</h3>
          <div class="app-meta">${new Date(app.submittedAt).toLocaleString()} · ${escapeHtml(app.country)} · Age ${escapeHtml(app.age)}</div>
        </div>
        <span class="status ${app.status}">${app.status}</span>
      </div>
      <div class="app-details">
        <div><b>DISCORD ID</b>${escapeHtml(app.discordId || 'Not provided')}</div>
        <div><b>ACTIVE TIME</b>${escapeHtml(app.activeTime)}</div>
        <div><b>MICROPHONE</b>${escapeHtml(app.microphone)}</div>
        <div><b>PLAY TIME</b>${escapeHtml(app.playTime)}</div>
        <div><b>GAMES</b>${app.games.map(escapeHtml).join(', ')}</div>
        <div><b>MAIN GAME / RANK</b>${escapeHtml(app.mainGame || 'Not provided')}</div>
        <div><b>WHY THEY WANT TO JOIN</b>${escapeHtml(app.reason)}</div>
        <div><b>ABOUT</b>${escapeHtml(app.aboutYou || 'Not provided')}</div>
      </div>
      <div class="app-actions">
        <button class="accept-btn" onclick="updateStatus('${app.id}','Accepted')">Accept</button>
        <button class="reject-btn" onclick="updateStatus('${app.id}','Rejected')">Reject</button>
        <button class="delete-btn" onclick="deleteApplication('${app.id}')">Delete</button>
      </div>
    </article>
  `).join('');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
}
