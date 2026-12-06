const games = {
  zelda: ['The Legend of Zelda', 'nes', 'Legend of Zelda, The (Europe)', 1986, '8% 29% 42% 13%', '#b78b3b'],
  mario3: ['Super Mario Bros. 3', 'nes', 'Super Mario Bros. 3 (Europe)', 1988, '32% 5% 10% 12%', '#cdae27'],
  mega: ['Mega Man 2', 'nes', 'Mega Man 2 (Europe)', 1988, '9% 9% 40% 15%', '#2a376b'],
  castle: ['Castlevania', 'nes', 'Castlevania (Europe)', 1986, '22% 12% 18% 9%', '#483b50'],
  kirby: ['Kirby’s Adventure', 'nes', "Kirby's Adventure (Europe)", 1993, '32% 6% 14% 6%', '#a23764'],
  ninja: ['Ninja Gaiden', 'nes', 'Ninja Gaiden (USA)', 1988, '22% 5% 13% 7%', '#963b2e'],
  ducks: ['DuckTales', 'nes', 'DuckTales (Europe)', 1989, '34% 4% 12% 13%', '#494898'],
  excite: ['Excitebike', 'nes', 'Excitebike (Europe)', 1984, '0% 6% 53% 8%', '#315b88'],
  metroid: ['Metroid', 'nes', 'Metroid (Europe)', 1986, '3% 5% 53% 4%', '#424a4d'],
  contra: ['Contra', 'nes', 'Contra (USA)', 1987, '35% 4% 5% 4%', '#78603e'],
  punch: ['Punch-Out!!', 'nes', 'Punch-Out!! (Europe)', 1987, '29% 5% 16% 5%', '#902f34'],
  super: ['Super Metroid', 'snes', 'Super Metroid (Europe) (En,Fr,De)', 1994, '12% 3% 24% 21%', '#76251c'],
  world: ['Super Mario World', 'snes', 'Super Mario World (Europe) (Rev 1)', 1990, '5% 22% 15% 2%', '#39798e'],
  kong: ['Donkey Kong Country', 'snes', 'Donkey Kong Country (Europe) (En,Fr,De) (Rev 1)', 1994, '18% 12% 17% 2%', '#624b27'],
  castlevania: ['Super Castlevania IV', 'snes', 'Super Castlevania IV (Europe)', 1991, '4% 4% 22% 21%', '#3e4b54'],
  link: ['A Link to the Past', 'snes', 'Legend of Zelda, The - A Link to the Past (Europe)', 1991, '3% 2% 20% 27%', '#736324'],
  zero: ['F-Zero', 'snes', 'F-Zero (Europe)', 1990, '7% 3% 22% 26%', '#385b82'],
  kart: ['Super Mario Kart', 'snes', 'Super Mario Kart (Europe)', 1992, '2% 11% 22% 23%', '#36738e'],
  chrono: ['Chrono Trigger', 'snes', 'Chrono Trigger (USA)', 1995, '4% 25% 19% 0%', '#696280'],
  earth: ['EarthBound', 'snes', 'EarthBound (USA)', 1994, '5% 10% 9% 0%', '#8a4866'],
  star: ['Starwing', 'snes', 'Starwing (Europe) (Rev 1)', 1993, '3% 4% 5% 7%', '#40324f'],
  mana: ['Secret of Mana', 'snes', 'Secret of Mana (Europe) (Rev 1)', 1993, '4% 19% 22% 0%', '#3d5329'],
  pilot: ['Pilotwings', 'snes', 'Pilotwings (Europe)', 1990, '5% 0% 23% 24%', '#5990a7'],
  gear: ['Top Gear', 'snes', 'Top Gear (Europe)', 1992, '28% 1% 25% 20%', '#383a49'],
  rock: ['Rock n’ Roll Racing', 'snes', "Rock n' Roll Racing (Europe)", 1993, '12% 9% 22% 12%', '#49394e'],
  street: ['Street Fighter II', 'snes', 'Street Fighter II (Europe)', 1992, '12% 4% 20% 9%', '#7e5232'],
  yoshi: ['Yoshi’s Island', 'snes', "Super Mario World 2 - Yoshi's Island (Europe) (En,Fr,De) (Rev 1)", 1995, '3% 8% 6% 9%', '#65783e']
};

const details = {
  super: 'Return to planet Zebes as Samus Aran and explore a labyrinth of caverns, ruins and abandoned research stations.',
  castlevania: 'Guide Simon Belmont through Dracula’s castle with a whip, a few sub-weapons and a very good soundtrack.',
  chrono: 'A trip to the fair sends Crono and his friends time-hopping through kingdoms, wastelands and a forgotten past.',
  zelda: 'Explore the original Hyrule, find hidden rooms and piece together the Triforce of Wisdom.',
  zero: 'Race hovercraft through Mute City and beyond in Nintendo’s futuristic launch title.',
  world: 'Take Mario and Yoshi across Dinosaur Land, from Donut Plains to Bowser’s castle.',
};

