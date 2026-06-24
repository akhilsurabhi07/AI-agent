'use client';
import Link from 'next/link';
import Navbar from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/TestimonialsFooter';

const POSTS = [
  {
    id: 'ats-resume-guide',
    category: 'ATS Tips',
    categoryColor: '#16a34a',
    categoryBg: 'rgba(22,163,74,0.10)',
    title: 'How to Write a 100% ATS-Optimized Resume in 2025',
    excerpt: 'Applicant Tracking Systems reject 75% of resumes before a human ever sees them. Learn the exact keywords, formatting rules, and structure that guarantee your resume passes every ATS filter.',
    readTime: '7 min read',
    date: 'May 14, 2025',
    icon: '📊',
    accent: '#16a34a',
    tags: ['ATS', 'Resume Writing', 'Job Search'],
    featured: true,
  },
  {
    id: 'ai-resume-builder',
    category: 'AI Tools',
    categoryColor: '#5b52e8',
    categoryBg: 'rgba(91,82,232,0.10)',
    title: 'Why AI Resume Builders Are the Future of Job Applications',
    excerpt: 'AI doesn\'t just fill in templates — it analyzes thousands of successful resumes to understand what hiring managers actually want. Here\'s how ReshireAI creates resumes that land interviews.',
    readTime: '5 min read',
    date: 'May 10, 2025',
    icon: '🤖',
    accent: '#5b52e8',
    tags: ['AI', 'Productivity', 'Career'],
    featured: true,
  },
  {
    id: 'fresher-resume-tips',
    category: 'Students & Freshers',
    categoryColor: '#d97706',
    categoryBg: 'rgba(217,119,6,0.10)',
    title: 'Resume Tips for Freshers: How to Land Your First Job with No Experience',
    excerpt: 'No work experience? No problem. Discover how to highlight your college projects, internships, skills, and achievements to create a resume that impresses even seasoned recruiters.',
    readTime: '6 min read',
    date: 'May 7, 2025',
    icon: '🎓',
    accent: '#d97706',
    tags: ['Freshers', 'Students', 'First Job'],
  },
  {
    id: 'linkedin-naukri-profile',
    category: 'Job Platforms',
    categoryColor: '#1d4ed8',
    categoryBg: 'rgba(29,78,216,0.10)',
    title: 'LinkedIn vs Naukri: Which Platform Actually Gets You Hired in India?',
    excerpt: 'Both platforms have millions of jobs — but they work very differently. We analyzed 10,000 Indian job postings to tell you exactly when to use LinkedIn, when to use Naukri, and how to optimize your profile for both.',
    readTime: '8 min read',
    date: 'May 3, 2025',
    icon: '💼',
    accent: '#1d4ed8',
    tags: ['LinkedIn', 'Naukri', 'India Jobs'],
  },
  {
    id: 'keywords-resume',
    category: 'Resume Writing',
    categoryColor: '#7c3aed',
    categoryBg: 'rgba(124,58,237,0.10)',
    title: 'The 50 Most Powerful Keywords to Add to Your Resume Right Now',
    excerpt: 'Generic resumes get ignored. Keyword-rich resumes get interviews. Here are the top 50 action verbs and industry keywords that hiring managers and ATS systems actively look for — with examples of how to use them.',
    readTime: '5 min read',
    date: 'Apr 28, 2025',
    icon: '🔑',
    accent: '#7c3aed',
    tags: ['Keywords', 'ATS', 'Resume Tips'],
  },
  {
    id: 'career-growth-2025',
    category: 'Career Growth',
    categoryColor: '#dc2626',
    categoryBg: 'rgba(220,38,38,0.10)',
    title: '10 Career Growth Strategies That Actually Work in 2025',
    excerpt: 'Promotions, raises, and job switches don\'t happen by accident. From building a visible online presence to mastering the "promotion conversation," here are the strategies top professionals use to accelerate their careers.',
    readTime: '9 min read',
    date: 'Apr 22, 2025',
    icon: '🚀',
    accent: '#dc2626',
    tags: ['Career', 'Growth', 'Salary'],
  },
];

const CATEGORIES = ['All', 'ATS Tips', 'AI Tools', 'Resume Writing', 'Students & Freshers', 'Job Platforms', 'Career Growth'];

const NEWSLETTER_BENEFITS = [
  '100% ATS-optimized resume templates every month',
  'Weekly job market insights for India',
  'AI writing tips to improve your resume score',
  'Early access to new ReshireAI features',
];

