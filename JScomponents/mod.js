// mod.js
const fs = require('fs');

// ─── File Writing ─────────────────────────────────────────────────────────────
function writeOut(filePath, content) {
  fs.writeFileSync(filePath, content);
}

// ─── Exported Entry Point ─────────────────────────────────────────────────────
/**
 * @param {import('readline').Interface} rl
 */
async function run(rl) {
  const ask = q => new Promise(res => rl.question(q, a => res(a.trim())));

  console.log('🛠️ Mod.xml Creator');
  console.log('Press Enter to accept the default where shown.\n');

  const name        = await ask('Enter mod name: ');
  const description = await ask('Enter description: ');
  const author      = await ask('Enter author name: ');
  const version     = await ask('Enter version (default 1.0.0): ') || '1.0.0';

  // ─── Optional: Requires ────────────────────────────────────────────────────
  const requires = [];
  console.log('Enter required mods (press Enter to skip), case sensitive:');
  while (true) {
    const mod = await ask(' → Require: ');
    if (!mod) break;
    requires.push(mod);
  }

  // ─── Optional: Load After ──────────────────────────────────────────────────
  const loadAfter = [];
  console.log('Enter mods to load after (press Enter to skip), case sensitive:');
  while (true) {
    const mod = await ask(' → Load After: ');
    if (!mod) break;
    loadAfter.push(mod);
  }

  // Always include Full Version at the end
  loadAfter.push('Full Version');

  // ─── Optional: Addons ──────────────────────────────────────────────────────
  const addons = [];
  console.log('Enter addon mods (press Enter to skip), case sensitive:');
  while (true) {
    const addon = await ask(' → Addon: ');
    if (!addon) break;
    addons.push(addon);
    if (!loadAfter.includes(addon)) {
      // ensure addon is listed before Full Version
      loadAfter.splice(loadAfter.length - 1, 0, addon);
    }
  }

  // ─── Build XML ─────────────────────────────────────────────────────────────
  let xml = `<?xml version="1.0" encoding="utf-8" ?>\n<mod>\n`;
  xml += `    <name>${name}</name>\n`;
  xml += `    <description>${description}</description>\n`;
  xml += `    <author>${author}</author>\n`;
  xml += `    <version>${version}</version>\n`;

  // one <requires> per entry
  for (const req of requires) {
    xml += `    <requires>${req}</requires>\n`;
  }

  // one <loadAfter> per entry
  for (const la of loadAfter) {
    xml += `    <loadAfter>${la}</loadAfter>\n`;
  }

  xml += `    <init>\n`;

  // conditional include sections
  for (const addon of addons) {
    xml += `        <section if="modEnabled('${addon}')">\n`;
    xml += `            <include id="${addon}.xml" />\n`;
    xml += `        </section>\n`;
  }

  xml += `        <include id="data.xml" />\n`;
  xml += `    </init>\n</mod>\n`;

  // always mod.xml
  writeOut('mod.xml', xml);

  console.log(`\n✅ Mod file created: mod.xml`);
}

module.exports = { run };
