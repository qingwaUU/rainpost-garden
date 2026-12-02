'use strict';
// Rainpost Garden — simulation rules.
// One season is 18 days (six per season) on nine terrace beds. The player
// plants, waters and harvests three crops; the contract asks for 240 points
// before winter. Water and soil both carry between days, and every crop
// pays best in its own season, so the puzzle is what to plant now and what
// to save the soil for.
const crops = [
  { name: 'Sunroot', days: 3, value: 5, season: 0, bonus: 3, soil: 1, color: '#ffae60', leaf: '#79ab52' },
  { name: 'Ribbon Pea', days: 4, value: 8, season: 1, bonus: 3, soil: 1, color: '#bce491', leaf: '#41986c' },
  { name: 'Moonbeet', days: 4, value: 9, season: 2, bonus: 6, soil: 2, color: '#df9ece', leaf: '#6ab496' },
];
const seasons = ['Spring', 'Summer', 'Autumn'];
const weather = [
  'Clear', 'Rain', 'Breeze', 'Clear', 'Rain', 'Clear',
  'Rain', 'Heat', 'Heat', 'Rain', 'Heat', 'Clear',
  'Breeze', 'Rain', 'Clear', 'Rain', 'Breeze', 'Clear',
];
const totalDays = weather.length;
const fills = 5;
const target = 240;

// A crop takes one extra moist night when it grows outside its own season,
// so a Sunroot sown in autumn is slow and a Moonbeet sown in spring is too.
function nightsNeeded(kind, seasonNow) {
  const crop = crops[kind];
  return crop.days + (crop.season === seasonNow ? 0 : 1);
}

function seasonBonusOf(kind, seasonNow) {
  const crop = crops[kind];
  return crop.season === seasonNow ? crop.bonus : 0;
}

function newGarden() {
  // Opening beds: one ripe Sunroot to harvest on day one, the rest mid-growth.
  const starters = [[0, 3], [1, 1], [2, 2], null, [0, 1], null, [1, 3], [2, 1], null];
  return {
    day: 0, points: 0, water: fills, refills: 1,
    seeds: [5, 4, 4], harvest: [0, 0, 0], finished: false,
    beds: starters.map((crop, index) => ({
      kind: crop ? crop[0] : null,
      age: crop ? crop[1] : 0,
      need: crop ? nightsNeeded(crop[0], 0) : 0,
      wet: index % 3 === 1 ? 1 : 0,
      soil: index % 4 === 0 ? 3 : 2,
    })),
  };
}

function currentSeason(garden) {
  return Math.min(2, Math.floor(garden.day / 6));
}

function ripe(bed) {
  return bed.kind !== null && bed.age >= bed.need;
}

function tend(garden, index, tool, seed) {
  if (garden.finished) return { message: 'The season is closed.' };
  const bed = garden.beds[index];
  if (tool === 'plant') {
    if (bed.kind !== null) return { message: 'This bed is occupied. Choose an empty bed.' };
    if (bed.soil === 0) return { message: 'This soil is spent. Leave the bed fallow a night to recover.' };
    if (!garden.seeds[seed]) return { message: 'That seed pouch is empty. Harvest to restock.' };
    garden.seeds[seed]--;
    bed.kind = seed;
    bed.age = 0;
    bed.need = nightsNeeded(seed, currentSeason(garden));
    return { ok: true, message: crops[seed].name + ' planted. Keep the soil moist.' };
  }
  if (tool === 'water') {
    if (bed.kind === null) return { message: 'Nothing grows here yet. Plant a seed first.' };
    if (ripe(bed)) return { message: 'Already ripe — harvest it instead of watering.' };
    if (bed.wet === 2) return { message: 'This bed is fully watered.' };
    if (!garden.water) return { message: 'The can is empty. Refill at the cistern.' };
    garden.water--;
    bed.wet = Math.min(2, bed.wet + 1);
    return { ok: true, message: 'Watered. Moisture carries into tomorrow.' };
  }
  if (!ripe(bed)) return { message: 'Choose a bed marked Ripe to harvest.' };
  const kind = bed.kind;
  const crop = crops[kind];
  const bonus = seasonBonusOf(kind, currentSeason(garden));
  garden.harvest[kind]++;
  garden.seeds[kind] += bonus ? 2 : 1;
  garden.points += crop.value + bonus;
  bed.kind = null;
  bed.age = 0;
  bed.need = 0;
  bed.soil = Math.max(0, Math.min(3, bed.soil - crop.soil));
  return { ok: true, message: crop.name + ' shipped for ' + (crop.value + bonus) + ' points · ' + (bonus ? 2 : 1) + ' seed' + (bonus ? 's' : '') + ' returned.' };
}

function refill(garden) {
  if (garden.finished) return { message: 'The season is closed.' };
  if (garden.water === fills) return { message: 'The watering can is already full.' };
  if (!garden.refills) return { message: 'Today’s cistern refill has been used.' };
  garden.water = fills;
  garden.refills--;
  return { ok: true, message: 'Cistern refill used. Five pours ready.' };
}

function dusk(garden) {
  if (garden.finished) return { message: 'The season is closed.' };
  if (garden.day === totalDays - 1) {
    garden.finished = true;
    return { ok: true, message: garden.points >= target
      ? 'Contract fulfilled! The cove is stocked for winter.'
      : 'Winter has arrived. The contract needed ' + target + ' points.' };
  }
  let growing = 0;
  const rain = weather[garden.day] === 'Rain';
  const heat = weather[garden.day] === 'Heat';
  for (const bed of garden.beds) {
    if (rain) bed.wet = 2;
    if (bed.kind === null) {
      // A fallow bed rests and its soil recovers overnight.
      bed.soil = Math.min(3, bed.soil + 1);
    } else if (!ripe(bed) && bed.wet > 0 && bed.soil > 0) {
      bed.age++;
      growing++;
    }
    bed.wet = Math.max(0, bed.wet - (heat ? 2 : 1));
  }
  garden.day++;
  garden.water = fills;
  garden.refills = 1;
  return { ok: true, message: (rain ? 'Rain soaked every bed. ' : '') + (growing ? growing + ' crops advanced.' : 'No crops advanced.') };
}