const platformNames = { nes: 'Nintendo', snes: 'Super Nintendo' };
const designs = [
  ['marquee', 'Marquee'],
  ['double-feature', 'Double feature'],
  ['cover-room', 'Cover room'],
  ['channel-guide', 'Channel guide'],
  ['library-wall', 'Library wall'],
  ['blue-cover-room', 'Cover room in blue']
];
const firstNintendo = ['mario3', 'mega', 'castle', 'kirby', 'ninja', 'ducks', 'contra'];
const firstSuperNintendo = ['world', 'kong', 'link', 'kart', 'chrono', 'zero'];
const params = new URLSearchParams(location.search);
const app = document.querySelector('#app');
const catalog = document.querySelector('#catalog');
const search = document.querySelector('#search');
const dialog = document.querySelector('#details');
const options = document.querySelector('#design-options');
const brand = document.querySelector('#brand');
const brandName = document.querySelector('#brand-name');
let design = designs.find(([id]) => id === params.get('design'))?.[0] ?? designs[0][0];
let platform = 'all';
if (params.has('export')) document.body.classList.add('export');

const imageBase = '../../roms';
const appBase = 'http://localhost:3000';
const markup = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function metadata(id) {
  const [, system, , year] = games[id];
  return `${platformNames[system]} <span aria-hidden="true">·</span> ${year}`;
}

function playLink(id) {
  const [, system, file] = games[id];
  const extension = system === 'nes' ? '.nes' : '.sfc';
  return `${appBase}/play/${system}/${encodeURIComponent(file + extension)}`;
}

function artwork(id, full = false) {
  const [, system, file, , crop, background] = games[id];
  const source = `${imageBase}/${system}/${encodeURIComponent(file)}.png`;
  return `<span class="art${full ? ' full-cover' : ''}" style="--crop:inset(${crop});--art-background:${background}" aria-hidden="true"><img src="${markup(source)}" alt="" draggable="false"></span>`;
}

function play(id) {
  return `<a class="play" href="${playLink(id)}"><span class="triangle" aria-hidden="true"></span>Play game</a>`;
}

function tile(id, full = false) {
  return `
    <button class="tile" type="button" data-game="${id}">
      ${artwork(id, full)}
      <span class="tile-text"><strong>${markup(games[id][0])}</strong><small>${metadata(id)}</small></span>
    </button>`;
}

function shelf(title, ids, { system, full = false } = {}) {
  return `
    <section class="shelf${full ? ' portrait-shelf' : ''}">
      <div class="shelf-heading">
        <h2>${title}</h2>
        ${system ? `<button class="browse-link" type="button" data-browse="${system}">View all <i class="chevron"></i></button>` : ''}
      </div>
      <div class="tiles">${ids.map((id) => tile(id, full)).join('')}</div>
    </section>`;
}

function feature(id, label, titleTag = 'h1') {
  return `
    <section class="feature">
      <div class="feature-copy">
        <p class="feature-label">${label}</p>
        <${titleTag}>${markup(games[id][0])}</${titleTag}>
        <p class="feature-meta">${metadata(id)}</p>
        <p class="synopsis">${details[id]}</p>
        <div class="actions">
          ${play(id)}
          <button type="button" class="secondary" data-game="${id}">Game details</button>
        </div>
      </div>
      ${artwork(id)}
    </section>`;
}

function doubleCard(id) {
  return `
    <article class="double-card" data-feature="${id}">
      <button type="button" class="double-art" data-game="${id}" aria-label="View ${markup(games[id][0])} details">${artwork(id)}</button>
      <div class="double-caption">
        <div><h2>${markup(games[id][0])}</h2><p>${metadata(id)}</p></div>
        <a class="round-play" href="${playLink(id)}" aria-label="Play ${markup(games[id][0])}"><span class="triangle" aria-hidden="true"></span></a>
      </div>
    </article>`;
}

