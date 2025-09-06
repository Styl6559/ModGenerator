// planet.js
const fs = require('fs');

// Helper to prompt
function ask(rl, q) {
  return new Promise(res => rl.question(q, a => res(a.trim())));
}

// Convert hex → HSL and back so we can tweak lightness
function hexToHSL(hex) {
  hex = hex.replace(/^#/, '');
  let r = parseInt(hex.substr(0,2),16)/255,
      g = parseInt(hex.substr(2,2),16)/255,
      b = parseInt(hex.substr(4,2),16)/255;
  const max = Math.max(r,g,b), min = Math.min(r,g,b);
  let h=0, s=0, l=(max+min)/2;
  if (max !== min) {
    const d = max-min;
    s = l>0.5 ? d/(2-max-min) : d/(max+min);
    switch(max) {
      case r: h = ((g-b)/d + (g<b?6:0)); break;
      case g: h = ((b-r)/d + 2);          break;
      case b: h = ((r-g)/d + 4);          break;
    }
    h /= 6;
  }
  return [h*360, s*100, l*100];
}
function hslToHex(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  function hue2rgb(p,q,t){
    if(t<0) t+=1;
    if(t>1) t-=1;
    if(t<1/6) return p+(q-p)*6*t;
    if(t<1/2) return q;
    if(t<2/3) return p+(q-p)*(2/3-t)*6;
    return p;
  }
  let r,g,b;
  if(s===0) r=g=b=l;
  else {
    const q = l<0.5 ? l*(1+s) : l+s-l*s;
    const p = 2*l-q;
    r = hue2rgb(p,q,h+1/3);
    g = hue2rgb(p,q,h);
    b = hue2rgb(p,q,h-1/3);
  }
  const toHex = x => Math.round(x*255).toString(16).padStart(2,'0');
  return toHex(r)+toHex(g)+toHex(b);
}
function adjustColorHSL(hex, delta) {
  let [h,s,l] = hexToHSL(hex);
  l = Math.min(100, Math.max(0, l + delta));
  return hslToHex(h,s,l);
}

// Map size choice → orbit width/height
const SIZE_MAP = {
  '1': { width:128,  height:32  },
  '2': { width:192,  height:48  },
  '3': { width:256,  height:64  }, // default
  '4': { width:512,  height:64  },
  '5': { width:1024, height:96  },
  '6': { width:1536, height:128 }
};

// Friendly gas‐giant tints
const GAS_TINTS = {
  hydrogen: 'f0f7ff',
  methane:  '76d4ff',
  ammonia:  'e0e0ff',
  sulfuric: 'ebe58b',
  neon:     'ffd700',
  argon:    'b0c4de',
  chlorine: '7fff00',
  crimson:  'dc143c',   // deep red
  plasma:   'ff00ff',   // sci‑fi magenta
  glacier:  'aeefff',   // icy light blue
  obsidian: '1c1c1c'    // deep black‑gray
};

async function run(rl) {
  console.log('🛠️ Planet XML Generator\n');

  // Start XML
  let xml = '<?xml version="1.0" encoding="utf-8" ?>\n<data>\n';

  while (true) {
    const name = await ask(rl, 'Enter planet name (type "skip" or "done" to finish): ');
    if (name.toLowerCase() === 'skip' || name.toLowerCase() === 'done') break;

    const type = await ask(rl, 'Type (barren, habitable, gas): ')
                       .then(s => s.trim().toLowerCase());

    const sizeKey = await ask(rl, 'Orbit Size (1–6, default=3): ');
    const size = SIZE_MAP[sizeKey] || SIZE_MAP['3'];

    const tidally = await ask(rl, 'Tidally locked? (Y/N): ')
                         .then(s => s.toLowerCase().startsWith('y'));

    let distress = '';
    if (type === 'habitable') {
      const d = await ask(rl, 'Enable distress calls? (Y/N): ');
      if (d.toLowerCase().startsWith('y')) distress = ' distress="true"';
    }

    // Build parallaxBlock depending on planet type
    let parallaxBlock = '';

    // ----- GAS‑GIANT PARALLAX -----
    if (type === 'gas giant' || type === 'gas') {
      console.log('Gas tint options:', Object.keys(GAS_TINTS).join(', '));
      const choice = await ask(rl, 'Choose base tint: ');
      const baseHex = GAS_TINTS[choice] || GAS_TINTS.hydrogen;
      // brighten/darken by ±15%
      const bright = adjustColorHSL(baseHex, +15);
      const dark   = adjustColorHSL(baseHex, -15);

      parallaxBlock += `  <animation id="${name}.base" count="3" length="15" color="${baseHex}" />\n`;
      parallaxBlock += `  <parallax id="${name}.orbit" mapBG="0" skyColor="0">\n`;
      parallaxBlock += `    <layer p="0" glow="true" max_depth="10000"><tile sheet="{mod:full_version}/space/night_bg.png" x="0" y="0" /></layer>\n`;

      // Ask for sun rise/set (defaults 5 and 20)
      const sunRise = await ask(rl, 'Sun rise time (default 5): ') || '5';
      const sunSet  = await ask(rl, 'Sun set time (default 20): ') || '20';
      const binarySun = await ask(rl, 'Enable binary sun? (Y/N): ')
                            .then(s => s.toLowerCase().startsWith('y'));

      // Ask which moons to include (comma‐separated)
      console.log('Moon options: moon1, moon2, deimos, phobos, earth_moon');
      const moonsInput = await ask(rl, 'Choose moons (comma‑separated, or leave blank for none): ');
      const chosenMoons = moonsInput
        .split(',')
        .map(m => m.trim())
        .filter(m => ['moon1','moon2','deimos','phobos','earth_moon'].includes(m));

      parallaxBlock += `    <layer p="0" glow="true" max_depth="10000">\n`;
      if (binarySun) {
        const sun2Rise = await ask(rl, 'Second sun rise time (default 9): ') || '9';
        const sun2Set  = await ask(rl, 'Second sun set time (default 18): ') || '18';

        parallaxBlock += `      <tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;
        parallaxBlock += `      <tile id="sun" animation="sun.colony" fps="5" rise="${sun2Rise}" set="${sun2Set}" dir="right" pathHeight="96" pathTop="-16" sun="false" />\n`;
      } else {
        parallaxBlock += `      <tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;
      }
      for (const m of chosenMoons) {
        switch (m) {
          case 'moon1':
            parallaxBlock += `      <tile id="start_moon1" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'moon2':
            parallaxBlock += `      <tile id="start_moon2" rise="22" set="4" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'deimos':
            parallaxBlock += `      <tile id="mars.deimos" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'phobos':
            parallaxBlock += `      <tile id="mars.phobos" rise="20" set="23" dir="right" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'earth_moon':
            parallaxBlock += `      <tile id="earth_moon" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
        }
      }
      parallaxBlock += `    </layer>\n`;

      parallaxBlock += `    <layer p="0" py="0.0125" max_depth="10000"><tile id="start.gas.base" animation="${name}.base" offsetY="22" /></layer>\n`;
      parallaxBlock += `    <layer p="0" py="0.0125" scroll="0.015625" max_depth="10000" color="${bright}"><tile sheet="{mod:full_version}/space/gas.1" x="0" dy="22" /></layer>\n`;
      parallaxBlock += `    <layer p="0" py="0.0125" scroll="0.03125"  max_depth="10000" color="${baseHex}"><tile sheet="{mod:full_version}/space/gas.1" x="1" dy="22" /></layer>\n`;
      parallaxBlock += `    <layer p="0" py="0.0125" scroll="0.0625"  max_depth="10000" color="${dark}"><tile sheet="{mod:full_version}/space/gas.1" x="2" dy="22" /></layer>\n`;
      parallaxBlock += `    <layer type="back" />\n`;
      parallaxBlock += `  </parallax>\n`;
    }

    // ----- HABITABLE PARALLAX -----
    else if (type === 'habitable') {
      parallaxBlock += `  <parallax id="${name}.orbit" mapBG="0" skyColor="0">\n`;
      parallaxBlock += `    <layer p="0" glow="true" max_depth="10000"><tile sheet="{mod:full_version}/space/night_bg.png" x="0" y="0" /></layer>\n`;
      // Ask which atmosphere to use
      console.log('Atmosphere options: depths, colony, start, earth');
      const atmosphere = await ask(rl, 'Choose atmosphere type: ');

      switch (atmosphere) {
        case 'depths':
          parallaxBlock += `    <layer p="0" py="0.0125" max_depth="10000"><tile sheet="{mod:full_version}/space/depths/bg.2" x="3" dy="22" /></layer>\n`;
          break;
        case 'colony':
          parallaxBlock += `    <layer p="0" py="0.0125" max_depth="10000"><tile sheet="{mod:full_version}/space/colony/parallax256.png" x="0" dy="22" /></layer>\n`;
          break;
        case 'start':
          parallaxBlock += `    <layer p="0" py="0.0125" max_depth="10000"><tile sheet="{mod:full_version}/space/atmos.png" dy="100" /></layer>\n`;
          break;
        case 'earth':
          parallaxBlock += `    <layer p="0" py="0.0125" max_depth="10000"><tile sheet="{mod:full_version}/space/sol/bg.2" dy="22" /></layer>\n`;
          break;
      }
      // Ask which cloud layer to use
      console.log('Cloud layer options: depths, colony, start, earth, unnature, none');
      const cloud = await ask(rl, 'Choose cloud layer type: ');

      switch (cloud) {
        case 'depths':
          parallaxBlock += `    <layer p="0" py="0.0125" id="depths.clouds" scroll="0.03125" max_depth="10000"><tile sheet="{mod:full_version}/space/depths/bg.3" x="0" dy="22" /></layer>\n`;
          break;
        case 'colony':
          parallaxBlock += `    <layer p="0" py="0.0125" id="colony.clouds" scroll="0.03125" max_depth="10000"><tile sheet="{mod:full_version}/space/colony/parallax.png" x="0" dy="22" /></layer>\n`;
          break;
        case 'start':
          parallaxBlock += `    <layer p="0" py="0.0125" id="start.clouds" scroll="0.03125" max_depth="10000"><tile sheet="{mod:full_version}/space/ground.png" x="0" dy="22" /></layer>\n`;
          break;
        case 'earth':
          parallaxBlock += `    <layer p="0" py="0.0125" id="earth.clouds" scroll="0.03125" max_depth="10000"><tile sheet="{mod:full_version}/space/sol/bg.3" x="0" dy="22" /></layer>\n`;
          break;
        case 'unnature':
          parallaxBlock += `    <layer p="0" py="0.0125" id="unnature.clouds" scroll="0.03125" max_depth="10000"><tile sheet="{mod:full_version}/space/unnature/bg.3" x="0" dy="22" /></layer>\n`;
          break;
        case 'none':
        default:
          // No clouds layer added
          break;
      }
      // Ask which ground layer to use
      console.log('Ground layer options: depths, colony, start, earth, unnature, none');
      const ground = await ask(rl, 'Choose ground layer type: ');

      switch (ground) {
        case 'depths':
          parallaxBlock += `    <layer p="0" py="0.0125" id="depths.ground" scroll="0.0078125" max_depth="10000"><tile sheet="{mod:full_version}/space/depths/bg.3" x="1" dy="22" /></layer>\n`;
          break;
        case 'colony':
          parallaxBlock += `    <layer p="0" py="0.0125" id="colony.ground" scroll="0.0078125" max_depth="10000"><tile sheet="{mod:full_version}/space/colony/parallax.png" x="1" dy="22" /></layer>\n`;
          break;
        case 'start':
          parallaxBlock += `    <layer p="0" py="0.0125" id="start.ground" scroll="0.0078125" max_depth="10000"><tile sheet="{mod:full_version}/space/ground.png" x="1" dy="22" /></layer>\n`;
          break;
        case 'earth':
          parallaxBlock += `    <layer p="0" py="0.0125" id="earth.ground" scroll="0.0078125" max_depth="10000"><tile sheet="{mod:full_version}/space/sol/bg.3" x="1" dy="22" /></layer>\n`;
          break;
        case 'unnature':
          parallaxBlock += `    <layer p="0" py="0.0125" id="unnature.ground" scroll="0.0078125" max_depth="10000"><tile sheet="{mod:full_version}/space/unnature/bg.3" x="1" dy="22" /></layer>\n`;
          break;
        case 'none':
        default:
          // No ground layer added
          break;
      }

      // Ask for sun rise/set (defaults 5 and 20)
      const sunRise = await ask(rl, 'Sun rise time (default 5): ') || '5';
      const sunSet  = await ask(rl, 'Sun set time (default 20): ') || '20';
      const binarySun = await ask(rl, 'Enable binary sun? (Y/N): ')
                            .then(s => s.toLowerCase().startsWith('y'));
      // Ask which moons to include (comma‐separated)
      console.log('Moon options: moon1, moon2, deimos, phobos, earth_moon');
      const moonsInput = await ask(rl, 'Choose moons (comma‑separated, or leave blank for none): ');
      const chosenMoons = moonsInput
        .split(',')
        .map(m => m.trim())
        .filter(m => ['moon1','moon2','deimos','phobos','earth_moon'].includes(m));

      parallaxBlock += `    <layer p="0" glow="true" max_depth="10000">\n`;
      if (binarySun) {
        const sun2Rise = await ask(rl, 'Second sun rise time (default 9): ') || '9';
        const sun2Set  = await ask(rl, 'Second sun set time (default 18): ') || '18';

        parallaxBlock += `      <tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;
        parallaxBlock += `      <tile id="sun" animation="sun.colony" fps="5" rise="${sun2Rise}" set="${sun2Set}" dir="right" pathHeight="96" pathTop="-16" sun="false" />\n`;
      } else {
        parallaxBlock += `      <tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;
      }
      for (const m of chosenMoons) {
        switch (m) {
          case 'moon1':
            parallaxBlock += `      <tile id="start_moon1" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'moon2':
            parallaxBlock += `      <tile id="start_moon2" rise="22" set="4" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'deimos':
            parallaxBlock += `      <tile id="mars.deimos" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'phobos':
            parallaxBlock += `      <tile id="mars.phobos" rise="20" set="23" dir="right" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'earth_moon':
            parallaxBlock += `      <tile id="earth_moon" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
        }
      }
      parallaxBlock += `    </layer>\n`;
      parallaxBlock += `    <layer type="back" />\n`;
      parallaxBlock += `  </parallax>\n`;
    }
    else if (type === 'barren') {
      const orbitOptions = ['mercury', 'venus', 'mars', 'dwarf'];
      console.log('Orbit type options:', orbitOptions.join(', '));
      const orbit = (await ask(rl, 'Choose orbit type: ')).toLowerCase();

      const sunRise = await ask(rl, 'Sun rise time (default 5): ') || '5';
      const sunSet = await ask(rl, 'Sun set time (default 20): ') || '20';
      const binarySun = await ask(rl, 'Enable binary sun? (Y/N): ')
                            .then(s => s.toLowerCase().startsWith('y'));
      console.log('Moon options: moon1, moon2, deimos, phobos, earth_moon');
      const moonsInput = await ask(rl, 'Choose moons (comma‑separated, or leave blank for none): ');
      const chosenMoons = moonsInput
        .split(',')
        .map(m => m.trim())
        .filter(m => ['moon1','moon2','deimos','phobos','earth_moon'].includes(m));

      parallaxBlock += `  <parallax id="${name}.orbit" mapBG="0" skyColor="0">\n`;
      parallaxBlock += `    <layer p="0" glow="true" max_depth="10000"><tile sheet="{mod:full_version}/space/night_bg.png" x="0" y="0" /></layer>\n`;
      parallaxBlock += `    <layer p="0" glow="true" max_depth="10000">\n`;
      if (binarySun) {
        const sun2Rise = await ask(rl, 'Second sun rise time (default 9): ') || '9';
        const sun2Set  = await ask(rl, 'Second sun set time (default 18): ') || '18';

        parallaxBlock += `      <tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;
        parallaxBlock += `      <tile id="sun" animation="sun.colony" fps="5" rise="${sun2Rise}" set="${sun2Set}" dir="right" pathHeight="96" pathTop="-16" sun="false" />\n`;
      } else {
        parallaxBlock += `      <tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;
      }
      for (const m of chosenMoons) {
        switch (m) {
          case 'moon1':
            parallaxBlock += `      <tile id="start_moon1" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`; break;
          case 'moon2':
            parallaxBlock += `      <tile id="start_moon2" rise="22" set="4" dir="left" pathHeight="96" pathTop="-16" />\n`; break;
          case 'deimos':
            parallaxBlock += `      <tile id="mars.deimos" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`; break;
          case 'phobos':
            parallaxBlock += `      <tile id="mars.phobos" rise="20" set="23" dir="right" pathHeight="96" pathTop="-16" />\n`; break;
          case 'earth_moon':
            parallaxBlock += `      <tile id="earth_moon" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`; break;
        }
      }

      parallaxBlock += `    </layer>\n`;

      if (orbit === 'dwarf') {
        parallaxBlock += `    <layer p="0" py="0.0125" max_depth="10000"><tile sheet="{mod:full_version}/space/dwarf/parallax.4" x="1" dy="22" /></layer>\n`;
        parallaxBlock += `    <layer p="0" py="0.0125" id="dwarf.land" scroll="0.03125" max_depth="10000"><tile sheet="{mod:full_version}/space/dwarf/parallax.2" x="0" dy="22" /></layer>\n`;
      } else {
        let id, sheet, x;
        if (orbit === 'mercury') {
          id = 'mercury.land'; sheet = '{mod:full_version}/space/sol/bg.3'; x = 6;
        } else if (orbit === 'venus') {
          id = 'venus.land'; sheet = '{mod:full_version}/space/sol/bg.3'; x = 7;
        } else {
          // Default to Mars if unknown
          id = 'mars.land'; sheet = '{mod:full_version}/space/sol/bg.3'; x = 5;
        }

        parallaxBlock += `    <layer p="0" py="0.0125" id="${id}" scroll="0.03125" max_depth="10000"><tile sheet="${sheet}" x="${x}" dy="22" /></layer>\n`;
      }

      parallaxBlock += `    <layer type="back" />\n`;
      parallaxBlock += `  </parallax>\n`;
    }

    // insert parallax if any
    if (parallaxBlock) xml += parallaxBlock;
    // Build planet + orbit
    xml += `  <planet id="${name}" height="80"${tidally ? ' tidallyLocked="true"' : ''}>\n`;
    xml += `    <orbit id="${name}.orbit"\n`;
    xml += `           width="${size.width}" height="${size.height}"\n`;
    xml += `           background="${name}.orbit"\n`;
    xml += `           name="system.planet.${name}_orbit"\n`;
    xml += `           type="none"${distress}>\n`;

    if (type !== 'gas giant' && type !== 'gas') {
      xml += `      <area id="${name}" x="0" />\n`;
    }

    xml += `      <init><runAreaLoad /></init>\n`;
    xml += `      <onLoad>\n`;
    xml += `        <music id="orbit" seconds="1" />\n`;
    xml += `        <radar tile="orbit.radar" animation="orbit.radar" padding="2" />\n`;
    xml += `      </onLoad>\n`;
    xml += `    </orbit>\n`;
    xml += `  </planet>\n\n`;
  }

  xml += `</data>\n`;

  // Write to unique file
  let file = 'planet.xml', n = 2;
  while (fs.existsSync(file)) {
    file = `planet(${n++}).xml`;
  }
  fs.writeFileSync(file, xml, 'utf8');
  console.log(`\n✅ Generated ${file}`);
}

module.exports = { run };
