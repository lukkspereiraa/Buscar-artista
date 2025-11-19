const form = document.querySelector("#search-form");
const input = document.querySelector("#artist-input");
const resultsContainer = document.querySelector("#results");
const statusElement = document.querySelector("#status");
const favoritesContainer = document.querySelector("#favorites-list");
const tabSearch = document.querySelector("#tab-search");
const tabFavorites = document.querySelector("#tab-favorites");
const viewSearch = document.querySelector("#view-search");
const viewFavorites = document.querySelector("#view-favorites");

export function onSearchSubmit(callback) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const term = input.value.trim();
    callback(term);
  });
}

export function onTabChange(callback) {
  tabSearch.addEventListener("click", () => {
    tabSearch.classList.add("active");
    tabFavorites.classList.remove("active");
    viewSearch.style.display = "block";
    viewFavorites.style.display = "none";
    callback("search");
  });

  tabFavorites.addEventListener("click", () => {
    tabFavorites.classList.add("active");
    tabSearch.classList.remove("active");
    viewFavorites.style.display = "block";
    viewSearch.style.display = "none";
    callback("favorites");
  });
}

export function showLoading() {
  statusElement.textContent = "Buscando artistas...";
  resultsContainer.innerHTML = "";
}

export function showError(message) {
  statusElement.textContent = message;
  resultsContainer.innerHTML = "";
}

export function showEmpty() {
  statusElement.textContent = "Nenhum artista encontrado.";
  resultsContainer.innerHTML = "";
}

function createArtistCard(artist, isFavorited, onToggleFavorite) {
  const card = document.createElement("article");
  card.classList.add("artist-card");

  const thumb = document.createElement("img");
  thumb.classList.add("artist-thumb");
  thumb.alt = `Foto de ${artist.name}`;
  thumb.src =
    artist.thumb ||
    "https://via.placeholder.com/150x150?text=Sem+imagem";

  const name = document.createElement("h2");
  name.textContent = artist.name;

  const meta = document.createElement("p");
  meta.classList.add("artist-meta");
  const year = artist.formedYear ? `Desde ${artist.formedYear}` : "Ano não informado";
  const style = artist.style || "Estilo não informado";
  const genre = artist.genre || "Gênero não informado";
  meta.textContent = `${year} • ${style} • ${genre}`;

  const bio = document.createElement("p");
  bio.classList.add("artist-bio");

  const bioText =
    artist.bioPT ||
    artist.bioEN ||
    "Biografia não disponível neste idioma.";

  const shortBio =
    bioText.length > 300 ? bioText.slice(0, 300) + "..." : bioText;
  bio.textContent = shortBio;

  const favBtn = document.createElement("button");
  favBtn.classList.add("btn-favorite");
  favBtn.textContent = isFavorited ? "Remover dos Favoritos" : "Adicionar aos Favoritos";
  if (isFavorited) favBtn.classList.add("favorited");

  favBtn.addEventListener("click", () => {
    onToggleFavorite(artist);
    const newStatus = !isFavorited;
    // O próprio callback irá re-renderizar se necessário, mas aqui atualizamos o botão visualmente
    // caso a re-renderização não seja total (embora em 'renderArtists' e 'renderFavorites' seja).
    // Para simplificar, vamos confiar na re-renderização externa ou apenas alternar a classe aqui
    // se quisermos feedback instantâneo sem re-renderizar tudo.
    // Mas a melhor prática é deixar o main.js decidir o que fazer.
  });

  card.appendChild(thumb);
  card.appendChild(name);
  card.appendChild(meta);
  card.appendChild(bio);
  card.appendChild(favBtn);

  return card;
}

export function renderArtists(artists, favoritesIds, onToggleFavorite) {
  statusElement.textContent = `Encontrados ${artists.length} artista(s).`;
  resultsContainer.innerHTML = "";

  artists.forEach((artist) => {
    const isFavorited = favoritesIds.includes(artist.id);
    const card = createArtistCard(artist, isFavorited, onToggleFavorite);
    resultsContainer.appendChild(card);
  });
}

export function renderFavorites(artists, onToggleFavorite) {
  favoritesContainer.innerHTML = "";

  if (artists.length === 0) {
    favoritesContainer.textContent = "Você ainda não tem favoritos.";
    return;
  }

  artists.forEach((artist) => {
    // Na lista de favoritos, o item com certeza é favoritado
    const card = createArtistCard(artist, true, onToggleFavorite);
    favoritesContainer.appendChild(card);
  });
}