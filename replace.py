import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\resume-builder\ResumeBuilderInner.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
import_statement = "import { ClipboardList, Palette, Type, Sparkles, User, FileText, Briefcase, GraduationCap, Wrench, Rocket, Hourglass, Check, AlertTriangle, X, Target, Scissors, TrendingUp, BarChart, ArrowRight, ArrowLeft, Minus, Maximize, Download, HelpCircle } from 'lucide-react';\n"

if 'lucide-react' not in content:
    content = re.sub(r"(import .*? from 'next/navigation';)", r"\1\n" + import_statement, content)

# Replacements
content = content.replace("'📋'", "<ClipboardList size={18} />")
content = content.replace("'🎨'", "<Palette size={18} />")
content = content.replace("'✍️'", "<Type size={18} />")
content = content.replace("'✨'", "<Sparkles size={18} />")

content = content.replace("'👤 Personal'", "<><User size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Personal</>")
content = content.replace("'📝 Summary'", "<><FileText size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Summary</>")
content = content.replace("'💼 Experience'", "<><Briefcase size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Experience</>")
content = content.replace("'🎓 Education'", "<><GraduationCap size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Education</>")
content = content.replace("'🛠 Skills'", "<><Wrench size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Skills</>")
content = content.replace("'🚀 Projects'", "<><Rocket size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Projects</>")

content = content.replace("? '⏳ Saving…' : saveStatus === 'saved' ? '✓ Saved' : saveStatus === 'error' ? '⚠ Error'", "? <><Hourglass size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Saving…</> : saveStatus === 'saved' ? <><Check size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Saved</> : saveStatus === 'error' ? <><AlertTriangle size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Error</>")

content = content.replace("'✨ Rewrite with AI'", "<><Sparkles size={14} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Rewrite with AI</>")
content = content.replace("✨ Generate", "<Sparkles size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'text-bottom' }} /> Generate")
content = content.replace("'✨'", "<Sparkles size={12} />")
content = content.replace(">✕<", "><X size={12} /><")

content = content.replace("'✨ Rewrite my summary'", "<><Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Rewrite my summary</>")
content = content.replace("'🎯 Optimize for ATS'", "<><Target size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Optimize for ATS</>")
content = content.replace("'💼 Target FAANG'", "<><Briefcase size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Target FAANG</>")
content = content.replace("'📏 Cut to 1 page'", "<><Scissors size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Cut to 1 page</>")
content = content.replace("'💪 Strengthen bullets'", "<><TrendingUp size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Strengthen bullets</>")
content = content.replace("'📊 Check ATS Score →'", "<><BarChart size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Check ATS Score <ArrowRight size={14} style={{ display: 'inline', marginLeft: 6, verticalAlign: 'text-bottom' }} /></>")

content = content.replace("'✨ Ask AI'", "<><Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Ask AI</>")
content = content.replace("← Back", "<ArrowLeft size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Back")
content = content.replace("📊 ATS Score", "<BarChart size={12} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> ATS Score")
content = content.replace(">−<", "><Minus size={14} /><")
content = content.replace(">+<", "><Plus size={14} /><")
content = content.replace(">⊡<", "><Maximize size={12} /><")

content = content.replace(">✨ AI Chat<", "><Sparkles size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> AI Chat<")
content = content.replace("'⏳ Exporting…'", "<><Hourglass size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Exporting…</>")
content = content.replace("'⬇ Export PDF'", "<><Download size={14} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Export PDF</>")
content = content.replace(">❓<", "><HelpCircle size={14} /><")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
