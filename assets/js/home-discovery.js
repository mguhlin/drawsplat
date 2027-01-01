import { getRegistry } from "./tool-registry.js";
import { searchTools } from "./tool-search.js";
import { addRecent, getFavorites, getRecents } from "./tool-preferences.js";
const $ = (selector, root = document) => root.querySelector(selector);
let registry, categoryLookup;
function resultLink(tool, card = false) { const link = document.createElement("a"); link.href = tool.url; link.className = card ? "home-tool-card" : "home-search-result"; if (!tool.guide) link.onclick = () => addRecent(tool.id); const image = document.createElement("img"); image.src = tool.icon; image.alt = ""; const text = document.createElement("div"), name = document.createElement(card ? "h3" : "strong"), description = document.createElement("p"); name.textContent = tool.name; description.textContent = tool.description; text.append(name, description); link.append(image, text); return link; }
function renderShelf(selector, ids) { const section = $(selector), tools = ids.map((id) => registry.tools.find((tool) => tool.id === id)).filter(Boolean).slice(0, 5); section.hidden = !tools.length; $("div", section).replaceChildren(...tools.map((tool) => resultLink(tool))); return tools.length; }
async function init() {
  registry = await getRegistry(); categoryLookup = new Map(registry.categories.map((category) => [category.id, category]));
  const preferred = ["backdropsplat", "concept-map", "splatimage", "graphsplat", "quiz-flashcards", "clipsplat", "videosplat", "markdown-studio"];
  $("#homeFeatured").replaceChildren(...preferred.map((id) => registry.tools.find((tool) => tool.id === id)).filter(Boolean).map((tool) => resultLink(tool, true)));
  const search = $("#homeSearch"), results = $("#homeSearchResults");
  search.placeholder = 'Try “make slides” or “save a file”';
  results.setAttribute('aria-live', 'polite');
  search.oninput = () => { const query = search.value.trim(); if (!query) { results.hidden = true; results.replaceChildren(); return; } const tools = searchTools(registry.tools, query, [], categoryLookup).slice(0, 7); results.replaceChildren(...tools.map((tool) => resultLink(tool))); if (!tools.length) {
      const help = document.createElement('a');
      help.href = '/wiki/';
      help.className = 'home-search-result';
      help.textContent = 'No matching app. Try a shorter task or search Help.';
      results.append(help);
    }
    results.hidden = false; };
  search.onkeydown = (event) => {
    if (!results.hidden && !event.isComposing && event.key === 'Enter') {
      event.preventDefault();
      results.querySelector('a')?.click();
    }
    if (event.key === 'ArrowDown' && !results.hidden) {
      event.preventDefault();
      results.querySelector('a')?.focus();
    }
    if (event.key === "Escape") { search.value = ""; results.hidden = true; } };
  results.onkeydown = event => {
    if (event.key === 'Escape') {
      results.hidden = true;
      search.focus();
    }
  };
  const personalCount = renderShelf("#homeFavorites", getFavorites()) + renderShelf("#homeRecents", getRecents()); $("#yourDrawSplat").hidden = !personalCount;
}
init().catch((error) => console.error(error));
