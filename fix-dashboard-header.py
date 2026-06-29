import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\components\dashboard\DashboardHeader.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Make dh-action a motion component for better hover
if 'framer-motion' not in content:
    content = re.sub(r"(import Link from 'next/link';)", r"\1\nimport { motion } from 'framer-motion';", content)

content = content.replace("<Link href={action.href} className=\"dh-action\">", "<motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}><Link href={action.href} className=\"dh-action\">")
content = content.replace("</Link>", "</Link></motion.div>")

# Ensure button is styled correctly inside motion.div
content = content.replace("dh-action {", "dh-action {\n          width: 100%; height: 100%; justify-content: center;\n")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
