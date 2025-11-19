import "./style.css";
import { searchArtists } from "./api.js";
import {
  onSearchSubmit,
  showLoading,
  showError,
  showEmpty,
  renderArtists,
  onTabChange,
  renderFavorites,
} from "./ui.js";

// Estado da aplicação
const state = {
  currentSearchTerm: "",
  lastSearchResults: [],
  favorites: JSON.parse(localStorage.getItem("favorites")) || [],
};

// Salva favoritos no LocalStorage
function saveFavorites() {
  localStorage.setItem("favorites", JSON.stringify(state.favorites));
}

// Adiciona ou remove dos favoritos
function toggleFavorite(artist) {
  const index = state.favorites.findIndex((fav) => fav.id === artist.id);

  if (index !== -1) {
    // Remove
    state.favorites.splice(index, 1);
  } else {
    // Adiciona
    state.favorites.push(artist);
  }

  saveFavorites();

  // Atualiza a visualização atual
  updateView();
}

function updateView() {
  // Se estivermos na busca e houver resultados, re-renderiza para atualizar os botões
  if (state.lastSearchResults.length > 0) {
    const favIds = state.favorites.map((f) => f.id);
    renderArtists(state.lastSearchResults, favIds, toggleFavorite);
  }

  // Sempre atualiza a lista de favoritos (embora só seja visível se a aba estiver ativa)
  renderFavorites(state.favorites, toggleFavorite);
}

async function handleSearch(term) {
  if (!term) {
    showError("Digite o nome de um artista para buscar.");
    return;
  }

  state.currentSearchTerm = term;

  try {
    showLoading();
    const artists = await searchArtists(term);

    if (artists.length === 0) {
      showEmpty();
      state.lastSearchResults = [];
    } else {
      state.lastSearchResults = artists;
      const favIds = state.favorites.map((f) => f.id);
      renderArtists(artists, favIds, toggleFavorite);
    }
  } catch (error) {
    console.error(error);
    showError("Ocorreu um erro ao buscar os artistas. Tente novamente.");
    state.lastSearchResults = [];
  }
}

function handleTabChange(tab) {
  if (tab === "favorites") {
    renderFavorites(state.favorites, toggleFavorite);
  } else {
    // Se voltar para a busca, garante que a lista está atualizada (ex: se removeu um favorito na outra aba)
    if (state.lastSearchResults.length > 0) {
      const favIds = state.favorites.map((f) => f.id);
      renderArtists(state.lastSearchResults, favIds, toggleFavorite);
    }
  }
}

// Inicialização
onSearchSubmit(handleSearch);
onTabChange(handleTabChange);

// Renderiza favoritos iniciais (caso comece na aba ou apenas para deixar pronto)
renderFavorites(state.favorites, toggleFavorite);