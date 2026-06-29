import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\components\dashboard\Sidebar.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace thunder SVG with R letter
content = content.replace('<svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text-primary)"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>', '<span style={{ fontSize: 18, fontWeight: 900, color: "var(--text-primary)", fontFamily: "Syne, sans-serif" }}>R</span>')
content = content.replace('<svg width="13" height="13" viewBox="0 0 24 24" fill="var(--text-primary)"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>', '<span style={{ fontSize: 14, fontWeight: 900, color: "var(--text-primary)", fontFamily: "Syne, sans-serif" }}>R</span>')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
