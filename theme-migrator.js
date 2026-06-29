const fs = require('fs');
const path = require('path');

const replacements = {
  // Backgrounds
  '#efece7': 'var(--bg)',
  '#f5f1ec': 'var(--card-hover)',
  '#faf7f4': 'var(--card)',
  '#fff': 'var(--card)',
  'white': 'var(--text-primary)', // Careful with this, context dependent. Actually let's avoid generic 'white' unless it's in CSS
  
  // Text
  '#1c1917': 'var(--text-primary)',
  '#374151': 'var(--text-primary)',
  '#57534e': 'var(--text-secondary)',
  '#78716c': 'var(--text-secondary)',
  '#a8a29e': 'var(--text-muted)',
  
  // Borders
  '#cdc8c0': 'var(--border)',
  '#e0dbd3': 'var(--border-subtle)',
  '#d8d3cb': 'var(--border)',
  '#e5e7eb': 'var(--border-subtle)',
  
  // Accents (Purple -> Gold)
  '#5b52e8': 'var(--accent-primary)',
  '#4338ca': 'var(--accent-primary)',
  '#7b74f0': 'var(--accent-secondary)',
  '#c4c0f8': 'var(--accent-muted)',
  
  // Gradients
  'linear-gradient(135deg,#5b52e8,#a78bfa)': 'linear-gradient(135deg, var(--accent-secondary), var(--accent-primary))',
  'linear-gradient(135deg,#5b52e8,#4338ca)': 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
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
  path.join(__dirname, 'app', 'auth'),
  path.join(__dirname, 'app', 'dashboard'),
  path.join(__dirname, 'components', 'dashboard'),
  path.join(__dirname, 'app', 'create')
];

let files = [];
targetDirs.forEach(dir => {
  files = files.concat(walk(dir));
});

let count = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  for (const [oldHex, newVar] of Object.entries(replacements)) {
    // Escape special characters for regex, but allow case insensitivity
    const escapedHex = oldHex.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(escapedHex, 'gi');
    content = content.replace(regex, newVar);
  }
  
  // Tailwind specific fixes
  content = content.replace(/bg-white/g, 'bg-[var(--card)]');
  content = content.replace(/text-black/g, 'text-[var(--text-primary)]');
  content = content.replace(/text-gray-900/g, 'text-[var(--text-primary)]');
  content = content.replace(/text-gray-500/g, 'text-[var(--text-secondary)]');
  content = content.replace(/text-gray-600/g, 'text-[var(--text-secondary)]');
  content = content.replace(/border-gray-200/g, 'border-[var(--border)]');
  
  // Special RGB rgba(91,82,232, X) -> rgba(200,169,81, X)
  content = content.replace(/rgba\(\s*91\s*,\s*82\s*,\s*232\s*,\s*([0-9.]+)\)/g, 'rgba(200,169,81,$1)');
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
    count++;
  }
}
console.log(`Updated ${count} files.`);
