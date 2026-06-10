'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface HRContact {
  id: string;
  name: string;
  designation: string;
  company: string;
  email: string;
  linkedin_url?: string;
  location: string;
  company_type: string;
  domain: string;
}

export default function HRDatabasePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState('free');
  const [contacts, setContacts] = useState<HRContact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<HRContact[]>([]);
  
  // Search & Filter State
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedDomain, setSelectedDomain] = useState('All');

  // Cold Email Generator Modal State
  const [emailModal, setEmailModal] = useState<HRContact | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);

  // Form Inputs for Cold Email
  const [emailDomain, setEmailDomain] = useState('Web Development');
  const [emailExp, setEmailExp] = useState('Fresher (BTech)');
  const [emailTone, setEmailTone] = useState('Professional');
  const [emailProject, setEmailProject] = useState('');
  const [emailError, setEmailError] = useState('');

  // 1. Fetch user subscription profile and data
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

        // Only query Supabase if Pro/Premium (otherwise RLS will block and return empty)
        if (creditData.plan && creditData.plan !== 'free') {
          const { data: hrData, error } = await supabase
            .from('hr_details')
            .select('*')
            .order('company', { ascending: true });
          
          if (!error && hrData) {
            setContacts(hrData);
            setFilteredContacts(hrData);
          }
        }
      } catch (err) {
        console.error('[HR Page Init]', err);
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [router]);

  // 2. Filter contacts reactively
  useEffect(() => {
    let result = contacts;

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.designation.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q)
      );
    }

    // City Filter
    if (selectedCity !== 'All') {
      result = result.filter(c => c.location === selectedCity);
    }

    // Company Type Filter
    if (selectedType !== 'All') {
      result = result.filter(c => c.company_type === selectedType);
    }

    // Domain Filter
    if (selectedDomain !== 'All') {
      result = result.filter(c => c.domain === selectedDomain);
    }

    setFilteredContacts(result);
  }, [search, selectedCity, selectedType, selectedDomain, contacts]);

  // 3. Generate Cold Email
  const handleGenerateEmail = async () => {
    if (!emailModal) return;
    setGenerating(true);
    setEmailError('');
    setGeneratedEmail('');
    setEmailCopied(false);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setEmailError('Session expired. Please sign in again.');
        return;
      }

      const res = await fetch('/api/ai-generate/cold-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          hrName: emailModal.name,
          companyName: emailModal.company,
          domain: emailDomain,
          experience: emailExp,
          tone: emailTone,
          highlightProject: emailProject,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate email.');
      }

      setGeneratedEmail(data.email);
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setGenerating(false);
    }
  };

  // 4. Copy to Clipboard helpers
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyGeneratedEmail = () => {
    navigator.clipboard.writeText(generatedEmail);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  // Unique list values for filters
  const cities = ['All', 'Bangalore', 'Delhi NCR', 'Hyderabad', 'Mumbai', 'Pune', 'Chennai', 'Noida'];
  const types = ['All', 'Startup', 'MNC', 'Mid-size'];
  const domains = ['All', 'Fintech', 'E-commerce', 'SaaS', 'IT'];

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
    const mockContacts = [
      { name: 'Sanjana Sen', designation: 'Technical Recruiter', company: 'Razorpay', email: 'sanj***@razorpay.com', location: 'Bangalore', type: 'Startup', domain: 'Fintech' },
      { name: 'Karthik Prabhu', designation: 'Talent Scout Manager', company: ' CRED', email: 'kart***@cred.club', location: 'Bangalore', type: 'Startup', domain: 'Fintech' },
      { name: 'Preeti Sharma', designation: 'HR lead & People', company: 'Google India', email: 'pree***@google.com', location: 'Hyderabad', type: 'MNC', domain: 'IT' },
      { name: 'Venkatesh Rao', designation: 'Lead Recruiter', company: 'Infosys', email: 'venk***@infosys.com', location: 'Pune', type: 'MNC', domain: 'IT' },
    ];

    return (
      <div style={{ padding: '32px 24px 60px', background: '#efece7', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
        {/* Header (unblurred) */}
        <div style={{ maxWidth: 1040, margin: '0 auto 32px' }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>HR Recruiter Database 👥</h1>
          <p style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 15, color: '#57534e', margin: 0 }}>
            Browse recruiter emails and LinkedIn information across Indian Startups, MNCs, and SaaS companies to send cold emails.
          </p>
        </div>

        {/* Blurred Content */}
        <div style={{ maxWidth: 1040, margin: '0 auto', filter: 'blur(7px)', pointerEvents: 'none', userSelect: 'none' }}>
          {/* Mock filters */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
            <div style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 12, width: 240 }}>Search companies...</div>
            <div style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 12 }}>Filter City</div>
            <div style={{ padding: '12px 16px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 12 }}>Filter Domain</div>
          </div>

          {/* Mock Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {mockContacts.map((c, i) => (
              <div key={i} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: 22 }}>
                <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#5b52e8' }} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: '#57534e' }}>{c.designation}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                  <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 8, background: '#dedad3' }}>{c.company}</span>
                  <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 8, background: '#dedad3' }}>{c.location}</span>
                </div>
                <div style={{ borderTop: '1px solid #dedad3', paddingTop: 12, fontSize: 13 }}>{c.email}</div>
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
              👑
            </div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>Unlock 1000+ HR Contacts</h2>
            <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.5, margin: '0 0 24px' }}>
              Gain direct access to HR emails & LinkedIn profiles for major startups, MNCs, and SaaS companies in India. Generate response-optimized cold emails instantly using our AI assistant.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28, background: 'rgba(91,82,232,0.04)', padding: '16px 20px', borderRadius: 14, border: '1.5px dashed rgba(91,82,232,0.18)' }}>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> 1000+ Direct HR Recruiter Contact Database</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Interactive search by role, company, or domain</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> AI Cold Email Writer (personalized per Recruiter)</div>
              <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Download ready BTech projects for your resume</div>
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
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: '#1c1917', margin: '0 0 8px' }}>Recruiter HR Database 👥</h1>
        <p style={{ fontSize: 15, color: '#57534e', margin: 0 }}>
          Find active recruiter contacts at top startups and MNCs in India. Select any contact to generate a personalized cold email using AI.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div style={{ maxWidth: 1120, margin: '0 auto 24px', background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 16, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', gap: 12, width: '100%', flexWrap: 'wrap' }}>
          {/* Search Box */}
          <div style={{ flex: 1, minWidth: 260, position: 'relative' }}>
            <span style={{ position: 'absolute', left: 14, top: 12, color: '#a8a29e', fontSize: 16 }}>🔍</span>
            <input
              type="text"
              placeholder="Search by name, company, role, or tech domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '11px 16px 11px 40px', borderRadius: 12, border: '1px solid #cdc8c0',
                background: '#efece7', color: '#1c1917', fontSize: 14, outline: 'none', boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        {/* Dropdowns */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', borderTop: '1px solid #e8e4de', paddingTop: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#78716c' }}>CITY LOCATION</span>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none' }}
            >
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#78716c' }}>COMPANY TYPE</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none' }}
            >
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#78716c' }}>TECH DOMAIN</span>
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none' }}
            >
              {domains.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#5b52e8', background: 'rgba(91,82,232,0.09)', padding: '6px 12px', borderRadius: 20, border: '1px solid rgba(91,82,232,0.15)' }}>
              Found {filteredContacts.length} Recruiter Leads
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Recruiter Cards */}
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {filteredContacts.length === 0 ? (
          <div style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: '48px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🔍</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 4px', color: '#1c1917' }}>No Recruiters Found</h3>
            <p style={{ fontSize: 14, color: '#a8a29e', margin: 0 }}>Try clearing your filters or adjusting your search term.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
            {filteredContacts.map(c => {
              const gradNum = c.name.charCodeAt(0) % 5;
              const gradients = [
                'linear-gradient(135deg, #3b82f6, #60a5fa)',
                'linear-gradient(135deg, #10b981, #34d399)',
                'linear-gradient(135deg, #f59e0b, #fbbf24)',
                'linear-gradient(135deg, #8b5cf6, #a78bfa)',
                'linear-gradient(135deg, #ec4899, #f472b6)',
              ];
              const avatarBg = gradients[gradNum];
              const initials = c.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

              return (
                <div key={c.id} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: '22px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', transition: 'all 0.2s', position: 'relative' }}>
                  
                  {/* Top: Photo & Name */}
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 14 }}>
                    <div style={{ width: 46, height: 46, borderRadius: '50%', background: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14, boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
                      {initials}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1c1917', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</h3>
                      <p style={{ fontSize: 12, color: '#57534e', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.designation}</p>
                    </div>
                  </div>

                  {/* Company and Filters Badges */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: 'rgba(91,82,232,0.1)', color: '#5b52e8', border: '1px solid rgba(91,82,232,0.18)' }}>
                      {c.company}
                    </span>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: 'rgba(87,83,78,0.08)', color: '#57534e' }}>
                      📍 {c.location}
                    </span>
                    <span style={{ fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 6, background: 'rgba(87,83,78,0.08)', color: '#57534e' }}>
                      💼 {c.company_type}
                    </span>
                  </div>

                  {/* Contact Info (Row) */}
                  <div style={{ background: '#efece7', padding: '12px 14px', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, fontSize: 13 }}>
                    <span style={{ color: '#1c1917', fontWeight: 500, fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 190 }} title={c.email}>
                      {c.email}
                    </span>
                    <button
                      onClick={() => copyText(c.email, c.id)}
                      style={{ padding: '4px 10px', borderRadius: 8, border: 'none', background: copiedId === c.id ? '#16a34a' : '#5b52e8', color: 'white', fontSize: 11, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', flexShrink: 0 }}
                    >
                      {copiedId === c.id ? 'Copied! ✓' : 'Copy'}
                    </button>
                  </div>

                  {/* Action Row */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                    {c.linkedin_url && (
                      <a
                        href={c.linkedin_url}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 38, height: 38, borderRadius: 10, border: '1px solid #cdc8c0', background: 'white', textDecoration: 'none', transition: 'all 0.2s', flexShrink: 0 }}
                        title="View LinkedIn Profile"
                      >
                        <span style={{ fontSize: 16, fontWeight: 'bold', color: '#0077b5' }}>in</span>
                      </a>
                    )}
                    <button
                      onClick={() => setEmailModal(c)}
                      style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: '1.5px solid rgba(91,82,232,0.3)', background: 'white', color: '#5b52e8', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    >
                      <span>✉</span> Write Cold Email
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── COLD EMAIL GENERATOR MODAL ─── */}
      {emailModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          {/* Backdrop */}
          <div onClick={() => setEmailModal(null)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />

          {/* Modal Content */}
          <div style={{ position: 'relative', background: '#faf7f4', border: '1.5px solid #cdc8c0', borderRadius: 24, padding: 32, maxWidth: 640, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', gap: 24, boxSizing: 'border-box' }}>
            
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e8e4de', paddingBottom: 16 }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#5b52e8', letterSpacing: '0.05em' }}>AI COLD OUTREACH</span>
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 800, color: '#1c1917', margin: '4px 0 2px' }}>Email to {emailModal.name}</h2>
                <p style={{ fontSize: 12, color: '#57534e', margin: 0 }}>Target Company: <b>{emailModal.company}</b></p>
              </div>
              <button
                onClick={() => setEmailModal(null)}
                style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#a8a29e', padding: 4 }}
              >
                ✕
              </button>
            </div>

            {/* If email is already generated, show the outcome with options to regenerate */}
            {generatedEmail ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1c1917' }}>Generated Email Content:</span>
                  <button
                    onClick={copyGeneratedEmail}
                    style={{ padding: '8px 18px', borderRadius: 10, border: 'none', background: emailCopied ? '#16a34a' : '#5b52e8', color: 'white', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <span>{emailCopied ? '✓' : '📋'}</span> {emailCopied ? 'Copied Email!' : 'Copy to Clipboard'}
                  </button>
                </div>

                <div style={{ background: '#efece7', border: '1px solid #cdc8c0', borderRadius: 14, padding: 20, fontSize: 14, color: '#1c1917', lineHeight: 1.6, whiteSpace: 'pre-wrap', fontFamily: 'monospace', maxHeight: 320, overflowY: 'auto' }}>
                  {generatedEmail}
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                  <button
                    onClick={() => setGeneratedEmail('')}
                    style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid #cdc8c0', background: 'white', color: '#57534e', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    Adjust Options / Rewrite
                  </button>
                  <button
                    onClick={handleGenerateEmail}
                    disabled={generating}
                    style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: '#5b52e8', color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', opacity: generating ? 0.7 : 1 }}
                  >
                    {generating ? 'Regenerating...' : 'Regenerate Email'}
                  </button>
                </div>
              </div>
            ) : (
              // Show Form Configuration
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#57534e' }}>TARGET DOMAIN</label>
                    <select
                      value={emailDomain}
                      onChange={(e) => setEmailDomain(e.target.value)}
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none' }}
                    >
                      <option value="Web Development">Web Development</option>
                      <option value="Frontend Development">Frontend Development</option>
                      <option value="Backend Development">Backend Development</option>
                      <option value="Mobile App Development">Mobile App Dev</option>
                      <option value="Data Science & ML">Data Science / ML</option>
                      <option value="UI/UX Design">UI/UX Design</option>
                      <option value="Data Analyst">Data Analyst</option>
                      <option value="DevOps & Cloud">DevOps / Cloud</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#57534e' }}>EXPERIENCE LEVEL</label>
                    <select
                      value={emailExp}
                      onChange={(e) => setEmailExp(e.target.value)}
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none' }}
                    >
                      <option value="Internship (College Student)">Looking for Internship</option>
                      <option value="Fresher (BTech Student)">Entry Level / Fresher</option>
                      <option value="Junior Dev (1-2 years experience)">1-2 Years Experience</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#57534e' }}>EMAIL TONE</label>
                    <select
                      value={emailTone}
                      onChange={(e) => setEmailTone(e.target.value)}
                      style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none' }}
                    >
                      <option value="Professional">Professional (Standard)</option>
                      <option value="Confident & Value-driven">Confident & Direct</option>
                      <option value="Creative & Enthusiastic">Creative & Catchy</option>
                      <option value="Brief & Casual">Short & Friendly</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#57534e' }}>AI CREDIT COST</label>
                    <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(91,82,232,0.06)', border: '1px solid rgba(91,82,232,0.15)', color: '#5b52e8', fontSize: 13, fontWeight: 600 }}>
                      ⚡ 1 Credit per generation
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#57534e' }}>HIGHLIGHT PROJECT / KEY SKILL</label>
                  <textarea
                    placeholder="e.g. Next.js SaaS app with Stripe, ML Crop yield prediction model with 92% accuracy, etc. (Highly recommended to make email specific)"
                    value={emailProject}
                    onChange={(e) => setEmailProject(e.target.value)}
                    rows={3}
                    style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid #cdc8c0', background: '#efece7', color: '#1c1917', fontSize: 13, outline: 'none', resize: 'none', boxSizing: 'border-box', fontFamily: 'DM Sans, sans-serif' }}
                  />
                </div>

                {emailError && (
                  <div style={{ color: '#dc2626', fontSize: 13, fontWeight: 600, background: '#fff5f5', border: '1px solid #fecaca', padding: '10px 12px', borderRadius: 8 }}>
                    ⚠️ {emailError}
                  </div>
                )}

                <button
                  onClick={handleGenerateEmail}
                  disabled={generating}
                  style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: '#5b52e8', color: 'white', fontSize: 14, fontWeight: 700, cursor: generating ? 'not-allowed' : 'pointer', transition: 'background 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 12px rgba(91,82,232,0.25)', opacity: generating ? 0.7 : 1 }}
                >
                  {generating ? (
                    <>
                      <div className="mini-spinner" /> Generating with Llama 3...
                    </>
                  ) : (
                    <>✍ Generate Email Template</>
                  )}
                </button>

              </div>
            )}
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .mini-spinner { width: 14px; height: 14px; border: 2px solid white; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

    </div>
  );
}
