'use strict';
// Rainpost Garden — the wiring between the terrace and the player.
// Mouse and keyboard both work: click a bed or use the arrows, 1–3 choose a
// seed, P plants, W waters, H harvests, R refills, Space ends the day.
const get = id => document.getElementById(id);
let garden = newGarden();
let selected = 0;
let seed = 0;
let tool = 'water';
let audio;
let sounding = false;

function chime(action) {
  if (!sounding) return;
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const tones = { plant: [330, 440], water: [523, 392], pick: [392, 523, 659], next: [262, 330], refill: [392, 494] };
    (tones[action] || [440]).forEach((pitch, i) => {
      const start = audio.currentTime + i * 0.065;
      const source = audio.createOscillator();
      const envelope = audio.createGain();
      source.type = action === 'water' ? 'sine' : 'triangle';
      source.frequency.value = pitch;
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.exponentialRampToValueAtTime(0.045, start + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
      source.connect(envelope).connect(audio.destination);
      source.start(start);
      source.stop(start + 0.13);
    });
  } catch {
    sounding = false;
    get('sound').textContent = 'Sound unavailable';
    get('sound').setAttribute('aria-pressed', 'false');
  }
}

function inventoryRow(kind, isSeed) {
  const crop = crops[kind];
  const tag = isSeed ? 'button' : 'div';
  const detail = isSeed
    ? crop.days + ' nights · ' + seasons[crop.season] + ' +' + crop.bonus + ' · ' + crop.soil + ' soil'
    : crop.value + ' points base';
  const count = (isSeed ? garden.seeds : garden.harvest)[kind];
  const action = isSeed ? ' data-seed="' + kind + '" aria-pressed="' + (seed === kind) + '"' : '';
  return '<' + tag + ' class="crop ' + (isSeed ? 'seed' : 'harvest') + '"' + action + '>' + cropIcon(kind)
    + '<span>' + crop.name + '<small>' + detail + '</small></span><strong>' + count + '</strong></' + tag + '>';
}

function render() {
  const focusedSeed = document.activeElement.dataset.seed;
  const season = currentSeason(garden);
  get('scene').innerHTML = renderTerrace(garden);
  get('season').textContent = seasons[season] + ' · Day ' + (garden.day % 6 + 1) + ' of 6';
  get('dates').innerHTML = Array.from({ length: 6 }, (_, i) => {
    const offset = season * 6 + i;
    const state = offset === garden.day ? 'current' : offset < garden.day ? 'past' : '';
    return '<span class="date ' + state + '" title="' + weather[offset] + '">' + (i + 1) + '</span>';
  }).join('');
  get('forecast').textContent = garden.finished ? 'Winter · Season closed' : weather[garden.day] + ' today · '
    + (weather[garden.day + 1] ? weather[garden.day + 1].toLowerCase() + ' tomorrow' : 'winter tomorrow')
    + (season < 2 ? ' · Next season ' + seasons[season + 1] : '');
  get('water').textContent = garden.water + ' / ' + fills + ' · ' + garden.refills + ' refill';
  get('score').textContent = garden.points + ' / ' + target + ' contract points';
  get('goal').value = garden.points;
  get('goal').setAttribute('aria-label', 'Contract progress');
  get('seeds').innerHTML = crops.map((_, i) => inventoryRow(i, true)).join('');
  get('basket').innerHTML = crops.map((_, i) => inventoryRow(i, false)).join('');
  if (focusedSeed !== undefined) get('seeds').querySelector('[data-seed="' + focusedSeed + '"]').focus();
  for (const button of get('plots').children) {
    const i = Number(button.dataset.bed);
    const bed = garden.beds[i];
    button.classList.toggle('selected', i === selected);
    button.setAttribute('aria-pressed', i === selected);
    button.setAttribute('aria-label', 'Bed ' + (i + 1) + ', ' + (bed.kind === null ? 'empty' : crops[bed.kind].name
      + (ripe(bed) ? ', ripe' : ', growth ' + bed.age + ' of ' + bed.need)) + ', moisture ' + bed.wet + ', soil ' + bed.soil);
  }
  for (const [id, mode] of [['plant', 'plant'], ['pour', 'water'], ['pick', 'pick']]) {
    get(id).setAttribute('aria-pressed', mode === tool);
    get(id).disabled = garden.finished;
  }
  for (const id of ['refill', 'next']) get(id).disabled = garden.finished;
  get('next').textContent = garden.finished ? 'Season closed' : garden.day === totalDays - 1 ? 'Close season [Space]' : 'End day [Space]';
  showEnding();
}

