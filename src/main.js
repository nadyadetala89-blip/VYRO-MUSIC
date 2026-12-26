const form = document.querySelector("#search-form");
const input = document.querySelector("#search-input");
const results = document.querySelector("#results");
const title = document.querySelector("#results-title");
const count = document.querySelector("#result-count");

const providers = [
  { name: "Spotify", url: (q) => `https://open.spotify.com/search/${encodeURIComponent(q)}`, className: "spotify" },
  { name: "SoundCloud", url: (q) => `https://soundcloud.com/search?q=${encodeURIComponent(q)}`, className: "soundcloud" }
];

function renderSearchLinks(query) {
  title.textContent = `Search for “${query}”`;
  count.textContent = "2 SOURCES";
  results.className = "provider-results";
  results.replaceChildren();

  for (const provider of providers) {
    const card = document.createElement("a");
    card.className = "provider-card";
    card.href = provider.url(query);
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const icon = document.createElement("span");
    icon.className = `provider-icon ${provider.className}`;
    icon.textContent = provider.name === "Spotify" ? "◉" : "☁";

    const copy = document.createElement("span");
    copy.className = "provider-card-copy";
    const name = document.createElement("strong");
    name.textContent = provider.name;
    const hint = document.createElement("small");
    hint.textContent = `Open results for “${query}”`;
    copy.append(name, hint);

    const arrow = document.createElement("span");
    arrow.className = "provider-arrow";
    arrow.textContent = "↗";
    card.append(icon, copy, arrow);
    results.append(card);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) {
    input.focus();
    return;
  }
  renderSearchLinks(query);
});

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
