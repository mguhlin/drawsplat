const normalize = (value) => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const words = (value) => normalize(value).split(/\s+/).filter(Boolean);

// Ordinary sentence fragments must not turn a help request into a game.
const filler = new Set('a an the to on in for of my i need want how do can please with and is'.split(' '));

function guidance(q) {
  if (/\b(install|installation|installer|download|update|upgrade)\b/.test(q) &&
      /\b(windows|linux|mac|macos|desktop|computer|splatworks|pc|laptop)\b/.test(q) ||
      /^(install|downloads?|desktop apps?)$/.test(q)) {
    return ['Download desktop apps', '/pages/download.html#desktop-apps',
      'Choose an installer for Windows, Mac or Linux.'];
  }
  if (/\b(save|saving|reopen|recover|restore|lost|find)\b/.test(q) &&
      /\b(file|files|project|projects|work|draft|document)\b/.test(q) ||
      /^(save|saving|reopen|recover)$/.test(q)) {
    return ['Save or reopen your work', '/guides/saving-exporting.html',
      'Keep an editable project, find a saved file or export a copy.'];
  }
  return null;
}

export function scoreTool(tool, query, categoryNames = []) {
  const q = normalize(query);
  if (!q) return query.trim() ? 0 : 1;
  const tokens = words(q).filter(token => !filler.has(token));
  if (!tokens.length) return 0;
  const name = normalize(tool.name), aliases = (tool.aliases || []).map(normalize), keywords = (tool.keywords || []).map(normalize), description = normalize(tool.description), categories = categoryNames.map(normalize);
  let score = 0;
  if (name === q) score += 100;
  if (name.startsWith(q)) score += 80;
  if (aliases.includes(q)) score += 75;
  if (keywords.includes(q)) score += 60;
  if (name.includes(q)) score += 50;
  if (aliases.some((alias) => alias.includes(q) || (alias && (' '+q+' ').includes(' '+alias+' ')))) score += 45;
  if (keywords.some((keyword) => keyword.includes(q) || (keyword && (' '+q+' ').includes(' '+keyword+' ')))) score += 35;
  if (description.includes(q)) score += 20;
  if (categories.some((category) => category.includes(q))) score += 10;
  for (const token of tokens) {
    if (words(name).includes(token)) score += 12;
    if (aliases.some((alias) => words(alias).includes(token))) score += 9;
    if (keywords.some((keyword) => words(keyword).includes(token))) score += 7;
    if (words(description).includes(token)) score += 3;
  }
  return score;
}

export function searchTools(tools, query, categories = [], categoryLookup = new Map()) {
  const guide = !categories.length && guidance(normalize(query));
  if (guide) {
    const [name, url, description] = guide;
    return [{ id: 'task-guide', name, url, description, type: 'Help', guide: true,
      categories: [], icon: '/assets/favicons/drawsplat.svg' }];
  }
  return tools.map((tool, index) => ({ tool, index, score: scoreTool(tool, query, tool.categories.map((id) => categoryLookup.get(id)?.name || id)) }))
    .filter((result) => result.score > 0 && (!categories.length || categories.some((category) => result.tool.categories.includes(category))))
    .sort((a, b) => b.score - a.score || Number(b.tool.featured) - Number(a.tool.featured) || a.index - b.index)
    .map((result) => result.tool);
}