const home = {
  marquee: () => `
    ${feature('super', 'Featured game')}
    <div class="shelves">
      ${shelf('Super Nintendo', firstSuperNintendo, { system: 'snes' })}
      ${shelf('Nintendo', firstNintendo.slice(0, 6), { system: 'nes' })}
    </div>`,
  'double-feature': () => `
    <section class="double">
      <div class="shelf-heading"><h1>Featured games</h1></div>
      <div class="double-grid">${doubleCard('castlevania')}${doubleCard('chrono')}</div>
    </section>
    <div class="shelves">
      ${shelf('Super Nintendo', ['super', 'earth', 'mana', 'world', 'street', 'kong'], { system: 'snes' })}
      ${shelf('Nintendo', firstNintendo.slice(0, 6), { system: 'nes' })}
    </div>`,
  'cover-room': () => `
    <section class="collector">
      <div class="feature-copy">
        <p class="feature-label">Featured on Nintendo</p>
        <h1>The Legend<br>of Zelda</h1>
        <p class="feature-meta">${metadata('zelda')}</p>
        <p class="synopsis">${details.zelda}</p>
        <div class="actions">${play('zelda')}<button class="secondary" type="button" data-game="zelda">Game details</button></div>
      </div>
      <div class="cover-fan" aria-hidden="true">
        ${artwork('excite', true)}${artwork('kirby', true)}${artwork('zelda', true)}
      </div>
    </section>
    <div class="shelves">
      ${shelf('Nintendo', firstNintendo, { system: 'nes', full: true })}
      ${shelf('Super Nintendo', firstSuperNintendo, { system: 'snes' })}
    </div>`,
  'channel-guide': () => `
    <div class="guide-head"><h1>Browse</h1></div>
    ${feature('zero', 'Featured game', 'h2')}
    <div class="shelves">
      ${shelf('Racing games', ['kart', 'gear', 'excite', 'rock'])}
      ${shelf('Super Nintendo', ['street', 'star', 'world', 'kong'], { system: 'snes' })}
      ${shelf('Nintendo', firstNintendo.slice(0, 4), { system: 'nes' })}
    </div>`,
  'library-wall': () => `
    <section class="wall">
      <header class="wall-heading">
        <h1>Game library</h1>
        <div class="quick-filters">
          <button type="button" data-browse="nes">Nintendo <i class="chevron"></i></button>
          <button type="button" data-browse="snes">Super Nintendo <i class="chevron"></i></button>
        </div>
      </header>
      <div class="wall-grid">${['world', 'earth', 'street', 'yoshi', 'star'].map((id) => tile(id)).join('')}</div>
    </section>
    <div class="shelves">
      ${shelf('Adventure games', ['link', 'zelda', 'mana', 'super', 'kirby', 'chrono'])}
      ${shelf('Nintendo', firstNintendo.slice(0, 6), { system: 'nes' })}
    </div>`
};

function render() {
  const blueCoverRoom = design === 'blue-cover-room';
  const layout = blueCoverRoom ? 'cover-room' : design;
  const name = blueCoverRoom ? 'Retro console games' : 'After hours';
  app.dataset.design = layout;
  app.dataset.theme = blueCoverRoom ? 'channel-guide' : design;
  brandName.textContent = name;
  brand.hidden = design === 'cover-room';
  document.title = `${name} · Design prototypes`;
  const query = search.value.toLowerCase().trim();

  for (const button of options.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.design === design));
  }
  for (const button of app.querySelectorAll('[data-platform]')) {
    button.setAttribute('aria-pressed', String(button.dataset.platform === platform));
  }

  if (!query && platform === 'all') {
    catalog.innerHTML = home[layout]();
    return;
  }

  const matches = Object.keys(games).filter((id) => {
    const [title, system] = games[id];
    return (platform === 'all' || system === platform) && title.toLowerCase().includes(query);
  }).sort((a, b) => games[a][0].localeCompare(games[b][0]));
  const heading = query ? 'Search results' : platformNames[platform];
  catalog.innerHTML = `
    <section class="results">
      <h1>${heading}</h1>
      <p class="result-count" role="status">${matches.length} ${matches.length === 1 ? 'game' : 'games'}</p>
      ${matches.length
        ? `<div class="tiles">${matches.map((id) => tile(id)).join('')}</div>`
        : '<p>No games match your search.</p>'}
    </section>`;
}

function browse(system) {
  platform = system;
  search.value = '';
  render();
  window.scrollTo(0, 0);
}

options.innerHTML = designs.map(([id, name]) =>
  `<button type="button" data-design="${id}">${name}</button>`
).join('');
options.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  design = button.dataset.design;
  const url = new URL(location.href);
  url.searchParams.set('design', design);
  history.replaceState(null, '', url);
  browse('all');
});
app.querySelector('.library-nav').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) browse(button.dataset.platform);
});
brand.addEventListener('click', (event) => {
  event.preventDefault();
  browse('all');
});
search.addEventListener('input', render);
catalog.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.browse) {
    browse(button.dataset.browse);
    catalog.querySelector('h1')?.setAttribute('tabindex', '-1');
    catalog.querySelector('h1')?.focus({ preventScroll: true });
    return;
  }
  const id = button.dataset.game;
  if (id) {
    dialog.querySelector('#detail-content').innerHTML = `
      ${artwork(id, games[id][1] === 'nes')}
      <div class="detail-copy">
        <h2 id="detail-title">${markup(games[id][0])}</h2>
        <p class="feature-meta">${metadata(id)}</p>
        ${details[id] ? `<p class="synopsis">${details[id]}</p>` : ''}
        ${play(id)}
      </div>`;
    dialog.showModal();
  }
});
render();
