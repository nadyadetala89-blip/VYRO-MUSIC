import "./style.css";
const form = document.querySelector("#search-form");
const input = document.querySelector("#search-input");
const explicitToggle = document.querySelector("#explicit-toggle");
const results = document.querySelector("#results");
const title = document.querySelector("#results-title");
const eyebrow = document.querySelector("#section-eyebrow");
const clearHistoryButton = document.querySelector("#clear-history");
const sourceLinks = document.querySelector("#source-links");
const historyCount = document.querySelector("#history-count");
const favoritesCount = document.querySelector("#favorites-count");
const tabs = [...document.querySelectorAll(".tab")];

const STORAGE = { history: "vyro-music-history-v1", favorites: "vyro-music-favorites-v1" };
const providers = [
  { name: "Spotify", className: "spotify", url: q => `https://open.spotify.com/search/${encodeURIComponent(q)}` },
  { name: "SoundCloud", className: "soundcloud", url: q => `https://soundcloud.com/search?q=${encodeURIComponent(q)}` },
  { name: "YouTube", className: "youtube", url: q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
  { name: "Apple Music", className: "apple", url: q => `https://music.apple.com/search?term=${encodeURIComponent(q)}` },
  { name: "Bandcamp", className: "bandcamp", url: q => `https://bandcamp.com/search?q=${encodeURIComponent(q)}` }
];

let currentView = "discover";
let currentTracks = [];
let activeAudio = null;

function readStore(key) {
  try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
function writeStore(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function getHistory() { return readStore(STORAGE.history); }
function getFavorites() { return readStore(STORAGE.favorites); }
function updateCounts() {
  historyCount.textContent = getHistory().length;
  favoritesCount.textContent = getFavorites().length;
}
function escapeText(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function addHistory(query) {
  const history = getHistory().filter(item => item.query.toLowerCase() !== query.toLowerCase());
  history.unshift({ query, date: Date.now() });
  writeStore(STORAGE.history, history.slice(0, 100));
  updateCounts();
}
function renderSourceLinks(query = input.value.trim()) {
  sourceLinks.replaceChildren();
  for (const provider of providers) {
    const link = document.createElement("a");
    link.className = "source-link";
    link.href = provider.url(query || "new music");
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.innerHTML = `<span class="source-dot ${provider.className}"></span><span>${provider.name}</span><span class="source-arrow">↗</span>`;
    sourceLinks.append(link);
  }
}
function showEmpty(heading, message) {
  results.className = "empty-state";
  results.innerHTML = `<div class="empty-orbit"><span>♫</span></div><h3>${escapeText(heading)}</h3><p>${escapeText(message)}</p>`;
}
function isFavorite(track) { return getFavorites().some(item => item.trackId === track.trackId); }
function toggleFavorite(track) {
  const favorites = getFavorites();
  const exists = favorites.some(item => item.trackId === track.trackId);
  writeStore(STORAGE.favorites, exists ? favorites.filter(item => item.trackId !== track.trackId) : [track, ...favorites]);
  updateCounts();
  if (currentView === "favorites") renderFavorites();
  else renderTracks(currentTracks);
}
function stopActiveAudio() {
  if (activeAudio) { activeAudio.pause(); activeAudio = null; }
}

async function fetchLyrics(track) {
  const title = track.trackName || "";
  const artist = track.artistName || "";
  const response = await fetch(`https://lrclib.net/api/get?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`);
  if (!response.ok) throw new Error("Lyrics unavailable");
  const data = await response.json();
  if (!data.plainLyrics && !data.syncedLyrics) throw new Error("Lyrics unavailable");
  return data;
}
function showLyrics(track) {
  const modal = document.createElement("dialog");
  modal.className = "lyrics-dialog";
  modal.innerHTML = `<div class="lyrics-head"><div><span class="eyebrow">VYRO LYRICS</span><h2>${escapeText(track.trackName || "Lyrics")}</h2><p>${escapeText(track.artistName || "")}</p></div><button class="lyrics-close" type="button" aria-label="Close">×</button></div><div class="lyrics-content"><div class="loader"></div><p>Ищем текст песни…</p></div><small class="lyrics-source">Текст предоставляется внешним каталогом, если доступен.</small>`;
  document.body.append(modal);
  modal.querySelector(".lyrics-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });
  modal.addEventListener("close", () => modal.remove(), { once: true });
  modal.showModal();
  fetchLyrics(track).then(data => {
    const content = modal.querySelector(".lyrics-content");
    content.className = "lyrics-content";
    const text = data.plainLyrics || data.syncedLyrics?.replace(/^\[\d{2}:\d{2}\.\d{2,3}\]\s?/gm, "") || "";
    const pre = document.createElement("pre");
    pre.textContent = text;
    content.replaceChildren(pre);
    if (data.syncedLyrics) {
      const note = document.createElement("p");
      note.className = "lyrics-sync-note";
      note.textContent = "Доступен синхронизированный текст. Построчная подсветка появится в следующей версии плеера.";
      content.append(note);
    }
  }).catch(() => {
    const content = modal.querySelector(".lyrics-content");
    content.className = "lyrics-content lyrics-unavailable";
    content.innerHTML = "<strong>Текст пока не найден</strong><p>Для этой записи каталог не предоставил текст. Попробуй оригинальную версию трека или другой вариант названия.</p>";
  });
}

function renderTracks(tracks) {
  currentTracks = tracks;
  if (!tracks.length) {
    showEmpty("Ничего не найдено", "Попробуй другое название или открой поиск в одном из музыкальных сервисов.");
    return;
  }
  results.className = "track-list";
  results.replaceChildren();
  for (const track of tracks) {
    const card = document.createElement("article");
    card.className = "track-card";
    const artwork = track.artworkUrl100 ? track.artworkUrl100.replace("100x100bb", "300x300bb") : "";
    const explicit = track.trackExplicitness === "explicit";
    card.innerHTML = `
      <img class="track-art" src="${escapeText(artwork)}" alt="" loading="lazy" />
      <div class="track-info"><strong>${escapeText(track.trackName || "Unknown track")}</strong><span>${escapeText(track.artistName || "Unknown artist")}</span><small>${escapeText(track.collectionName || "Single")} · ${explicit ? "Explicit" : "Standard"}</small></div>
      <button class="lyrics-button" type="button" aria-label="Show lyrics">Lyrics</button><button class="favorite-button ${isFavorite(track) ? "saved" : ""}" type="button" aria-label="Toggle favorite">${isFavorite(track) ? "♥" : "♡"}</button>
      ${track.previewUrl ? '<button class="preview-button" type="button">▶</button>' : '<a class="open-track" target="_blank" rel="noopener noreferrer">↗</a>'}
    `;
    const openLink = card.querySelector(".open-track");
    if (openLink) openLink.href = track.trackViewUrl || track.collectionViewUrl || "#";
    card.querySelector(".favorite-button").addEventListener("click", () => toggleFavorite(track));
    card.querySelector(".lyrics-button").addEventListener("click", () => showLyrics(track));
    const playButton = card.querySelector(".preview-button");
    if (playButton) playButton.addEventListener("click", () => {
      if (activeAudio?.src === track.previewUrl && !activeAudio.paused) { activeAudio.pause(); playButton.textContent = "▶"; return; }
      stopActiveAudio();
      document.querySelectorAll(".preview-button").forEach(button => button.textContent = "▶");
      activeAudio = new Audio(track.previewUrl);
      activeAudio.addEventListener("ended", () => { playButton.textContent = "▶"; activeAudio = null; });
      activeAudio.play().then(() => { playButton.textContent = "Ⅱ"; }).catch(() => { playButton.textContent = "▶"; });
    });
    results.append(card);
  }
}
async function searchTracks(query) {
  currentView = "discover";
  tabs.forEach(tab => tab.classList.toggle("active", tab.dataset.view === "discover"));
  title.textContent = `Результаты: “${query}”`;
  eyebrow.textContent = "SEARCH RESULTS";
  clearHistoryButton.classList.add("hidden");
  results.className = "loading-state";
  results.innerHTML = '<div class="loader"></div><p>Ищем треки в каталоге Apple Music…</p>';
  addHistory(query);
  renderSourceLinks(query);
  const term = query;
  try {
    const url = new URL("https://itunes.apple.com/search");
    url.search = new URLSearchParams({ term, media: "music", entity: "song", limit: "30", country: "us" });
    const response = await fetch(url);
    if (!response.ok) throw new Error("Music catalogue unavailable");
    const data = await response.json();
    let tracks = data.results || [];
    if (explicitToggle.checked) {
      const explicitTracks = tracks.filter(track => track.trackExplicitness === "explicit");
      if (explicitTracks.length) tracks = explicitTracks.concat(tracks.filter(track => track.trackExplicitness !== "explicit"));
    }
    title.textContent = `Результаты: “${query}”`;
    renderTracks(tracks);
  } catch {
    showEmpty("Не удалось загрузить каталог", "Проверь подключение и попробуй ещё раз. Поиск по Spotify, SoundCloud и другим площадкам доступен ниже.");
  }
}
function renderHistory() {
  const history = getHistory();
  currentView = "history";
  title.textContent = "История поиска";
  eyebrow.textContent = "YOUR RECENT SEARCHES";
  clearHistoryButton.classList.toggle("hidden", history.length === 0);
  if (!history.length) { showEmpty("История пока пуста", "Твои поисковые запросы будут появляться здесь."); return; }
  results.className = "history-list";
  results.replaceChildren();
  history.forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";
    row.innerHTML = `<button class="history-query" type="button"><span>◷</span><span>${escapeText(item.query)}</span></button><button class="remove-history" type="button" aria-label="Delete search">×</button>`;
    row.querySelector(".history-query").addEventListener("click", () => { input.value = item.query; searchTracks(item.query); });
    row.querySelector(".remove-history").addEventListener("click", () => {
      writeStore(STORAGE.history, getHistory().filter(entry => entry.date !== item.date));
      updateCounts(); renderHistory();
    });
    results.append(row);
  });
}
function renderFavorites() {
  const favorites = getFavorites();
  currentView = "favorites";
  title.textContent = "Избранное";
  eyebrow.textContent = "YOUR SAVED TRACKS";
  clearHistoryButton.classList.add("hidden");
  if (!favorites.length) { showEmpty("Пока ничего нет", "Нажимай ♡ у понравившихся треков, чтобы сохранить их здесь."); return; }
  renderTracks(favorites);
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const query = input.value.trim();
  if (query) searchTracks(query);
});
tabs.forEach(tab => tab.addEventListener("click", () => {
  tabs.forEach(item => item.classList.toggle("active", item === tab));
  if (tab.dataset.view === "history") renderHistory();
  else if (tab.dataset.view === "favorites") renderFavorites();
  else { currentView = "discover"; title.textContent = "Готов к поиску"; eyebrow.textContent = "YOUR DISCOVERY SPACE"; clearHistoryButton.classList.add("hidden"); showEmpty("Твоя следующая любимая песня начинается здесь.", "Введи название трека или имя исполнителя."); }
}));
clearHistoryButton.addEventListener("click", () => {
  writeStore(STORAGE.history, []);
  updateCounts();
  renderHistory();
});
input.addEventListener("input", () => renderSourceLinks(input.value.trim()));
renderSourceLinks();
updateCounts();

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}
