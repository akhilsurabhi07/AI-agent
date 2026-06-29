import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\settings\page.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
import_statement = "import { User, Zap, Crown, CreditCard, Bell, Lock, LogOut } from 'lucide-react';\n"

if 'lucide-react' not in content:
    content = re.sub(r"(import { supabase } from '@/lib/supabase';)", r"\1\n" + import_statement, content)

content = content.replace("icon: '👤'", "icon: <User size={20} />")
content = content.replace("icon: '⚡'", "icon: <Zap size={20} />")
content = content.replace("icon: '👑'", "icon: <Crown size={20} />")
content = content.replace("icon: '💳'", "icon: <CreditCard size={20} />")
content = content.replace("icon: '🔔'", "icon: <Bell size={20} />")
content = content.replace("icon: '🔒'", "icon: <Lock size={20} />")

content = content.replace("<span style={{ fontSize: 17 }}>🚪</span>", "<LogOut size={18} style={{ marginRight: 6 }} />")
content = content.replace("fontSize: 20, flexShrink: 0 }}>🚪</div>", "fontSize: 20, flexShrink: 0 }}><LogOut size={20} /></div>")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