export default function BlogPage() {
  return (
    <>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.5} }

        .post-card {
          background: white; border: 1px solid #e0dbd3; border-radius: 20px;
          overflow: hidden; transition: all 0.25s cubic-bezier(0.34,1.56,0.64,1);
          text-decoration: none; display: flex; flex-direction: column;
        }
        .post-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 16px 48px rgba(0,0,0,0.10);
          border-color: #a5a0f5;
        }
        .cat-pill {
          padding: 8px 18px; border-radius: 99px; border: 1.5px solid #e0dbd3;
          background: white; font-size: 13px; font-weight: 600;
          cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.2s;
          white-space: nowrap;
        }
        .cat-pill:hover { border-color: #5b52e8; color: #5b52e8; }
        .cat-pill.active { border-color: #5b52e8; background: #5b52e8; color: white; }
        .subscribe-btn {
          display: inline-flex; align-items: center; gap: 8px; padding: 14px 28px;
          border-radius: 12px; background: white; color: #1e1b4b;
          font-size: 15px; font-weight: 700; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: all 0.2s;
          box-shadow: 0 4px 14px rgba(255,255,255,0.25);
        }
        .subscribe-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(255,255,255,0.35); }
      `}</style>

      <Navbar />

      {/* ── Hero ── */}
      <section style={{ paddingTop: 108, paddingBottom: 80, background: 'linear-gradient(160deg,#0f0e17 0%,#1e1b4b 55%,#0f0e17 100%)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -80, left: '30%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(91,82,232,0.20) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.06) 1px,transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 780, margin: '0 auto', padding: '0 24px', textAlign: 'center', position: 'relative', zIndex: 1, animation: 'fadeUp 0.5s ease' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 18px', borderRadius: 99, background: 'rgba(91,82,232,0.2)', border: '1px solid rgba(91,82,232,0.4)', marginBottom: 24 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#a78bfa', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#c4b5fd', fontFamily: 'DM Sans,sans-serif' }}>Resume & Career Insights</span>
          </div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(36px,5.5vw,62px)', fontWeight: 800, lineHeight: 1.08, color: 'white', marginBottom: 18, letterSpacing: '-0.03em' }}>
            The ReshireAI Blog
          </h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, fontFamily: 'DM Sans,sans-serif', maxWidth: 540, margin: '0 auto 36px' }}>
            Expert advice on resumes, ATS optimization, career growth, and AI tools — written for students and professionals building their future.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {[
              { icon: '📝', label: `${POSTS.length} Articles` },
              { icon: '✅', label: 'ATS-Focused' },
              { icon: '🇮🇳', label: 'India Job Market' },
              { icon: '🆓', label: 'Free Forever' },
            ].map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 18px', borderRadius: 99, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.15)', fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)', fontFamily: 'DM Sans,sans-serif' }}>
                <span>{s.icon}</span>{s.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Content area ── */}
      <section style={{ background: '#efece7', padding: '64px 24px 80px', minHeight: 600 }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>

          {/* Category filters */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 52 }}>
            {CATEGORIES.map((cat, i) => (
              <button key={cat} className={`cat-pill ${i === 0 ? 'active' : ''}`} style={{ color: i === 0 ? undefined : '#57534e' }}>
                {cat}
              </button>
            ))}
          </div>

          {/* Featured 2-column */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
            {POSTS.filter(p => p.featured).map((post, i) => (
              <a key={post.id} href={`/blog/${post.id}`} className="post-card" style={{ animationDelay: `${i * 0.08}s` }}>
                {/* Illustration area */}
                <div style={{ height: 200, background: `linear-gradient(135deg,${post.accent}18,${post.accent}08)`, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #e0dbd3', position: 'relative' }}>
                  <div style={{ width: 80, height: 80, borderRadius: 24, background: `${post.accent}18`, border: `1px solid ${post.accent}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38 }}>{post.icon}</div>
                  <div style={{ position: 'absolute', top: 12, left: 14 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 99, background: post.categoryBg, color: post.categoryColor, fontFamily: 'DM Sans,sans-serif', border: `1px solid ${post.categoryColor}25` }}>
                      {post.category}
                    </span>
                  </div>
                  <div style={{ position: 'absolute', top: 12, right: 14, display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 99, background: 'rgba(255,255,255,0.85)', border: '1px solid #e0dbd3', fontSize: 11, fontWeight: 600, color: '#57534e', fontFamily: 'DM Sans,sans-serif' }}>
                    ⭐ Featured
                  </div>
                </div>
                <div style={{ padding: '22px 24px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 19, fontWeight: 700, color: '#1c1917', marginBottom: 10, lineHeight: 1.35, letterSpacing: '-0.01em' }}>
                    {post.title}
                  </h2>
                  <p style={{ fontSize: 13, color: '#57534e', lineHeight: 1.65, fontFamily: 'DM Sans,sans-serif', flex: 1, marginBottom: 16 }}>
                    {post.excerpt}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {post.tags.slice(0, 2).map(t => (
                        <span key={t} style={{ fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 99, background: '#efece7', color: '#57534e', border: '1px solid #dedad3', fontFamily: 'DM Sans,sans-serif' }}>{t}</span>
                      ))}
                    </div>
                    <span style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif', flexShrink: 0 }}>{post.readTime} · {post.date}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>

          {/* Remaining posts grid 3-column */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {POSTS.filter(p => !p.featured).map((post, i) => (
              <a key={post.id} href={`/blog/${post.id}`} className="post-card" style={{ animationDelay: `${i * 0.07 + 0.15}s` }}>
                <div style={{ height: 140, background: `linear-gradient(135deg,${post.accent}15,${post.accent}06)`, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid #e0dbd3', position: 'relative' }}>
                  <div style={{ width: 60, height: 60, borderRadius: 18, background: `${post.accent}15`, border: `1px solid ${post.accent}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{post.icon}</div>
                  <div style={{ position: 'absolute', top: 12, left: 14 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 99, background: post.categoryBg, color: post.categoryColor, fontFamily: 'DM Sans,sans-serif' }}>
                      {post.category}
                    </span>
                  </div>
                </div>
                <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 15, fontWeight: 700, color: '#1c1917', marginBottom: 8, lineHeight: 1.4, letterSpacing: '-0.01em' }}>
                    {post.title}
                  </h3>
                  <p style={{ fontSize: 12, color: '#57534e', lineHeight: 1.6, fontFamily: 'DM Sans,sans-serif', flex: 1, marginBottom: 12 }}>
                    {post.excerpt.slice(0, 110)}...
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: post.categoryColor, fontWeight: 600, fontFamily: 'DM Sans,sans-serif' }}>Read article →</span>
                    <span style={{ fontSize: 11, color: '#a8a29e', fontFamily: 'DM Sans,sans-serif' }}>{post.readTime}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter subscribe ── */}
      <section style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)', padding: '80px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle,rgba(167,139,250,0.15) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.05) 1px,transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 24px' }}>📬</div>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontSize: 'clamp(26px,4vw,42px)', fontWeight: 800, color: 'white', marginBottom: 14, letterSpacing: '-0.025em' }}>
            Get 100% ATS Score. Grow Your Career.
          </h2>
          <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, fontFamily: 'DM Sans,sans-serif', marginBottom: 32, maxWidth: 520, margin: '0 auto 32px' }}>
            Subscribe to the ReshireAI newsletter — weekly resume tips, job market insights, and AI tools to help students and professionals land their dream job.
          </p>

          {/* Benefits */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, maxWidth: 520, margin: '0 auto 32px', textAlign: 'left' }}>
            {NEWSLETTER_BENEFITS.map(b => (
              <div key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="3" style={{ marginTop: 2, flexShrink: 0 }}><path d="M20 6L9 17l-5-5" /></svg>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.80)', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.5 }}>{b}</span>
              </div>
            ))}
          </div>

          {/* Email form */}
          <form
            onSubmit={e => { e.preventDefault(); alert('Thank you for subscribing! Welcome to the ReshireAI community.'); }}
            style={{ display: 'flex', gap: 10, maxWidth: 480, margin: '0 auto', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <input
              type="email"
              required
              placeholder="Enter your email address"
              style={{
                flex: 1, minWidth: 220, padding: '14px 18px', borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.20)', background: 'rgba(255,255,255,0.10)',
                color: 'white', fontSize: 14, fontFamily: 'DM Sans,sans-serif', outline: 'none',
              }}
            />
            <button type="submit" className="subscribe-btn">
              Subscribe Free →
            </button>
          </form>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.40)', fontFamily: 'DM Sans,sans-serif', marginTop: 14 }}>
            No spam, ever. Unsubscribe anytime.
          </p>
        </div>
      </section>

      {/* ── Why ReshireAI strip ── */}
      <section style={{ background: '#faf7f4', borderTop: '1px solid #e0dbd3', padding: '52px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#a8a29e', textTransform: 'uppercase', letterSpacing: '0.10em', fontFamily: 'DM Sans,sans-serif', marginBottom: 32, textAlign: 'center' }}>Why ReshireAI</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
            {[
              { icon: '🎯', title: '100% ATS Score', desc: 'Our AI analyzes top-hiring resumes to ensure yours passes every filter.' },
              { icon: '⚡', title: 'Build in Minutes', desc: 'Fill in your details and our AI writes, formats, and scores your resume instantly.' },
              { icon: '🇮🇳', title: 'Made for India', desc: 'Optimized for Naukri, LinkedIn, and all major Indian job platforms.' },
              { icon: '🆓', title: 'Start for Free', desc: 'Create your first resume free. No credit card. No hidden charges.' },
            ].map(f => (
              <div key={f.title} style={{ padding: '20px 22px', background: 'white', border: '1px solid #e0dbd3', borderRadius: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 13, background: 'rgba(91,82,232,0.08)', border: '1px solid rgba(91,82,232,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: 12 }}>{f.icon}</div>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#1c1917', fontFamily: 'Syne,sans-serif', marginBottom: 6 }}>{f.title}</p>
                <p style={{ fontSize: 12, color: '#57534e', fontFamily: 'DM Sans,sans-serif', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <Link href="/auth/signup" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 14, background: '#5b52e8', color: 'white', fontSize: 15, fontWeight: 700, textDecoration: 'none', fontFamily: 'DM Sans,sans-serif', boxShadow: '0 4px 16px rgba(91,82,232,0.30)' }}>
              ✨ Build Your Free Resume Now →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
