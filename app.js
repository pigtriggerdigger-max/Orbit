const form = document.querySelector('#welcome-form');
const setupPanel = document.querySelector('#setup-panel');
const welcomePanel = document.querySelector('#welcome-panel');
const nameInput = document.querySelector('#user-name');
const sourceInput = document.querySelector('#discovery-source');
const welcomeName = document.querySelector('#welcome-name');
const welcomeTitle = document.querySelector('#welcome-title');
const welcomeModal = document.querySelector('#welcome-modal');
const detailsKey = 'orbit-welcome-details';

function showWelcome(details) {
  welcomeName.textContent = details.name;
  setupPanel.hidden = true;
  welcomePanel.hidden = false;
  welcomeTitle.focus();
}

const previousDetails = localStorage.getItem(detailsKey);
if (previousDetails) {
  try {
    showWelcome(JSON.parse(previousDetails));
  } catch {
    localStorage.removeItem(detailsKey);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const details = {
    name: nameInput.value.trim(),
    source: sourceInput.value,
  };
  if (!details.name) {
    nameInput.focus();
    return;
  }

  localStorage.setItem(detailsKey, JSON.stringify(details));
  showWelcome(details);
});

document.querySelector('#edit-details').addEventListener('click', () => {
  const details = JSON.parse(localStorage.getItem(detailsKey) || '{}');
  nameInput.value = details.name || '';
  sourceInput.value = details.source || '';
  welcomePanel.hidden = true;
  setupPanel.hidden = false;
  nameInput.focus();
});

document.querySelector('#done-button').addEventListener('click', () => {
  welcomeModal.hidden = true;
});

const localClock = document.querySelector('#local-clock');
const localDate = document.querySelector('#local-date');
const homeTagline = document.querySelector('#home-tagline');
try {
  const userDetails = JSON.parse(localStorage.getItem(detailsKey) || '{}');
  homeTagline.textContent = userDetails.name ? `Welcome Back ${userDetails.name}` : 'Welcome Back {user}';
} catch {
  homeTagline.textContent = 'Welcome Back {user}';
}
const clockTimeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const clockDateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

function updateClock() {
  const now = new Date();
  localClock.textContent = clockTimeFormat.format(now);
  localClock.dateTime = now.toISOString();
  localDate.textContent = clockDateFormat.format(now);
}

updateClock();
setInterval(updateClock, 1000);

const homeView = document.querySelector('#home-view');
const gamesView = document.querySelector('#games-view');
function setView(showGames) {
  homeView.hidden = showGames;
  document.querySelector('.home-clock').hidden = showGames;
  gamesView.hidden = !showGames;
  document.body.classList.toggle('games-mode', showGames);
  document.querySelectorAll('.nav-tab').forEach((item) => item.classList.toggle('active', item.dataset.view === (showGames ? 'games' : 'home')));
}
document.querySelectorAll('.nav-tab').forEach((tab) => tab.addEventListener('click', () => setView(tab.dataset.view === 'games')));
document.querySelector('#home-logo').addEventListener('click', (event) => { event.preventDefault(); setView(false); });
const libraryFilters = document.querySelectorAll('.library-filter');
const gameEntry = document.querySelector('.game-entry');
const gamesSearch = document.querySelector('#games-search-input');
const libraryHeading = document.querySelector('#library-heading');
const gamesEmpty = document.querySelector('#games-empty');
let selectedLibrary = 'all';

function updateLibrary() {
  const query = gamesSearch.value.trim().toLowerCase();
  const matchesQuery = gameEntry.dataset.name.includes(query);
  const matchesFilter = selectedLibrary === 'all'
    || (selectedLibrary === 'installed' && gameEntry.dataset.installed === 'true')
    || (selectedLibrary === 'favorites' && gameEntry.dataset.favorite === 'true');
  const isVisible = matchesQuery && matchesFilter;
  gameEntry.hidden = !isVisible;
  gamesEmpty.hidden = isVisible;
  libraryHeading.textContent = libraryFilters[0].dataset.library === selectedLibrary
    ? 'All games'
    : libraryFilters[[...libraryFilters].findIndex((item) => item.dataset.library === selectedLibrary)].textContent.trim();
  gamesEmpty.querySelector('h3').textContent = query ? 'No games match that search' : 'Nothing here yet';
  gamesEmpty.querySelector('p').textContent = query ? 'Try another name or clear your search.' : 'Games in this section will appear here.';
}

libraryFilters.forEach((filter) => filter.addEventListener('click', () => {
  selectedLibrary = filter.dataset.library;
  libraryFilters.forEach((item) => item.classList.toggle('active', item === filter));
  updateLibrary();
}));
gamesSearch.addEventListener('input', updateLibrary);
