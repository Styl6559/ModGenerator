// resource.js
const fs = require('fs');

let tileIndex = 0;
const tileEntries = [];
const itemEntries = [];
const langEntries = [];
let usePlaceholder = 'y';

// ─── File Init & Write ────────────────────────────────────────────────────────
function initFile(filePath) {
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, 'utf8');
    const matches = data.match(/<tile /g);
    tileIndex = matches ? matches.length : 0;
  } else {
    fs.writeFileSync(filePath, '<?xml version="1.0" encoding="utf-8" ?>\n<data>\n');
  }
}

function writeOut(filePath) {
  let existing = fs.readFileSync(filePath, 'utf8').replace(/\s*<\/data>\s*$/, '');

  const tilesheetTag = '\t<tilesheet id="icons.png" width="16" height="10" />';
  if (!usePlaceholder.toLowerCase().startsWith('y') && !existing.includes('<tilesheet id="icons.png"')) {
    const insertPoint = existing.indexOf('<data>') + '<data>'.length;
    existing = existing.slice(0, insertPoint) + '\n' + tilesheetTag + existing.slice(insertPoint);
  }

  const out = existing
            + tileEntries.join('\n') + '\n'
            + itemEntries.join('\n') + '\n'
            + '</data>\n';

  fs.writeFileSync(filePath, out);
}

// ─── Lang.xml Update ──────────────────────────────────────────────────────────
function formatDisplayName(name) {
  return name
    .replace(/[_\.]+/g, ' ')
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function updateLangXml() {
  const langPath = 'lang.xml';
  if (!fs.existsSync(langPath)) {
    console.error('❌ lang.xml not found.');
    return;
  }

  let content = fs.readFileSync(langPath, 'utf8');
  const sectionStart = '<section id="item.names">';
  const sectionEnd = '</section>';
  const startIndex = content.indexOf(sectionStart);
  const endIndex = content.indexOf(sectionEnd, startIndex);
  if (startIndex === -1 || endIndex === -1) {
    console.error('❌ <section id="item.names"> not found in lang.xml.');
    return;
  }

  // Split lang.xml into three parts
  const before = content.slice(0, startIndex + sectionStart.length);
  const inner = content.slice(startIndex + sectionStart.length, endIndex);
  const after = content.slice(endIndex);

  // Extract all existing IDs
  const existingIds = new Set(
    inner.match(/<text id="([^"]+)">/g)?.map(m => m.match(/"([^"]+)"/)[1]) || []
  );

  // Filter only new entries
  const newLines = langEntries.filter(line => {
    const match = line.match(/<text id="([^"]+)">/);
    return match && !existingIds.has(match[1]);
  });

  // Append new lines to the inner content without changing indentation
  const trimmedInner = inner.replace(/\s*$/, '');
  const insertText = newLines.length ? '\n' + newLines.join('\n') : '';
  const newContent = before + trimmedInner + insertText + '\n' + after;

  fs.writeFileSync(langPath, newContent);
}

// ─── Exported Entry Point ─────────────────────────────────────────────────────
/**
 * @param {import('readline').Interface} rl
 */
async function run(rl) {
  const ask = q => new Promise(res => rl.question(q, a => res(a.trim())));

  console.log('🛠️ Resource Mod XML Generator');
  console.log('Press Enter to accept the default where shown.\n');

  // 1) Gather resources
  const resources = [];
  while (true) {
    const name   = await ask('Enter resource name: ');
    const cost   = await ask('Enter cost: ');
    const weight = await ask('Enter weight (default 5): ') || '5';

    resources.push({ name, cost, weight });
    const more = await ask('Add another resource? (Y/N): ');
    if (more.toLowerCase() !== 'y') break;
  }

  // 2) Placeholder?
  usePlaceholder = await ask('\nUse a single placeholder icon? (Y/N): ');
  const placeholderIcon = 'coal';
  console.log(usePlaceholder.toLowerCase() === 'y'
    ? `\n→ Placeholder: ${placeholderIcon}.ico for all\n`
    : '\n→ Real icons per resource\n');

  // 3) Unique file name
  let filePath = 'resource.xml';
  let n = 2;
  while (fs.existsSync(filePath)) {
    filePath = `resource(${n}).xml`; n++;
  }
  initFile(filePath);

  // 4) Emit XML & lang entries
  for (const { name, cost, weight } of resources) {
    const display = formatDisplayName(name);
    langEntries.push(`\t\t<text id="${name}">${display}</text>`);

    if (usePlaceholder.toLowerCase() === 'y') {
      itemEntries.push(
        `\t<item id="${name}" type="resource" cost="${cost}" weight="${weight}" icon="${placeholderIcon}.ico" />`
      );
    } else {
      tileEntries.push(`\t<tile id="${name}.ico" sheet="icons.png" x="${tileIndex}" />`);
      tileIndex++;
      itemEntries.push(
        `\t<item id="${name}" type="resource" cost="${cost}" weight="${weight}" icon="${name}.ico" />`
      );
    }
  }

  writeOut(filePath);
  updateLangXml();

  console.log(`\n✅ ${filePath} written`);
  console.log(`✅ lang.xml updated with ${langEntries.length} resource names.`);
}

module.exports = { run };
