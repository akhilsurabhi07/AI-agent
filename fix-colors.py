import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\resume-builder\ResumeBuilderInner.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace var(--accent-dim) with var(--accent-primary) when used as text color.
content = content.replace("color: 'var(--accent-dim)'", "color: 'var(--accent-bright)'")
content = content.replace("color: activeSection === s.id ? 'var(--accent-dim)'", "color: activeSection === s.id ? 'var(--accent-bright)'")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
