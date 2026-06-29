const fs = require('fs');
const path = require('path');

// We are aggressively converting everything to the 3-color dark mode aesthetic (Black, White, Gold)
const replacements = {
  // Pure White Backgrounds -> Dark Card/Bg
  '#ffffff': 'var(--card)',
  '#fff': 'var(--card)',
  '\\bwhite\\b': 'var(--text-primary)', // Carefully converting the word "white" to text-primary. Note: This could break CSS properties like "whiteSpace", so we must be careful or fix them later.
  
  // Specific purple gradients and colors found in app/templates/page.tsx
  '#1A1145': 'var(--bg)',
  '#110B29': 'var(--bg-subtle)',
  '#7C5CFF': 'var(--accent-primary)', // Purple -> Gold
  '#5b52e8': 'var(--accent-primary)',
  '#36E0C8': 'var(--green)',
  '#FF8A5C': 'var(--amber)',
  
  // Convert any explicit rgba whites to dark grays
  'rgba\\(255,\\s*255,\\s*255,\\s*1\\)': 'var(--card)',
  'rgba\\(255,\\s*255,\\s*255,\\s*0\\.9\\)': 'rgba(34,36,38,0.9)',
  'rgba\\(255,\\s*255,\\s*255,\\s*0\\.8\\)': 'rgba(34,36,38,0.8)',
  'rgba\\(255,\\s*255,\\s*255,\\s*0\\.5\\)': 'rgba(34,36,38,0.5)',
  
  // Convert any remaining light greys to dark modes
  '#f9fafb': 'var(--bg)',
  '#f3f4f6': 'var(--card)',
  '#e5e7eb': 'var(--border)',
};

function walk(dir) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
      file = path.join(dir, file);
      const stat = fs.statSync(file);
      if (stat && stat.isDirectory()) { 
        results = results.concat(walk(file));
      } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css')) { 
        results.push(file);
      }
    });
  } catch (e) {}
  return results;
}

const targetDirs = [
  path.join(__dirname, 'app', 'dashboard'),
  path.join(__dirname, 'components', 'dashboard'),
  path.join(__dirname, 'app', 'templates'),
  path.join(__dirname, 'components', 'templates')
];

let files = [];
targetDirs.forEach(dir => {
  files = files.concat(walk(dir));
});

let count = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  for (const [oldRegexStr, newVar] of Object.entries(replacements)) {
    // If it's a hex code, don't use word boundaries. If it's a word, use it.
    const regex = new RegExp(oldRegexStr, 'gi');
    content = content.replace(regex, newVar);
  }
  
  // Fix the "whiteSpace" bug explicitly if we replaced 'white' with 'var(--text-primary)'
  content = content.replace(/var\(--text-primary\)Space/g, 'whiteSpace');
  // Also fix "color: var(--card)" which should be "color: var(--text-primary)"
  content = content.replace(/color:\s*['"]?var\(--card\)['"]?/g, 'color: "var(--text-primary)"');
  // Fix background: var(--text-primary) back to var(--card) if it was replacing "white"
  content = content.replace(/background:\s*['"]?var\(--text-primary\)['"]?/g, 'background: "var(--card)"');
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
    count++;
  }
}
console.log(`Updated ${count} files.`);
