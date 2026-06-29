const fs = require('fs');
const path = require('path');

const replacements = {
  // Backgrounds & Borders (Light -> Dark)
  '#f0ede8': 'var(--bg)',
  '#e8e4de': 'var(--card-hover)',
  '#e5e1da': 'var(--border)',
  '#dedad3': 'var(--border)',
  '#f5f0ff': 'rgba(200,169,81,0.05)',
  '#f0eeff': 'rgba(200,169,81,0.05)',
  
  // Slate/Gray text (Dark text -> Light text)
  '#0f172a': 'var(--text-primary)',
  '#1e293b': 'var(--text-primary)',
  '#334155': 'var(--text-secondary)',
  '#475569': 'var(--text-secondary)',
  '#64748b': 'var(--text-muted)',
  
  // Slate/Gray backgrounds (Light backgrounds -> Dark backgrounds)
  '#94a3b8': 'var(--border)',
  '#e2e8f0': 'var(--border-subtle)',
  '#f8fafc': 'var(--card)',
  '#f3f4f6': 'var(--card)',
  '#f9fafb': 'var(--bg)',
  '#f4f4f4': 'var(--bg)',
  
  // Purple/Indigo accents -> Gold accents
  '#4f46e5': 'var(--accent-primary)',
  '#4f47d0': 'var(--accent-secondary)',
  '#7c3aed': 'var(--accent-secondary)',
  '#a78bfa': 'var(--accent-muted)',
  '#c4b5fd': 'var(--accent-dim)',
  '#a5a0f5': 'var(--accent-primary)',
  '#ede9fe': 'rgba(200,169,81,0.1)',
  '#3730a3': 'var(--accent-secondary)',
  '#312e81': 'var(--accent-primary)',
  '#818cf8': 'var(--accent-primary)',
  
  // Blue accents -> Gold accents
  '#2563eb': 'var(--accent-primary)',
  '#3b82f6': 'var(--accent-primary)',
  '#1d4ed8': 'var(--accent-secondary)',
  '#60a5fa': 'var(--accent-muted)',
  '#dbeafe': 'rgba(200,169,81,0.1)',
  '#eff6ff': 'rgba(200,169,81,0.05)',
  '#ebf4ff': 'rgba(200,169,81,0.05)',
  '#bfdbfe': 'rgba(200,169,81,0.2)',
  
  // Maintain other state colors (Green, Amber, Red) but adjust their transparent backgrounds
  '#dcfce7': 'rgba(22,163,74,0.1)',
  '#fef3c7': 'rgba(217,119,6,0.1)',
  '#fef2f2': 'rgba(220,38,38,0.1)',
  '#fee2e2': 'rgba(220,38,38,0.15)',
  '#ffedd5': 'rgba(217,119,6,0.1)',
  
  // Old globals
  '#efece7': 'var(--bg)',
  '#faf7f4': 'var(--card)',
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
  path.join(__dirname, 'app', 'create'),
  path.join(__dirname, 'app', 'auth')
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
    const regex = new RegExp(oldHex, 'gi');
    content = content.replace(regex, newVar);
  }
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
    count++;
  }
}
console.log(`Updated ${count} files.`);
