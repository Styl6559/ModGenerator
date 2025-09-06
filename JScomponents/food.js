const fs = require('fs');

let tileIndex = 0;
const tileEntries = [];
const itemEntries = [];
const langEntries = [];
let usePlaceholder = 'y'; // default

function computeAutoCost(health, stamina) {
  const parse = s => parseFloat(s.replace('%','')) || 0;
  const hIsPct = health.endsWith('%');
  const sIsPct = stamina.endsWith('%');

  if (hIsPct || sIsPct) {
    const Q = parse(health) + parse(stamina);
    const raw = 1.8509877119294913
              + 3.0799502267268408 * Q
              + 0.005506299430873297 * Q * Q;
    return Math.max(5, Math.round(raw / 5) * 5);
  } else {
    const P = parse(health) * 4 + parse(stamina);
    const raw = 11.730752595810944
              + 0.15937212808821408 * P
              + 0.00010028276716300677 * P * P;
    return Math.max(5, Math.round(raw / 5) * 5);
  }
}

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
  let existing = fs.readFileSync(filePath, 'utf8')
                   .replace(/\s*<\/data>\s*$/, '');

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

/**
 * @param {import('readline').Interface} rl
 */
async function run(rl) {
  const ask = q => new Promise(res => rl.question(q, a => res(a.trim())));

  console.log('🛠️ Food Item Mod XML Generator');
  console.log('Press Enter to skip any optional field.\n');

  const foods = [];
  while (true) {
    const name    = await ask('Enter food name: ');
    const weight  = await ask('Enter weight (default 1): ') || '1';
    const health  = await ask('Enter health (optional, supports %): ');
    const stamina = await ask('Enter stamina (optional, supports %): ');
    let   cost    = await ask('Enter cost (skip for auto pricing): ');

    if (!cost) {
      cost = String(computeAutoCost(health, stamina));
      console.log(` → auto-cost set to ${cost}`);
    }

    foods.push({ name, weight, health, stamina, cost });

    const more = await ask('Add another item? (Y/N): ');
    if (more.toLowerCase() !== 'y') break;
  }

  usePlaceholder = await ask('\nUse a single placeholder icon instead of real icons? (Y/N): ');
  const placeholderIcon = 'meat';
  if (usePlaceholder.toLowerCase() === 'y') {
    console.log(`\n→ All items will use placeholder: ${placeholderIcon}.ico\n`);
  } else {
    console.log('\n→ Using real icons per food item.\n');
  }

  let baseName = 'food';
  let ext = '.xml';
  let filePath = baseName + ext;
  let counter = 2;

  while (fs.existsSync(filePath)) {
    filePath = `${baseName}(${counter})${ext}`;
    counter++;
  }

  initFile(filePath);

  for (const { name, weight, health, stamina, cost } of foods) {
    const displayName = formatDisplayName(name);

    if (usePlaceholder.toLowerCase() === 'y') {
      itemEntries.push(
        `\t<item id="${name}" type="food" cost="${cost}" weight="${weight}"` +
        (health  ? ` health="${health}"`   : '') +
        (stamina ? ` stamina="${stamina}"` : '') +
        ` icon="${placeholderIcon}.ico" />`
      );
    } else {
      tileEntries.push(`\t<tile id="${name}.ico" sheet="icons.png" x="${tileIndex}" />`);
      tileIndex++;
      itemEntries.push(
        `\t<item id="${name}" type="food" cost="${cost}" weight="${weight}"` +
        (health  ? ` health="${health}"`   : '') +
        (stamina ? ` stamina="${stamina}"` : '') +
        ` icon="${name}.ico" />`
      );
    }

    langEntries.push(`\t\t<text id="${name}">${displayName}</text>`);
  }

  writeOut(filePath);
  updateLangXml();

  console.log(`\n✅ XML file updated: ${filePath}`);
  console.log(`✅ lang.xml updated with ${langEntries.length} food names.`);
}

module.exports = { run };
