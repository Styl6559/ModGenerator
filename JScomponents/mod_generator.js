const readline = require('readline');
const fs = require('fs');

// Map of category names to their handler modules
const categories = {
  '1': { name: 'Food',     module: './food.js' },
  '2': { name: 'Resource', module: './resource.js' },
  '3': { name: 'Mod',      module: './mod.js' },
  '4': { name: 'Planet',      module: './planet.js' },
  '5': { name: 'System',      module: './system.js' },
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const usedModules = new Set();
let langCreated = false;

function ask(q) {
  return new Promise(res => rl.question(q, a => res(a.trim())));
}

function createLangFile() {
  if (langCreated) return;

  const baseName = 'lang';
  const ext = '.xml';
  let filePath = baseName + ext;
  let counter = 2;

  while (fs.existsSync(filePath)) {
    filePath = `${baseName}(${counter})${ext}`;
    counter++;
  }

  const langTemplate =
`<?xml version="1.0" encoding="utf-8" ?>
<lang id="en_US">
\t<section id="structure">

\t</section>
\t<section id="structure.tooltip">

\t</section>
\t<section id="item.names">

\t</section>
\t<section id="npc">

\t</section>
\t<section id="quests">

\t</section>
\t<section id="quest.description">

\t</section>
\t<section id="vehicle">

\t</section>
\t<section id="system">

\t</section>
\t<section id="system.desc">

\t</section>
\t<section id="system.planet">

\t</section>
\t<section id="system.planet.desc">

\t</section>
</lang>
`;

  fs.writeFileSync(filePath, langTemplate);
  console.log(`\n✅ Created ${filePath}`);
  langCreated = true;
}

async function main() {
  createLangFile(); // Ensure lang.xml is created once at the beginning

  console.log('\n🛠️  Mod Generator Launcher\n');
  console.log('Select a category:');
  for (const key of Object.keys(categories)) {
    console.log(`  ${key}. ${categories[key].name}`);
  }
  console.log('  6. Exit (Must choose while exiting - Necessary for compilation)');

  const choice = await ask('\nEnter choice: ');
  if (choice === '6' || choice.toLowerCase() === 'exit' || choice.toLowerCase() === 'quit') {
    if (usedModules.size > 0) {
      // build lines for each used module
      const includes = Array.from(usedModules)
        .map(file => `\t<include id="${file}" />`);

      // always include lang.xml just before </data>
      includes.push('\t<include id="lang.xml" includeRoot="true" />');

      // join and write out
      const dataXml = `<?xml version="1.0" encoding="utf-8" ?>\n<data>\n`
                    + includes.join('\n') 
                    + `\n</data>\n`;

      fs.writeFileSync('data.xml', dataXml);
      console.log('\n✅ Generated data.xml with used modules and lang.xml.');
    }
    else {
      console.log('\n⚠️ No modules used. data.xml not created.');
    }

    console.log('Exiting.');
    rl.close();
    process.exit(0);
  }

  const cat = categories[choice];
  if (!cat) {
    console.log('Invalid choice. Try again.\n');
    return main();
  }

  try {
    const handler = require(cat.module);
    if (typeof handler.run !== 'function') {
      console.error(`Module ${cat.module} has no exported run() function.`);
      process.exit(1);
    }

    await handler.run(rl);

    if (cat.module !== './mod.js') {
      const filename = cat.module.replace('./', '').replace('.js', '') + '.xml';
      usedModules.add(filename);
    }

    console.log('\nReturning to launcher...\n');
    return main();
  } catch (err) {
    console.error('Error loading module:', err);
    process.exit(1);
  }
}

main();
