import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\resume-builder\ResumeBuilderInner.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace any manual setSaveStatus('Saved!') with toast
content = content.replace("setSaveStatus('Saved!');", "setSaveStatus('Saved!');\n      toast.success('Resume saved successfully!');")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
