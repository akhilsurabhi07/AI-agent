import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\resume-builder\ResumeBuilderInner.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add Plus to import
content = content.replace("import { ClipboardList", "import { Plus, ClipboardList")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
