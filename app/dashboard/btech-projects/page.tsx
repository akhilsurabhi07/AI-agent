'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface BTechProject {
  id: string;
  title: string;
  tech_stack: string[];
  description: string;
  year_suitability: number;
  download_url: string;
  difficulty: string;
  key_features: string[];
}

export default function BTechProjectsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState('free');
  const [projects, setProjects] = useState<BTechProject[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<BTechProject[]>([]);

  // Filter & Navigation states
  const [activeYear, setActiveYear] = useState<number>(3); // 3rd Year by default
  const [selectedTech, setSelectedTech] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const initPage = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.push('/auth/login');
          return;
        }

        // Fetch plan
        const res = await fetch('/api/credits', {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const creditData = await res.json();
        if (creditData.success) {
          setPlan(creditData.plan ?? 'free');
        }

        // Only query Supabase if Pro/Premium
        if (creditData.plan && creditData.plan !== 'free') {
          const { data: projData, error } = await supabase
            .from('btech_projects')
            .select('*')
            .order('title', { ascending: true });

          if (!error && projData) {
            // Parse tech_stack and key_features if they are stored as JSONB strings/arrays
            const parsedData = projData.map((p: any) => ({
              ...p,
              tech_stack: Array.isArray(p.tech_stack) ? p.tech_stack : JSON.parse(p.tech_stack || '[]'),
              key_features: Array.isArray(p.key_features) ? p.key_features : JSON.parse(p.key_features || '[]'),
            }));
            setProjects(parsedData);
          }
        }
      } catch (err) {
        console.error('[Projects Page Init]', err);
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [router]);

  // Reactive filtering
  useEffect(() => {
    let result = projects;

    // Filter by Year
    result = result.filter(p => p.year_suitability === activeYear);

    // Filter by Tech Stack
    if (selectedTech !== 'All') {
      result = result.filter(p => p.tech_stack.includes(selectedTech));
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tech_stack.some(t => t.toLowerCase().includes(q))
      );
    }

    setFilteredProjects(result);
  }, [activeYear, selectedTech, searchQuery, projects]);

  // Get list of unique technologies across all projects for active year
  const availableTechs = ['All', ...Array.from(new Set(
    projects
      .filter(p => p.year_suitability === activeYear)
      .flatMap(p => p.tech_stack)
  ))].sort();

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', background: '#efece7' }}>
        <div className="spinner" />
        <style>{`
          .spinner { width: 36px; height: 36px; border: 3px solid #cdc8c0; border-top-color: #5b52e8; border-radius: 50%; animation: spin 1s linear infinite; }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // ─── RENDER LOCKED SCREEN FOR FREE USERS ───
  if (plan === 'free') {
    const mockProjects = [
      { title: 'AI Resume Parser & ATS Matcher', tech_stack: ['Next.js', 'TypeScript', 'TailwindCSS', 'Supabase', 'Groq AI'], difficulty: 'Hard', year: 4 },
      { title: 'Next.js 15 SaaS Starter Boilerplate', tech_stack: ['Next.js', 'React', 'TypeScript', 'TailwindCSS', 'Supabase', 'Razorpay'], difficulty: 'Medium', year: 4 },
      { title: 'Machine Learning Crop Yield Predictor', tech_stack: ['Python', 'Flask', 'Pandas', 'Scikit-Learn', 'HTML/CSS'], difficulty: 'Medium', year: 3 },
      { title: 'Personal Developer Portfolio Website', tech_stack: ['React.js', 'Framer Motion', 'TailwindCSS'], difficulty: 'Easy', year: 3 },
    ];

    return (
      <div style={{ padding: '32px 24px 60px', background: '#efece7', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
        {/* Header (unblurred) */}
        <div style={{ maxWidth: 1040, margin: '0 auto 32px' }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>BTech Project Templates 📁</h1>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#57534e', margin: 0 }}>
            Download production-ready code repositories for your academic projects. Add them to your developer portfolio and resume instantly.
          </p>
        </div>

        {/* Blurred Content */}
        <div style={{ maxWidth: 1040, margin: '0 auto', filter: 'blur(7px)', pointerEvents: 'none', userSelect: 'none' }}>
          {/* Mock Year Tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '2px solid #cdc8c0', paddingBottom: 12 }}>
            <div style={{ padding: '10px 20px', background: '#dedad3', borderRadius: 8, fontWeight: 'bold' }}>3rd Year Projects</div>
            <div style={{ padding: '10px 20px', background: 'transparent', borderRadius: 8 }}>4th Year Projects</div>
          </div>

          {/* Mock Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
            {mockProjects.map((p, i) => (
              <div key={i} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: '#dedad3' }}>BTech Year {p.year}</span>
                  <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 6, background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{p.difficulty}</span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px' }}>{p.title}</h3>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 16 }}>
                  {p.tech_stack.map((t, idx) => (
                    <span key={idx} style={{ fontSize: 10, padding: '2px 6px', background: '#efece7', borderRadius: 4 }}>{t}</span>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid #dedad3', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ height: 34, background: '#dedad3', borderRadius: 8, width: '100%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade Card Overlay */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, zIndex: 10 }}>
          <div style={{
            background: 'rgba(250, 247, 244, 0.90)',
            backdropFilter: 'blur(16px)',
            border: '2px solid rgba(91,82,232,0.25)',
            borderRadius: 24,
            padding: '40px 32px',
            maxWidth: 480,
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 12px 40px rgba(91,82,232,0.18)',
            fontFamily: 'DM Sans, sans-serif'
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 20, background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
              boxShadow: '0 4px 14px rgba(91,82,232,0.30)', fontSize: 30
            }}>
              📁
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>Unlock BTech Project Code</h2>
            <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.5, margin: '0 0 24px' }}>
              Download complete, ready-to-run project files and codebases specifically built for 3rd and 4th-year computer science curriculum. Include these high-quality projects in your resume and portfolio.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28, background: 'rgba(91,82,232,0.04)', padding: '16px 20px', borderRadius: 14, border: '1.5px dashed rgba(91,82,232,0.18)' }}>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Complete download links to working codebase ZIP files</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Categorized by 3rd Year & 4th Year suitability</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Step-by-step setup guides & feature lists included</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Full access to HR databases & AI cold mailers</div>
            </div>

            <Link href="/dashboard/settings" style={{
              display: 'block', width: '100%', padding: '14px', borderRadius: 12,
              background: '#5b52e8', color: 'white', fontWeight: 700, fontSize: 15,
              textDecoration: 'none', boxShadow: '0 4px 12px rgba(91,82,232,0.30)',
              transition: 'background 0.2s', boxSizing: 'border-box'
            }}>
              Upgrade to Pro / Gold
            </Link>
            <p style={{ fontSize: 12, color: '#a8a29e', marginTop: 12, margin: '12px 0 0' }}>Unlock full access instantly. Plans start at just ₹79/mo.</p>
          </div>
        </div>
      </div>
    );
  }

  // ─── RENDER PRO/PREMIUM ACTIVE STATE ───
  return (
    <div style={{ padding: '32px 28px 60px', background: '#efece7', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>
      
      {/* Header */}
      <div style={{ maxWidth: 1120, margin: '0 auto 28px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>BTech Project Templates 📁</h1>
        <p style={{ fontSize: 15, color: '#57534e', margin: 0 }}>
          Download ready-to-run starter templates and projects. Designed to boost your resume ATS match rate and populate your GitHub portfolio.
        </p>
      </div>

      {/* Tabs & Search Toolbar */}
      <div style={{ maxWidth: 1120, margin: '0 auto 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        
        {/* Top bar: Year Tabs and Search Input */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {/* Year selector tabs */}
          <div style={{ display: 'flex', background: '#dedad3', padding: 4, borderRadius: 12, gap: 4 }}>
            <button
              onClick={() => { setActiveYear(3); setSelectedTech('All'); }}
              style={{
                padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 700, transition: 'all 0.2s',
                background: activeYear === 3 ? '#faf7f4' : 'transparent',
                color: activeYear === 3 ? '#5b52e8' : '#57534e',
                boxShadow: activeYear === 3 ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
              }}
            >
              3rd Year Projects
            </button>
            <button
              onClick={() => { setActiveYear(4); setSelectedTech('All'); }}
              style={{
                padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', fontSize: 14, fontWeight: 700, transition: 'all 0.2s',
                background: activeYear === 4 ? '#faf7f4' : 'transparent',
                color: activeYear === 4 ? '#5b52e8' : '#57534e',
                boxShadow: activeYear === 4 ? '0 2px 6px rgba(0,0,0,0.06)' : 'none'
              }}
            >
              4th Year Projects (Advanced/ML/Web)
            </button>
          </div>

          {/* Search bar */}
          <div style={{ width: 280, position: 'relative' }}>
            <span style={{ position: 'absolute', left: 12, top: 10, color: '#a8a29e' }}>🔍</span>
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '9px 12px 9px 34px', borderRadius: 10, border: '1px solid #cdc8c0',
                background: '#faf7f4', color: '#1c1917', fontSize: 13, outline: 'none', boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* Tech Stack filter pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', background: '#faf7f4', border: '1px solid #cdc8c0', padding: '12px 16px', borderRadius: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#78716c', display: 'flex', alignItems: 'center', marginRight: 6 }}>TECH FILTER:</span>
          {availableTechs.map(tech => (
            <button
              key={tech}
              onClick={() => setSelectedTech(tech)}
              style={{
                padding: '5px 12px', borderRadius: 8, border: '1px solid transparent', cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', fontSize: 11, fontWeight: 600, transition: 'all 0.15s',
                background: selectedTech === tech ? '#5b52e8' : '#efece7',
                color: selectedTech === tech ? 'white' : '#57534e',
                borderColor: selectedTech === tech ? '#5b52e8' : '#cdc8c0'
              }}
            >
              {tech}
            </button>
          ))}
        </div>

      </div>

      {/* Grid List of Projects */}
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {filteredProjects.length === 0 ? (
          <div style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: '48px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>📁</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 4px', color: '#1c1917' }}>No Projects Found</h3>
            <p style={{ fontSize: 14, color: '#a8a29e', margin: 0 }}>Try clearing your technology filters or adjusting search terms.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 20 }}>
            {filteredProjects.map(proj => {
              // Color mapping for difficulty levels
              const diffColors = proj.difficulty === 'Easy'
                ? { bg: 'rgba(22,163,74,0.1)', text: '#16a34a' }
                : proj.difficulty === 'Medium'
                ? { bg: 'rgba(217,119,6,0.1)', text: '#d97706' }
                : { bg: 'rgba(220,38,38,0.1)', text: '#dc2626' };

              return (
                <div key={proj.id} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 20, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.02)', position: 'relative' }}>
                  
                  {/* Top info row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20, background: 'rgba(91,82,232,0.08)', color: '#5b52e8', border: '1.5px solid rgba(91,82,232,0.18)' }}>
                      Year {proj.year_suitability} Syllabus
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20, background: diffColors.bg, color: diffColors.text }}>
                      {proj.difficulty} Complexity
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>
                      {proj.title}
                    </h2>
                    <p style={{ fontSize: 13, color: '#57534e', lineHeight: 1.5, margin: 0 }}>
                      {proj.description}
                    </p>
                  </div>

                  {/* Tech stack badges */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {proj.tech_stack.map((tech, idx) => (
                      <span key={idx} style={{ fontSize: 10, fontWeight: 600, padding: '3px 8px', background: '#efece7', color: '#57534e', borderRadius: 6, border: '1px solid #dedad3' }}>
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Key features bullet points */}
                  {proj.key_features && proj.key_features.length > 0 && (
                    <div style={{ background: 'rgba(87,83,78,0.04)', padding: '12px 16px', borderRadius: 12, border: '1.5px dashed #cdc8c0' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#78716c', display: 'block', marginBottom: 6 }}>KEY MODULES:</span>
                      <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: '#1c1917', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {proj.key_features.map((feature, idx) => (
                          <li key={idx} style={{ lineHeight: 1.4 }}>{feature}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Download button row */}
                  <div style={{ marginTop: 'auto', paddingTop: 12 }}>
                    <a
                      href={proj.download_url}
                      download
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%',
                        padding: '12px', borderRadius: 12, border: 'none', background: '#5b52e8', color: 'white',
                        fontSize: 13, fontWeight: 700, textDecoration: 'none', textAlign: 'center',
                        boxShadow: '0 2px 8px rgba(91,82,232,0.20)', transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#4f47d0')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = '#5b52e8')}
                    >
                      <span>📥</span> Download Project Source ZIP
                    </a>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
