import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\layout.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

if 'import { Toaster } from "sonner";' not in content:
    content = content.replace('import "./globals.css";', 'import "./globals.css";\nimport { Toaster } from "sonner";')
    
    # Insert <Toaster /> before closing body
    content = content.replace('</body>', '  <Toaster theme="dark" position="bottom-right" richColors />\n      </body>')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
