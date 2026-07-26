const form = document.getElementById('applicationForm');
const message = document.getElementById('formMessage');

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const games = [...document.querySelectorAll('#gamesGroup input:checked')].map(item => item.value);
  if (!games.length) {
    showMessage('Please select at least one game.', 'error');
    return;
  }

  const application = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    discordName: document.getElementById('discordName').value.trim(),
    discordId: document.getElementById('discordId').value.trim(),
    age: document.getElementById('age').value,
    country: document.getElementById('country').value.trim(),
    activeTime: document.getElementById('activeTime').value,
    microphone: document.getElementById('microphone').value,
    games,
    mainGame: document.getElementById('mainGame').value.trim(),
    playTime: document.getElementById('playTime').value,
    reason: document.getElementById('reason').value.trim(),
    aboutYou: document.getElementById('aboutYou').value.trim(),
    status: 'Pending',
    submittedAt: new Date().toISOString()
  };

  const applications = JSON.parse(localStorage.getItem('kariFamilyApplications') || '[]');
  const recentDuplicate = applications.some(app => app.discordName.toLowerCase() === application.discordName.toLowerCase() && (Date.now() - new Date(app.submittedAt).getTime()) < 86400000);

  if (recentDuplicate) {
    showMessage('An application from this Discord username was already submitted in the last 24 hours.', 'error');
    return;
  }

  applications.unshift(application);
  localStorage.setItem('kariFamilyApplications', JSON.stringify(applications));
  form.reset();
  document.getElementById('country').value = 'Sri Lanka';
  showMessage('Application submitted successfully! Our staff will review it soon.', 'success');
  window.scrollTo({ top: document.getElementById('apply').offsetTop - 60, behavior: 'smooth' });
});

function showMessage(text, type) {
  message.textContent = text;
  message.className = `form-message ${type}`;
}