// The season ends with a panel over the terrace, not just a line of text:
// the verdict, the final score against the contract, and what came in.
function showEnding() {
  const panel = get('ending');
  if (!garden.finished) {
    panel.hidden = true;
    return;
  }
  const won = garden.points >= target;
  get('ending-title').textContent = won ? 'Contract fulfilled!' : 'Winter has arrived';
  get('ending-score').textContent = garden.points + ' / ' + target + ' contract points';
  get('ending-detail').textContent = won
    ? 'The cove is stocked for winter. ' + garden.harvest.reduce((a, b) => a + b, 0) + ' harvests came in: '
      + crops.map((crop, i) => garden.harvest[i] + ' ' + crop.name).join(', ') + '.'
    : 'The contract needed ' + target + ' points. ' + garden.harvest.reduce((a, b) => a + b, 0) + ' harvests came in — '
      + 'plant in season, mind the soil, and try again.';
  panel.hidden = false;
}

function say(message) {
  get('note').textContent = message;
}

function act(action) {
  const result = action === 'next' ? dusk(garden) : action === 'refill' ? refill(garden) : tend(garden, selected, tool = action, seed);
  if (result.ok) {
    chime(action);
    pulseBed(action);
  }
  render();
  say(result.message);
}

// A quick flash on the bed that was just tended, so every action answers.
function pulseBed(action) {
  const color = { plant: '#e7f79b', water: '#a6fff3', pick: '#ffdc8b' }[action];
  if (color && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    get('plots').children[selected].animate(
      [{ backgroundColor: color + '88' }, { backgroundColor: 'transparent' }], 380);
  }
}

function chooseSeed(kind) {
  seed = kind;
  tool = 'plant';
  render();
  say(crops[kind].name + ' selected. Choose an empty bed and plant.');
}

function selectBed(index) {
  selected = index;
  render();
  const bed = garden.beds[index];
  say(bed.kind === null
    ? bed.soil === 0 ? 'Spent soil · leave it fallow tonight and it recovers.' : 'Empty bed · fallow soil recovers overnight.'
    : crops[bed.kind].name + ' · ' + (ripe(bed) ? 'ready to harvest' : bed.age + ' / ' + bed.need + ' moist nights')
      + (bed.soil === 0 ? ' · spent soil, resting will not help while planted' : ''));
}

for (let i = 0; i < 9; i++) {
  const [x, y] = bedsXY[i];
  const button = document.createElement('button');
  button.className = 'plot';
  button.dataset.bed = i;
  button.style.left = (x - 7) / 9.2 + '%';
  button.style.top = (y - 40) / 5.4 + '%';
  button.style.width = 207 / 9.2 + '%';
  button.style.height = 122 / 5.4 + '%';
  button.addEventListener('click', () => selectBed(i));
  get('plots').append(button);
}
for (const [id, action] of [['plant', 'plant'], ['pour', 'water'], ['pick', 'pick'], ['refill', 'refill'], ['next', 'next']]) {
  get(id).addEventListener('click', () => act(action));
}
get('seeds').addEventListener('click', event => {
  const item = event.target.closest('button');
  if (item) chooseSeed(Number(item.dataset.seed));
});
get('sound').addEventListener('click', () => {
  sounding = !sounding;
  get('sound').textContent = sounding ? 'Sound on' : 'Sound off';
  get('sound').setAttribute('aria-pressed', sounding);
  chime('plant');
});
get('restart').addEventListener('click', () => {
  if (!garden.finished && !window.confirm('Start over from the first day of spring?')) return;
  garden = newGarden();
  selected = 0;
  seed = 0;
  tool = 'water';
  render();
  say('Spring begins. Harvest the ripe Sunroot to get started.');
});
get('again').addEventListener('click', () => {
  garden = newGarden();
  selected = 0;
  seed = 0;
  tool = 'water';
  render();
  say('Spring begins. Harvest the ripe Sunroot to get started.');
});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  const shortcuts = { p: 'plant', w: 'water', h: 'pick', r: 'refill', ' ': 'next', enter: tool };
  const arrow = { arrowleft: -1, arrowright: 1, arrowup: -3, arrowdown: 3 }[key];
  if (arrow !== undefined) {
    event.preventDefault();
    const column = selected % 3;
    const row = Math.floor(selected / 3);
    const next = Math.abs(arrow) === 1 ? row * 3 + (column + arrow + 3) % 3 : (selected + arrow + 9) % 9;
    selectBed(next);
    get('plots').children[selected].focus();
    return;
  }
  if ((key === 'enter' || key === ' ') && event.target.closest('button:not(.plot)')) return;
  if (!shortcuts[key] && !/^[123]$/.test(key)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (shortcuts[key]) act(shortcuts[key]);
  else chooseSeed(Number(key) - 1);
});
render();
say('Spring begins. Harvest the ripe Sunroot to get started.');
