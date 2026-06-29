import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\app\dashboard\resume-builder\ResumeBuilderInner.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Import toast
if 'from "sonner"' not in content:
    content = content.replace('import { Bot, Sparkles', 'import { toast } from "sonner";\nimport { Bot, Sparkles')

# Replace basic alerts
content = content.replace("alert('Failed to generate summary')", "toast.error('Failed to generate summary')")
content = content.replace("alert('Failed to get suggestion')", "toast.error('Failed to get suggestion')")
content = content.replace("alert('Failed to extract data')", "toast.error('Failed to extract data')")
content = content.replace("alert('An error occurred. Please try again.')", "toast.error('An error occurred. Please try again.')")
content = content.replace("alert('Please select a file first')", "toast.error('Please select a file first')")
content = content.replace("alert('Please enter text to format')", "toast.error('Please enter text to format')")

# Replace "Generating..." or similar with ai-thinking
content = content.replace(">Generating...</button>", "><span className=\"ai-thinking\"><span></span><span></span><span></span></span></button>")
content = content.replace(">Generating Summary...</button>", "><span className=\"ai-thinking\"><span></span><span></span><span></span></span></button>")
content = content.replace(">Formatting...</button>", "><span className=\"ai-thinking\"><span></span><span></span><span></span></span></button>")
content = content.replace(">Auto-filling...</button>", "><span className=\"ai-thinking\"><span></span><span></span><span></span></span></button>")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
