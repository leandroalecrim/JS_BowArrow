// The languages of the game. All words are in js/texts/, one file per language; nothing else should hold a text the player reads.
// The game opens in the first language of the browser it has, or in English, until the player picks one in Options.
const LANGUAGES = ['en', 'pt', 'es'];
const TEXTS = {};
let language = readLanguage();

function readLanguage() {
  const saved = readStored(LANGUAGE_KEY);
  if (LANGUAGES.includes(saved)) return saved;
  const { languages, language: first } = window.navigator ?? {};
  return [...(languages ?? []), first ?? '']
    .map(tag => tag.toLowerCase().split('-')[0])
    .find(code => LANGUAGES.includes(code)) ?? 'en';
}
// The words of a key. values fill the {names} in them.
function tr(key, values = {}) {
  return TEXTS[language].ui[key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}
const levelText = level => TEXTS[language].levels[level.id];
const shotText = (scene, shot) => TEXTS[language].scenes[scene][shot];

// Fixed words of the page: data-text, data-title and data-label name the key of a text, a tooltip and an accessible name.
function translatePage() {
  if (document.documentElement) document.documentElement.lang = TEXTS[language].tag;
  document.querySelectorAll('[data-text]').forEach(element => { element.textContent = tr(element.dataset.text); });
  document.querySelectorAll('[data-title]').forEach(element => { element.title = tr(element.dataset.title); });
  document.querySelectorAll('[data-label]').forEach(element => element.setAttribute('aria-label', tr(element.dataset.label)));
}
function nextLanguage() {
  language = LANGUAGES[(LANGUAGES.indexOf(language) + 1) % LANGUAGES.length];
  writeStored(LANGUAGE_KEY, language);
  updateLanguage();
}
