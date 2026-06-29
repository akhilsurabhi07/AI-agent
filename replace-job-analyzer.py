import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\job-analyzer\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
import_statement = "import { Briefcase, FileText, Search, Play, Copy, UploadCloud, SearchCode, Target, HelpCircle, FileSearch, Navigation, Crosshair } from 'lucide-react';\n"

if 'lucide-react' not in content:
    content = re.sub(r"(import { supabase } from '@/lib/supabase';)", r"\1\n" + import_statement, content)

content = content.replace("icon: '🔍'", "icon: <Search size={20} />")
content = content.replace("icon: '📄'", "icon: <FileText size={20} />")
content = content.replace("icon: '🎯'", "icon: <Target size={20} />")
content = content.replace("icon: '💼'", "icon: <Briefcase size={20} />")

content = content.replace("'🔍 Scans your resume deeply'", "<><FileSearch size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Scans your resume deeply</>")
content = content.replace("'💼 Finds 6 best-fit jobs for you'", "<><Briefcase size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Finds 6 best-fit jobs for you</>")
content = content.replace("'📄 Writes personalized cover letters'", "<><FileText size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Writes personalized cover letters</>")
content = content.replace("'🎯 Builds your job search strategy'", "<><Navigation size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Builds your job search strategy</>")

content = content.replace("{file ? '📄' : '📁'}", "{file ? <FileText size={28} /> : <UploadCloud size={28} />}")
content = content.replace("▶ Run Job Search Agent", "<Play size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Run Job Search Agent")
content = content.replace(">💼<", "><Briefcase size={24} /><")

content = content.replace("['jobs', '💼 Jobs Found']", "['jobs', <><Briefcase size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Jobs Found</>]")
content = content.replace("['cover', '📄 Cover Letter']", "['cover', <><FileText size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Cover Letter</>]")
content = content.replace("['strategy', '🎯 Strategy']", "['strategy', <><Crosshair size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Strategy</>]")

content = content.replace(">📄<", "><FileText size={32} /><")
content = content.replace("📋 Copy", "<Copy size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Copy")
content = content.replace("✓ Copied!", "<Check size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Copied!")

content = content.replace("Job Search Agent 🤖", "Job Search Agent <SearchCode size={24} style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 8 }} />")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
