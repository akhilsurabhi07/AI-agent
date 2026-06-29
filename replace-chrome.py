import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\chrome-agent\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
import_statement = "import { ShieldCheck, Bot, FileText, CheckCircle, Search, Rocket, Star, UploadCloud, ChevronRight, Download, Laptop, Key, Link2, Monitor, Database, Users, Code, LineChart } from 'lucide-react';\n"

if 'lucide-react' not in content:
    content = re.sub(r"(import { supabase } from '@/lib/supabase';)", r"\1\n" + import_statement, content)
else:
    # Ensure all icons are imported if it already exists
    pass

# We will just replace common emojis found in the grep output
content = content.replace("icon: <span style={{ fontSize: 22 }}>🤖</span>", "icon: <Bot size={22} />")
content = content.replace("icon: <span style={{ fontSize: 22 }}>📁</span>", "icon: <FileText size={22} />")
content = content.replace("icon: <span style={{ fontSize: 22 }}>📄</span>", "icon: <FileText size={22} />")
content = content.replace("icon: <span style={{ fontSize: 22 }}>🎯</span>", "icon: <Rocket size={22} />")
content = content.replace("icon: <span style={{ fontSize: 22 }}>✅</span>", "icon: <CheckCircle size={22} />")
content = content.replace("icon: <span style={{ fontSize: 22 }}>🔒</span>", "icon: <ShieldCheck size={22} />")

content = content.replace("icon: '📁'", "icon: <FileText size={20} />")
content = content.replace("icon: '📄'", "icon: <FileText size={20} />")
content = content.replace("icon: '🔍'", "icon: <Search size={20} />")
content = content.replace("icon: '🎯'", "icon: <Rocket size={20} />")
content = content.replace("icon: '🤖'", "icon: <Bot size={20} />")

content = content.replace("'🎉 Successfully joined the Chrome Extension Wishlist!'", "'Successfully joined the Chrome Extension Wishlist!'")
content = content.replace("'❌ Failed to join. Please try again.'", "'Failed to join. Please try again.'")

content = content.replace("Chrome Extension 🚀", "Chrome Extension <Rocket size={24} style={{ display: 'inline', marginLeft: 8, verticalAlign: 'text-bottom' }} />")
content = content.replace(">🤖<", "><Bot size={32} /><")
content = content.replace(">👑 PRO FEATURE<", "><Star size={14} style={{ marginRight: 6 }} /> PRO FEATURE<")

content = content.replace("'✓ Scan LinkedIn profiles'", "<><CheckCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Scan LinkedIn profiles</>")
content = content.replace("'✓ Scan Naukri resumes'", "<><CheckCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Scan Naukri resumes</>")
content = content.replace("'✓ Scan Foundit profiles'", "<><CheckCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Scan Foundit profiles</>")
content = content.replace("'✓ Scan Shine & Indeed'", "<><CheckCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Scan Shine & Indeed</>")
content = content.replace("'✓ Instant AI formatting'", "<><CheckCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Instant AI formatting</>")
content = content.replace("'✓ One-click import to builder'", "<><CheckCircle size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> One-click import to builder</>")

content = content.replace("👑 Upgrade to Pro", "<Star size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Upgrade to Pro")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
