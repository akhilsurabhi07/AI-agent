import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\resumes\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
import_statement = "import { FileText, Plus, Search, ExternalLink, Clock, Sparkles } from 'lucide-react';\n"

if 'lucide-react' not in content:
    content = re.sub(r"(import { supabase } from '@/lib/supabase';)", r"\1\n" + import_statement, content)
else:
    pass

content = content.replace("icon: '📄'", "icon: <FileText size={20} />")
content = content.replace("icon: '➕'", "icon: <Plus size={20} />")

content = content.replace("My Resumes 📄", "My Resumes <FileText size={28} style={{ display: 'inline', marginLeft: 8, verticalAlign: 'text-bottom' }} />")

content = content.replace(">📄<", "><FileText size={20} /><")
content = content.replace(">➕<", "><Plus size={20} /><")
content = content.replace(">🔍<", "><Search size={20} /><")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
