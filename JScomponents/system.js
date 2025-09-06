// system.js
const fs = require('fs');
const LANG_PATH = 'lang.xml';
function formatDisplayName(id) {
  return id
    .replace(/[_\.]+/g, ' ')
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function appendLangEntry(sectionId, id, text) {
  const raw = fs.readFileSync(LANG_PATH, 'utf8');
  const startTag = `<section id="${sectionId}">`;
  const idx = raw.indexOf(startTag);
  if (idx === -1) return console.error(`❌ Section "${sectionId}" not found.`);
  // find end of opening tag line
  const insertPos = raw.indexOf('\n', idx) + 1;
  const entry = `\t\t<text id="${id}">${text}</text>\n`;
  const updated = raw.slice(0, insertPos)
                  + entry
                  + raw.slice(insertPos);
  fs.writeFileSync(LANG_PATH, updated, 'utf8');
}

// ─── FIXED ORBIT OFFSETS & SEQUENCES ────────────────────────────────────────
const ORBIT_OFFSETS = {
  orbit1: { orbitOffX: -6,  orbitOffY: -7,  offsetX: -54, offsetY: -15 },
  orbit2: { orbitOffX: -8,  orbitOffY: -12, offsetX: -23, offsetY:  -4 },
  orbit3: { orbitOffX: -20, orbitOffY: -23, offsetX:  13, offsetY:  15 },
  orbit4: { orbitOffX:  -25, orbitOffY:   0, offsetX:  63, offsetY:  15 },
  orbit5: { orbitOffX: -24, orbitOffY:    0, offsetX: 115, offsetY:  20 },
};

// For N planets (1–5), the exact orbit IDs to assign in order:
const COUNT_TO_ORBITS = {
  1: ['orbit3'],
  2: ['orbit2','orbit4'],
  3: ['orbit2','orbit4','orbit5'],
  4: ['orbit1','orbit3','orbit4','orbit5'],
  5: ['orbit1','orbit2','orbit3','orbit3','orbit5'],
};

// Supported layers per planet size (shadow always auto‑appended)
const TILE_SUPPORT = {
  '1': [],
  '2': [],
  '3': [],
  '4': ['land','clouds'],
  '5': ['land','clouds','rings'],
  '6': ['land','clouds','rings'],
  '7': ['land','clouds','rings'],
  '8': ['gas','rings'],
  '9': ['gas','rings'],
  '10':['gas','rings'],
};

// Tile variants for each layer
const VARIANTS = {
  land:   ['land1','land2'],
  gas:    ['gas1','gas2'],
  clouds: ['clouds'],
  rings:  ['rings_sm','rings_med','rings_lg'],
};

// Expanded friendly color choices
const LAYER_COLOR_OPTIONS = {
  land:   ['grass','desert','taiga','volcanic','tundra','savanna','mushroom'],
  gas:    ['hydrogen','methane','ammonia','sulfuric','neon','argon','chlorine','co2','crimson','plasma','glacier','obsidian','red_star','o_star'],
  clouds: ['white','storm','sulfur','cumulus','cirrus','acidic'],
  rings:  ['rings_sm','rings_med','rings_lg'],
};

// Color & scale mappings
const COLOR_MAP = {
  // cores
  mercury:'b5a99d',venus:'e5cf9f',earth:'1c4596',mars:'ff6f3c',
  jupiter:'d8c4ac',saturn:'f4e3c1',uranus:'96f0f9',neptune:'3b4cca',pluto:'c09787',
  default:'e0e0e0',

  // land colors
  grass:'78ab46',desert:'ddb76b',taiga:'5d855d',volcanic:'8b3a3a',
  tundra:'ccd9c5',savanna:'e5d29f',mushroom:'c2a280',

  // gas colors
  hydrogen:'f0f7ff',methane:'76d4ff',ammonia:'e0e0ff',sulfuric:'ebe58b',
  neon:'ffd700',argon:'b0c4de',chlorine:'7fff00',crimson:'dc143c',
  plasma:'ff00ff',glacier:'aeefff',co2:'b4c8c8',obsidian:'1c1c1c',

  // star colors (added to gas)
  red_star: 'ff4500',
  o_star: 'ffa500',

  // cloud colors
  storm:'c0c0c0',sulfur:'ebe58b',cumulus:'f0f8ff',
  cirrus:'e6f2ff',acidic:'ccffcc',

  // ring colors
  rings_sm:'3a3a3a',rings_med:'d8d0a2',rings_lg:'e2d4b1'
};


const SCALE_MAP = {
  core:2, land1:2,land2:1.8, clouds:2,
  gas1:1.2,gas2:1.1,
  rings_sm:2,rings_med:2,rings_lg:2
};

// Helpers
function ask(rl, q) {
  return new Promise(res => rl.question(q, a => res(a.trim())));
}
function chooseRandom(arr) {
  return arr[Math.floor(Math.random()*arr.length)];
}

// I/O
function initFile(path) {
  fs.writeFileSync(path, '<?xml version="1.0" encoding="utf-8" ?>\n<data>\n');
}
function writeOut(path, animations, systemBlock) {
  fs.appendFileSync(path, animations.join('\n') + '\n' + systemBlock + '\n</data>\n');
}

// Main
async function run(rl) {
  console.log('🛠️ System XML Generator\n');

  // 1) System info
  const sysId = await ask(rl, 'System ID: ');
  const sysName = formatDisplayName(sysId);
  const sysDesc = await ask(rl, `System description for "${sysId}": `);
  const sysX  = await ask(rl, 'System X: ');
  const sysY  = await ask(rl, 'System Y: ');

  // Append system lang entries
  appendLangEntry('system',       sysId,    sysName);
  appendLangEntry('system.desc',  sysId,    sysDesc);

  const planets = [];
  while (true) {
    const id = await ask(rl, '\nPlanet ID, First planet will be closed to sun(blank to finish): ');
    if (!id) break;

    const planetName = formatDisplayName(id);
    const planetDesc = await ask(rl, `Planet description for "${id}": `);

    // Append planet lang entries
    appendLangEntry('system.planet',      id, planetName);
    appendLangEntry('system.planet',      id+'_orbit', planetName+' Orbit');
    appendLangEntry('system.planet.desc', id, planetDesc);
    const size = await ask(rl, 'Size (1–10): ');
    if (!id || !size) break;

    // 2) Core color & scale
    const coreChoice = await ask(rl,
      'Core options: mercury, venus, earth, mars, jupiter, saturn, uranus, neptune, pluto\n' +
      `Choose core for "${id}": `
    );
    const coreColor = COLOR_MAP[coreChoice] || COLOR_MAP.default;
    const coreScale = SCALE_MAP.core;

    // 3) Extras: Y/N, then color choice, then random tile variant
    const extras = {};
    for (const layer of TILE_SUPPORT[size] || []) {
      const yn = await ask(rl, `Include ${layer}? (Y/N): `);
      if (yn.toLowerCase() === 'y') {
        // 3a) Color prompt
        const opts = LAYER_COLOR_OPTIONS[layer];
        console.log(`${layer} color options:`, opts.join(', '));
        const clr = await ask(rl, `Choose ${layer} color: `);
        const colorHex = COLOR_MAP[clr] || COLOR_MAP.default;

        // 3b) Random tile variant
        const variant = chooseRandom(VARIANTS[layer]);
        extras[layer] = { tile: variant, color: colorHex };
      }
    }

    planets.push({ id, size, coreColor, coreScale, extras });
  }

  // 4) Build <animation> blocks
  const animations = planets.map(p => {
    const lines = [`\t<animation id="${p.id}">`];

    // core
    lines.push(
      `\t\t<append tile="planet${p.size}" animation="single" ` +
      `color="${p.coreColor}" colorScale="${p.coreScale}" />`
    );

    // extras
    for (const layer of TILE_SUPPORT[p.size]||[]) {
      const ex = p.extras[layer];
      if (ex) {
        const sc = SCALE_MAP[ex.tile] || 2;
        let tileName = ex.tile.startsWith('rings_') ? `planet.${ex.tile}` : `planet${p.size}.${ex.tile}`;
        lines.push(
          `\t\t<append tile="${tileName}" animation="single" ` +
          `color="${ex.color}" colorScale="${sc}" />`
        );
      }
    }

    // shadow + frame
    lines.push(
      `\t\t<append tile="planet${p.size}.shadow" animation="single" /><frame visible="false" />`
    );

    lines.push('\t</animation>');
    return lines.join('\n');
  });

  // 5) Single <system> with all <planet>, using fixed orbit lookup
  const N = planets.length;
  if (N < 1 || N > 5) {
    console.error('🚫 Only 1–5 planets are supported.');
    process.exit(1);
  }
  const orbitSeq = COUNT_TO_ORBITS[N];  // e.g. ['orbit1','orbit2',…]
  const planetLines = planets.map((p, i) => {
    const orbitId = orbitSeq[i];
    const offs    = ORBIT_OFFSETS[orbitId];
    return `\t\t<planet id="${p.id}" tile="planet${p.size}" animation="${p.id}"` +
          ` orbit="${orbitId}"` +
          ` orbitOffX="${offs.orbitOffX}" orbitOffY="${offs.orbitOffY}"` +
          ` offsetX="${offs.offsetX}" offsetY="${offs.offsetY}"` +
          ` name="system.planet.${p.id}" />`;
  });
  const systemBlock =
    `\t<system id="${sysId}" bgm="voyage" x="${sysX}" y="${sysY}">\n` +
    planetLines.join('\n') +
    `\n\t</system>`;


  // 6) Write out
  let fp='system.xml', counter=2;
  while(fs.existsSync(fp)){
    fp=`system(${counter}).xml`; counter++;
  }
  initFile(fp);
  writeOut(fp, animations, systemBlock);

  console.log(`\n✅ Generated ${fp}`);
}

module.exports = { run };
