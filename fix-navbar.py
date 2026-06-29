import re

file_path = r'C:\Users\Surabhi Akhil\resumeAi\components\landing\Navbar.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the logo box with the R logo and change text to Reshire
new_logo = '''<Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #c8a951, #e8c96e)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 16px rgba(200,169,81,0.40)',
              }}
            >
              <span style={{ fontSize: 20, fontWeight: 900, color: "#08090a", fontFamily: "Syne, sans-serif" }}>R</span>
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 19, fontWeight: 700, color: '#f5f5f5' }}>
              Re<span style={{ color: '#c8a951' }}>shire</span>
            </span>
          </Link>'''

# Use regex to find and replace the Link block containing the logo
pattern = re.compile(r'<Link href="/" style=\{\{ display: \'flex\', alignItems: \'center\', gap: 10, textDecoration: \'none\', flexShrink: 0 \}\}>.*?</Link>', re.DOTALL)
content = re.sub(pattern, new_logo, content)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Success')
