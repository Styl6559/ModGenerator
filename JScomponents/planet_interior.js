const fs = require('fs');

const ask = (rl, question) =>
  new Promise(resolve => rl.question(question, answer => resolve(answer.trim())));

async function run(rl) {
  let xml = `<?xml version="1.0" encoding="utf-8" ?>\n<data>\n\n`;

  while (true) {
    const planetID = await ask(rl, 'Enter planet ID (leave blank to finish): ');
    if (!planetID) break;

    const planetType = await ask(rl, 'Is this a (dry/lushy) planet?: ');
    const isDry = planetType.toLowerCase() === 'dry';

    if (isDry) {
      const drySkyColors = {
        orange: 'ff9933',
        blue: '3399ff',
        purple: '9933ff',
        red: 'ff3333',
        green: '33ff99',
        yellow: 'ffff33',
        pink: 'ff66cc',
        mint: '66ffcc',
        gold: 'ffd700',
      };

      console.log('Dry planet sky colors:', Object.keys(drySkyColors).join(', '));
      let chosenColor = await ask(rl, `Choose dry planet sky color [default: orange]: `);
      if (!chosenColor || !drySkyColors[chosenColor.toLowerCase()]) {
        chosenColor = 'orange';
      }
      const colorHex = drySkyColors[chosenColor.toLowerCase()];

      xml += `\t<tile id="${planetID}.sky" sheet="{core}/start/parallax/night_bg.png" />\n`;
      xml += `\t<animation id="${planetID}.sky" count="1" color="${colorHex}" colorScale="1.5" />\n`;
      xml += `\t<parallax id="${planetID}" mapBG="0" skyColor="0">\n`;
      xml += `\t\t<layer p="0" day="true"><tile id="${planetID}.sky" animation="${planetID}.sky" /></layer>\n`;
      xml += `\t\t<layer p="0" day="false" glow="true"><tile sheet="{mod:full_version}/space/night_bg.png" x="0" y="0" /></layer>\n`;
    } else {
      xml += `\t<parallax id="${planetID}" mapBG="1b6a9d" mapBGHeight="80" waterLevel="0">\n`;

      // Night layer (compulsory)
      xml += `\t\t<layer p="0" day="false" glow="true"><tile sheet="{mod:full_version}/space/night_bg.png" x="0" y="0" /></layer>\n`;

      // Sky Layer
      const customSky = await ask(rl, 'Do you want a custom day sky? (y/n) [default: n]: ');
      if (customSky.toLowerCase() === 'y') {
        console.log('Available sky colors: violet, cyan, green, orange, red, blue, yellow, pink, mint');
        const skyColor = await ask(rl, 'Choose sky color [default: violet]: ').toLowerCase();
        const skyHexMap = {
          violet: '7b62e8',
          cyan: '84e3d7',
          green: '7ed957',
          orange: 'f4a261',
          red: 'e76f51',
          blue: '0077b6',
          yellow: 'fcd34d',
          pink: 'ff8fa3',
          mint: 'a4f9c8',
        };
        const hexColor = skyHexMap[skyColor] || '7b62e8';
        xml += `\t\t<layer p="0" day="true"><rect color="${hexColor}" x="0" y="0" width="256" height="144" /></layer>\n`;
      } else {
        xml += `\t\t<layer p="0" day="true">\n\t\t\t<tile sheet="{core}/start/parallax/bg.png" x="0" y="0" />\n\t\t\t<rect color="438a9e" x="0" y="80" width="256" height="64" />\n\t\t</layer>\n`;
      }
    }

    // Clouds 
    const addClouds = await ask(rl, 'Do you want to add clouds? (y/n) [default: n]: ');
    if (addClouds.toLowerCase() === 'y') {
      xml += `\t\t<layer p="0" storm="false">\n\t\t\t<clouds><tile id="cloud1" /><tile id="cloud2" /><tile id="cloud3" /></clouds>\n\t\t</layer>\n`;

      const moreClouds = await ask(rl, 'Add further clouds (dark/magical/spirit/n)?: ');
      const startX = await ask(rl, 'Enter start X for cloud layers [default: -100]: ') || '-100';
      const width = await ask(rl, 'Enter width for cloud layers: ');
      const speedScale = parseInt(await ask(rl, 'Enter cloud speed scale(1-10) [default: 1]: ')) || 1;

      if (moreClouds === 'dark') {
        const scrolls = [0.03125, 0.0625, 0.125, 0.25].map(s => (s * speedScale).toFixed(5));
        xml += `\t\t<layer p="0.0625" py="0.2" scroll="${scrolls[0]}" x="${startX}" width="${width || 328}"><tile sheet="{mod:full_version}/science2/parallax/clouds.png" x="0" dy="-64" /></layer>\n`;
        xml += `\t\t<layer p="0.125" py="0.4" scroll="${scrolls[1]}" x="${startX}" width="${width || 328}"><tile sheet="{mod:full_version}/science2/parallax/clouds.png" x="3" dy="-128" /></layer>\n`;
        xml += `\t\t<layer p="0.25" py="0.8" scroll="${scrolls[2]}" x="${startX}" width="${width || 328}"><tile sheet="{mod:full_version}/science2/parallax/clouds.png" x="2" dy="-256" /></layer>\n`;
        xml += `\t\t<layer top="true" p="1" py="1" scroll="${scrolls[3]}" x="${startX}" width="${width || 328}" alpha="0.75"><tile sheet="{mod:full_version}/science2/parallax/clouds.png" x="1" dy="-320" /></layer>\n`;
      } else if (moreClouds === 'magical') {
        xml += `\t\t<layer p="0.125" py="0.5" scroll="${(0.0625 * speedScale).toFixed(5)}" x="${startX}" width="${width || 160}"><tile sheet="{core}/magic1/parallax/clouds.png" x="0" y="0" /></layer>\n`;
        xml += `\t\t<layer p="0.25" py="0.75" scroll="${(0.125 * speedScale).toFixed(5)}" x="-50" width="${width || 110}"><tile sheet="{core}/magic1/parallax/clouds.png" x="1" y="0" dy="16" /></layer>\n`;
      } else if (moreClouds === 'spirit') {
        xml += `\t\t<layer p="0.25" py="0" glow="true" layerWidth="512" layerHeight="144" max_depth="10000" scroll="-0.125"><tile id="spirit.clouds" animation="item12" fps="10" /><tile id="spirit.clouds" animation="item12" fps="10" offsetX="-512" /></layer>\n`;
      }
    }

    // Sun
    const sunRise = await ask(rl, 'Enter sun rise time [default: 5]: ') || '5';
    const sunSet = await ask(rl, 'Enter sun set time [default: 20]: ') || '20';
    xml += `\t\t<layer p="0" storm="false">\n`;
    xml += `\t\t\t<tile id="sun" animation="sun" fps="5" rise="${sunRise}" set="${sunSet}" dir="left" pathHeight="96" pathTop="-16" sun="true" />\n`;

    const binarySun = await ask(rl, 'Add binary sun system? (y/n) [default: n]: ');
    if (binarySun.toLowerCase() === 'y') {
      const sun2Rise = await ask(rl, 'Enter secondary sun rise [default: 5]: ') || '5';
      const sun2Set = await ask(rl, 'Enter secondary sun set [default: 20]: ') || '20';
      xml += `\t\t\t<tile id="sun" animation="sun.colony" fps="5" rise="${sun2Rise}" set="${sun2Set}" dir="right" pathHeight="96" pathTop="-16" sun="false" />\n`;
    }
    xml += `\t\t</layer>\n`;

    // Moons
    console.log('Moon options: moon1, moon2, deimos, phobos, earth_moon');
    const moonsInput = await ask(rl, 'Choose moons (comma-separated, or leave blank for none): ');
    const chosenMoons = moonsInput
      .split(',')
      .map(m => m.trim())
      .filter(m => ['moon1', 'moon2', 'deimos', 'phobos', 'earth_moon'].includes(m));

    if (chosenMoons.length > 0) {
      xml += `\t\t<layer p="0" storm="false" glow="moon">\n`;
      for (const m of chosenMoons) {
        switch (m) {
          case 'moon1':
            xml += `\t\t\t<tile id="start_moon1" rise="19" set="6" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'moon2':
            xml += `\t\t\t<tile id="start_moon2" rise="22" set="5" dir="right" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'deimos':
            xml += `\t\t\t<tile id="start_deimos" rise="21" set="8" dir="right" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'phobos':
            xml += `\t\t\t<tile id="start_phobos" rise="20" set="7" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
          case 'earth_moon':
            xml += `\t\t\t<tile id="moon" rise="20" set="7" dir="left" pathHeight="96" pathTop="-16" />\n`;
            break;
        }
      }
      xml += `\t\t</layer>\n`;
    }
    if (!isDry) {
      const deepSea = await ask(rl, 'Enable deep sea for water? (y/n): ');
      const maxDepth = deepSea.toLowerCase() === 'y' ? '9600' : '80';

      const waterColors = {
        blue: '0b3a5a',
        teal: '008080',
        navy: '000080',
      };

      console.log('Water background options:', Object.keys(waterColors).join(', '));
      let chosenWaterColor = await ask(rl, 'Choose water background color [default: blue]: ');
      if (!chosenWaterColor || !waterColors[chosenWaterColor.toLowerCase()]) {
        chosenWaterColor = 'blue';
      }
      const waterColorHex = waterColors[chosenWaterColor.toLowerCase()];

      xml += `\t\t<layer type="water" image="{core}/start/parallax/water.png" max_depth="${maxDepth}" background="${waterColorHex}" offsetY="12" />\n`;
      xml += `\t\t<layer type="waves" image="{core}/start/parallax/waves.png" wave_height="4" />\n`;

      const addMoreWaves = await ask(rl, 'Add more wave layers? (y/n): ');
      if (addMoreWaves.toLowerCase() !== 'n') {
        xml += `\t\t<layer p="0.09375" py="0.375" scroll="0.125"><tile sheet="{core}/start/parallax/tiles256.png" x="1" dy="8" /></layer>\n`;
        xml += `\t\t<layer p="0.046875" py="0.1875" scroll="0.0625"><tile sheet="{core}/start/parallax/tiles256.png" x="0" /></layer>\n`;
      }

      const addUnderwaterBg = await ask(rl, 'Add underwater background? (y/n): ');
      if (addUnderwaterBg.toLowerCase() !== 'n') {
        xml += `\t\t<layer p="0.0625" py="0.09375" overWater="true" glow="true" scale_py="true"><tile sheet="{core}/start/parallax/tiles256.png" x="7" dy="144" /></layer>\n`;
      }

      const addUnderwaterDetails = await ask(rl, 'Add detailed underwater background? (y/n): ');
      if (addUnderwaterDetails.toLowerCase() === 'y') {
        const addUCivilization = await ask(rl, 'Add underwater civilization? (y/n): ');
        if (addUCivilization.toLowerCase() === 'y') {
          xml += `\t\t<layer p="0.0625" py="0.09375" overWater="true" glow="true" scale_py="true">\n`;
          xml += `\t\t\t<tile sheet="{mod:full_version}/space/depths/bg.2" x="2" dy="144" />\n`;
          xml += `\t\t\t<rect color="185278" x="-256" y="288" width="512" height="144" loop="true" />\n`;
          xml += `\t\t</layer>\n`;
        }

        const addURemains = await ask(rl, 'Add underwater remains? (y/n): ');
        if (addURemains.toLowerCase() === 'y') {
          xml += `\t\t<layer p="0.25" overWater="true" glow="true" scale_py="true" layerWidth="512">\n`;
          xml += `\t\t\t<tile sheet="{mod:full_version}/space/depths/bg.2" x="0" dy="500" />\n`;
          xml += `\t\t\t<tile sheet="{mod:full_version}/space/depths/bg.2" x="1" offsetX="256" dy="500" />\n`;
          xml += `\t\t\t<rect color="15093f" x="-512" y="644" width="768" height="144" loop="true" />\n`;
          xml += `\t\t</layer>\n`;
        }

        const addFishes = await ask(rl, 'Add underwater fishes? (y/n): ');
        if (addFishes.toLowerCase() === 'y') {
          xml += `\t\t<layer p="0.6" py="1" overWater="true" layerWidth="256" layerHeight="144" onTop="true" scroll="-0.125" glow="true" scale_py="true">\n`;
          xml += `\t\t\t<tile id="fish_bg" animation="item8" fps="3" offsetX="0" offsetY="2528" />\n`;
          xml += `\t\t\t<tile id="fish_bg" animation="item8" fps="3" offsetX="-256" offsetY="2528" />\n`;
          xml += `\t\t</layer>\n`;
        }
      }

      const wantMountains = await ask(rl, 'Add background mountains? (y/n): ');
      if (wantMountains.toLowerCase() === 'y') {
        console.log('\nAvailable mountain types: start, tall, pointed, brown, gold, color, magic');
        const mountainType = await ask(rl, 'Enter the mountain type name: ');

        switch (mountainType.trim().toLowerCase()) {
          case 'start':
            xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{core}/start/parallax/tiles256.png" x="6" loop="false" offsetX="16" /></layer>\n`;
            break;
          case 'tall':
            xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{core}/science1/parallax/bg320.png" x="0" y="0" loop="false" dy="-6" /></layer>\n`;
            break;
          case 'pointed':
            xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{core}/magic1/parallax/mountains.png" x="0" y="0" loop="false" /></layer>\n`;
            break;
          case 'brown':
            xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{mod:full_version}/space/colony/parallax256.png" x="1" loop="false" offsetX="128" /></layer>\n`;
            break;
          case 'gold':
            xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{mod:full_version}/space/unnature/bg.1" x="0" loop="false" offsetX="64" /></layer>\n`;
            break;
          case 'color':
            xml += `\t\t<layer p="0.125" py="0.5"><tile sheet="{mod:full_version}/space/depths/bg.2" x="4" loop="false" offsetX="64" dy="2" /></layer>\n`;
            break;
          case 'magic':
            xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{mod:full_version}/hybrid_path/hidden_world/bg.3" x="0" loop="false" dy="-6" /></layer>\n`;
            break;
          default:
            console.log('❌ Invalid mountain type. No mountain added.\n');
        }
      }

      console.log('\nChoose Layer 1 type:');
      console.log('1 - Pine Forest');
      console.log('2 - Dense Forest');
      console.log('3 - Plantation');
      console.log('4 - Orange Trees');
      console.log('5 - Colored Rocks');
      const layer1Choice = await ask(rl, 'Enter number for Layer 1 (1-5, leave blank to skip): ');

      switch (layer1Choice.trim()) {
        case '1':
          xml += `\t\t<layer p="0.25" py="0.75">\n`;
          xml += `\t\t\t<tile sheet="{core}/start/parallax/tiles512.png" x="2" offsetX="-256" dy="32" loop="false" />\n`;
          xml += `\t\t\t<tile sheet="{core}/start/parallax/tiles256.png" x="4" offsetX="256" dy="32" loop="false" />\n`;
          xml += `\t\t\t<tile sheet="{core}/start/parallax/tiles512.png" x="1" offsetX="512" dy="32" loop="false" />\n`;
          xml += `\t\t</layer>\n`;
          break;
        case '2':
          xml += `\t\t<layer p="0.25" py="0.75"><tile sheet="{core}/science1/parallax/bg640.png" x="1" y="0" offsetX="320" dy="40" loop="false"  /></layer>\n`;
          break;
        case '3':
          xml += `\t\t<layer p="0.25" py="1"><tile sheet="{mod:full_version}/space/colony/parallax.png" x="2" loop="false" dy="5" offsetX="64" /></layer>\n`;
          break;
        case '4':
          xml += `\t\t<layer p="0.25" py="1"><tile sheet="{mod:full_version}/space/unnature/bg.3" x="2" loop="false" dy="8" /></layer>\n`;
          break;
        case '5':
          xml += `\t\t<layer p="0.25" py="0.75"><tile sheet="{mod:full_version}/space/depths/bg.3" x="2" loop="false" dy="4" /></layer>\n`;
          break;
        default:
          console.log('No Layer 1 selected or invalid option.\n');
      }

      console.log('\nChoose Layer 2 type:');
      console.log('1 - Black Flat Mountain');
      console.log('2 - Green Flat Mountains');
      console.log('3 - Plantation Mountain (Low)');
      console.log('4 - Purple Shrubs');
      console.log('5 - Red Bushes');
      const layer2Choice = await ask(rl, 'Enter number for Layer 2 (1-5, leave blank to skip): ');

      switch (layer2Choice.trim()) {
        case '1':
          xml += `\t\t<layer p="0.125" py="0.5"><tile sheet="{core}/start/parallax/tiles512.png" x="0" dy="56" loop="false" /></layer>\n`;
          break;
        case '2':
          xml += `\t\t<layer p="0.125" py="0.5"><tile sheet="{core}/science1/parallax/bg640.png" x="0" y="0" loop="false" dy="40" /></layer>\n`;
          break;
        case '3':
          xml += `\t\t<layer p="0.125" py="0.75"><tile sheet="{mod:full_version}/space/colony/parallax.png" x="3" loop="false" /></layer>\n`;
          break;
        case '4':
          xml += `\t\t<layer p="0.125" py="0.65"><tile sheet="{mod:full_version}/space/unnature/bg.2" x="0" loop="false" /></layer>\n`;
          break;
        case '5':
          xml += `\t\t<layer p="1" ><tile sheet="{mod:full_version}/space/depths/bg.4" x="2" loop="false" /></layer>\n`;
          break;
        default:
          console.log('No Layer 2 selected or invalid option.\n');
      }

      console.log('\nChoose Layer 3 type:');
      console.log('1 - Green Bushes');
      console.log('2 - Flat Small Mountain');
      console.log('3 - Magic Rocks');
      const layer3Choice = await ask(rl, 'Enter number for Layer 3 (1-3, leave blank to skip): ');

      switch (layer3Choice.trim()) {
        case '1':
          xml += `\t\t<layer p="0.5" py="1" ><tile sheet="{mod:full_version}/space/unnature/bg.4" x="0" loop="false" offsetX="64" /></layer>\n`;
          break;
        case '2':
          xml += `\t\t<layer p="0.5" py="1"><tile sheet="{mod:full_version}/space/depths/bg.5" x="0" loop="false" dy="8" /></layer>\n`;
          break;
        case '3':
          xml += `\t\t<layer p="0.5" py="1"><tile sheet="{core}/magic1/parallax/rocks.png" x="0" y="0" dy="32" offsetX="128" loop="false" /></layer>\n`;
          break;
        default:
          console.log('No Layer 3 selected or invalid option.\n');
      }


      const addCoral = await ask(rl, 'Do you want to add coral? (y/n): ');
      if (addCoral.toLowerCase() === 'y') {
        xml += `\t\t<layer p="0.15" py="0.65"><tile sheet="{mod:full_version}/hybrid_path/hidden_world/bg.4" x="0" loop="false" offsetX="-128"/></layer>\n`;
      }

      const addTown = await ask(rl, 'Do you want town background? (y/n): ');
      if (addTown.toLowerCase() === 'y') {
        xml += `\t\t<layer p="0.75" py="1">\n`;
        xml += `\t\t\t<tile sheet="{core}/science1/parallax/town.png" x="0" y="0" offsetX="1740" loop="false" />\n`;
        xml += `\t\t\t<tile sheet="{core}/science1/parallax/town.png" x="0" y="1" offsetX="2032" loop="false" />\n`;
        xml += `\t\t</layer>\n`;
      }
      const islandStarter = await ask(rl, 'Choose island starter (green/rocks, leave blank for none): ');
      if (islandStarter.toLowerCase() === 'green') {
        xml += `\t\t<layer p="0.5" minLoop="1" maxLoop="3" py="1">\n`;
        xml += `\t\t\t<tile sheet="{core}/start/parallax/tiles256.png" x="2" dy="48" cap="left" />\n`;
        xml += `\t\t\t<tile sheet="{core}/start/parallax/tiles256.png" x="5" dy="48" cap="right" />\n`;
        xml += `\t\t\t<tile sheet="{core}/start/parallax/tiles256.png" x="3" dy="48" />\n`;
        xml += `\t\t</layer>\n`;
      } else if (islandStarter.toLowerCase() === 'rocks') {
        xml += `\t\t<layer p="0.5" minLoop="2" maxLoop="4" py="1">\n`;
        xml += `\t\t\t<tile sheet="{core}/science1/parallax/bg320.png" x="1" dy="54" cap="left" />\n`;
        xml += `\t\t\t<tile sheet="{core}/science1/parallax/bg320.png" x="3" dy="54" cap="right" />\n`;
        xml += `\t\t\t<tile sheet="{core}/science1/parallax/bg320.png" x="2" dy="54" />\n`;
        xml += `\t\t</layer>\n`;
      }
    }

    if (isDry) {
      const layer1Type = await ask(rl, 'Choose Layer 1 type (mars/dwarf, leave blank to skip): ');
      if (layer1Type.toLowerCase() === 'mars') {
        xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{mod:full_version}/space/sol/bg.2" x="3" /></layer>\n`;
      } else if (layer1Type.toLowerCase() === 'dwarf') {
        xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{mod:full_version}/space/dwarf/parallax.4" x="0" /></layer>\n`;
      }

      const layer2Type = await ask(rl, 'Choose Layer 2 type (mars/dwarf, leave blank to skip): ');
      if (layer2Type.toLowerCase() === 'mars') {
        xml += `\t\t<layer p="0.125" py="0.5"><tile sheet="{mod:full_version}/space/sol/bg.4" x="5" /></layer>\n`;
      } else if (layer2Type.toLowerCase() === 'dwarf') {
        xml += `\t\t<layer p="0.125" py="0.5"><tile sheet="{mod:full_version}/space/dwarf/parallax.3" x="0" /></layer>\n`;
      }

      const layer3Type = await ask(rl, 'Choose Layer 3 type (mars/dwarf, leave blank to skip): ');
      if (layer3Type.toLowerCase() === 'mars') {
        xml += `\t\t<layer p="0.1875" py="0.625"><tile sheet="{mod:full_version}/space/sol/bg.3" x="4" /></layer>\n`;
      } else if (layer3Type.toLowerCase() === 'dwarf') {
        xml += `\t\t<layer p="0.1875" py="0.625"><tile sheet="{mod:full_version}/space/dwarf/parallax.2" x="1" /></layer>\n`;
      }

      const layer4Type = await ask(rl, 'Choose Layer 4 type (mars/dwarf, leave blank to skip): ');
      if (layer4Type.toLowerCase() === 'mars') {
        xml += `\t\t<layer p="0.5" py="1"><tile sheet="{mod:full_version}/space/sol/bg.6" x="0" /></layer>\n`;
      } else if (layer4Type.toLowerCase() === 'dwarf') {
        xml += `\t\t<layer p="0.5" py="1"><tile sheet="{mod:full_version}/space/dwarf/parallax.1" x="0" /></layer>\n`;
      }
    }

    const surfaceGas = await ask(rl, 'Do you want surface gas? (y/n): ');
    if (surfaceGas.toLowerCase() === 'y') {
      console.log('\nAvailable gas types: dust, green, smoke');
      const gasType = (await ask(rl, 'Enter gas type: ')).toLowerCase();

      switch (gasType) {
        case 'dust':
          xml += `\t\t<layer p="0.125" py="0.5" scroll="0.0625"><tile sheet="{mod:full_version}/space/depths/bg.4" x="0" /></layer>\n`;
          xml += `\t\t<layer p="0.25" py="0.75" scroll="0.125"><tile sheet="{mod:full_version}/space/depths/bg.4" x="1" /></layer>\n`;
          break;
        case 'green':
          xml += `\t\t<layer p="0.05" py="0.15" scroll="0.03125"><tile sheet="{mod:full_version}/hybrid_path/hidden_world/bg.2" x="0" /></layer>\n`;
          break;
        case 'smoke':
          xml += `\t\t<layer p="0.125" py="0.5" scroll="0.0625" x="-100" width="296"><tile sheet="{mod:full_version}/space/sol/bg.4" x="0" /></layer>\n`;
          xml += `\t\t<layer p="0.25" py="0.75" scroll="0.125" x="-50" width="196"><tile sheet="{mod:full_version}/space/sol/bg.4" x="1" /></layer>\n`;
          break;
        default:
          console.log('Unknown gas type. Skipping surface gas layer.');
      }
    }
    const addDesert = await ask(rl, 'Do you want desert background? (y/n): ');
    if (addDesert.toLowerCase() === 'y') {
      xml += `\t\t<layer p="0.75" py="1">\n`;
      xml += `\t\t\t<tile sheet="{core}/science1/parallax/desert.png" x="0" y="0" offsetX="64" loop="false" offsetY="-26" />\n`;
      xml += `\t\t\t<tile sheet="{core}/science1/parallax/desert.png" x="0" y="2" offsetX="448" loop="false" offsetY="-26" />\n`;
      xml += `\t\t\t<tile sheet="{core}/science1/parallax/desert.png" x="0" y="1" offsetX="800" loop="false" offsetY="-26" />\n`;
      xml += `\t\t</layer>\n`;
    }
    const isCrashedCiv = await ask(rl, 'Is this a crashed civilization? (y/n): ');
    if (isCrashedCiv.toLowerCase() === 'y') {
      console.log('\nSelect crashed civilization elements (comma-separated if multiple):');
      console.log('1. Crashed mountain\n2. Crashed structures\n3. Crashed big civilization\n4. Crashed civilization');
      const crashedChoices = await ask(rl, 'Enter your choices (example 1,3): ');

      const crashedSet = new Set(crashedChoices.split(',').map(x => x.trim()));
      
      if (crashedSet.has('1')) {
        xml += `\t\t<layer p="0.0625" py="0.25"><tile sheet="{mod:full_version}/space/sol/bg.2" x="1" loop="false" /></layer>\n`;
      }
      if (crashedSet.has('2')) {
        xml += `\t\t<layer p="0.25" py="0.75"><tile sheet="{mod:full_version}/space/sol/bg.4" x="2" loop="false" dy="8" /><tile sheet="{mod:full_version}/space/sol/bg.4" x="3" loop="false" offsetX="512" dy="8" /></layer>\n`;
      }
      if (crashedSet.has('3')) {
        xml += `\t\t<layer p="0.125" py="0.5"><tile sheet="{mod:full_version}/space/sol/bg.4" x="4" loop="false" /></layer>\n`;
      }
      if (crashedSet.has('4')) {
        xml += `\t\t<layer p="0.5" py="1"><tile sheet="{mod:full_version}/space/sol/bg.3" x="2" loop="false" dy="8" /></layer>\n`;
      }
    }


    xml += `\t\t<layer type="back" />\n`;
    xml += `\t</parallax>\n\n`;
  }

  xml += `</data>\n`;
  fs.writeFileSync('interior_planet.xml', xml);
  console.log('XML file generated: interior_planet.xml');
}

module.exports = { run };