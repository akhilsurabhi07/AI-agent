'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface HRContact {
  id: string;
  name: string;
  designation: string;
  company: string;
  email: string;
  linkedin_url?: string;
  location: string;
  company_type: 'Startup' | 'MNC' | 'Mid-size';
  domain: string;
}

const mockContacts: HRContact[] = [
  { id: '1', name: 'Anjali Sharma', designation: 'Talent Acquisition Partner', company: 'Zerodha', email: 'anjali.sharma@zerodha.com', linkedin_url: 'https://linkedin.com/in/anjali-sharma-recruiter', location: 'Bangalore', company_type: 'Startup', domain: 'Fintech' },
  { id: '2', name: 'Rohan Mehta', designation: 'Lead Technical Recruiter', company: 'Razorpay', email: 'rohan.mehta@razorpay.com', linkedin_url: 'https://linkedin.com/in/rohan-mehta-talent', location: 'Bangalore', company_type: 'Startup', domain: 'Fintech' },
  { id: '3', name: 'Sneha Reddy', designation: 'HR Head & People Ops', company: 'CRED', email: 'sneha.reddy@cred.club', linkedin_url: 'https://linkedin.com/in/sneha-reddy-people', location: 'Bangalore', company_type: 'Startup', domain: 'Fintech' },
  { id: '4', name: 'Vikram Malhotra', designation: 'Senior HR Manager', company: 'Swiggy', email: 'vikram.m@swiggy.in', linkedin_url: 'https://linkedin.com/in/vikram-malhotra-hr', location: 'Bangalore', company_type: 'Startup', domain: 'E-commerce' },
  { id: '5', name: 'Pooja Patel', designation: 'Technical Recruiter', company: 'Zomato', email: 'pooja.patel@zomato.com', linkedin_url: 'https://linkedin.com/in/pooja-patel-zomato', location: 'Delhi NCR', company_type: 'Startup', domain: 'E-commerce' },
  { id: '6', name: 'Abhishek Nair', designation: 'Lead Recruiter', company: 'Flipkart', email: 'abhishek.nair@flipkart.com', linkedin_url: 'https://linkedin.com/in/abhishek-nair-flipkart', location: 'Bangalore', company_type: 'MNC', domain: 'E-commerce' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] as const }
  })
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } }
};

export default function CareerHubPage() {
  const [contacts, setContacts] = useState<HRContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState('free');
  
  // Filters
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  // Cold Email Generator Modal State
  const [activeRecruiter, setActiveRecruiter] = useState<HRContact | null>(null);
  const [genDomain, setGenDomain] = useState('');
  const [genExp, setGenExp] = useState('Entry-level (0-2 years)');
  const [genTone, setGenTone] = useState('Professional');
  const [genProject, setGenProject] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch plan & recruiter data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setLoading(false);
          return;
        }

        // Fetch user plan
        const res = await fetch('/api/credits', {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        const creditData = await res.json();
        const userPlan = creditData.plan ?? 'free';
        setPlan(userPlan);

        if (userPlan !== 'free') {
          // User is Pro/Premium, fetch live HR database contacts
          const { data, error } = await supabase
            .from('hr_details')
            .select('*')
            .order('name', { ascending: true });

          if (error) throw error;
          if (data && data.length > 0) {
            setContacts(data);
          } else {
            setContacts([]);
          }
        } else {
          // Free users see mock preview list
          setContacts(mockContacts);
        }
      } catch (err) {
        console.error('Error fetching Career Hub data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Prefill generator domain field when recruiter changes
  useEffect(() => {
    if (activeRecruiter) {
      setGenDomain(activeRecruiter.domain === 'IT' ? 'Software Development' : activeRecruiter.domain);
      setGeneratedEmail('');
      setErrorMsg('');
    }
  }, [activeRecruiter]);

  // Unique list values for filter selectors
  const cities = ['All', ...Array.from(new Set(contacts.map(c => c.location)))];
  const domains = ['All', ...Array.from(new Set(contacts.map(c => c.domain)))];

  // Filtering Logic
  const filteredContacts = contacts.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.designation.toLowerCase().includes(search.toLowerCase()) ||
      c.domain.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = selectedType === 'All' || c.company_type === selectedType;
    const matchesCity = selectedCity === 'All' || c.location === selectedCity;
    const matchesDomain = selectedDomain === 'All' || c.domain === selectedDomain;

    return matchesSearch && matchesType && matchesCity && matchesDomain;
  });

  const handleGenerateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecruiter) return;
    setGenerating(true);
    setErrorMsg('');
    setGeneratedEmail('');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('You must be signed in.');

      const response = await fetch('/api/ai-generate/cold-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          hrName: activeRecruiter.name,
          companyName: activeRecruiter.company,
          domain: genDomain,
          experience: genExp,
          tone: genTone,
          highlightProject: genProject,
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Failed to generate email');
      }

      setGeneratedEmail(resData.email);
    } catch (err: any) {
      setErrorMsg(err.message || 'Something went wrong. Please check your credit balance and try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = (text: string, type: 'subject' | 'body') => {
    navigator.clipboard.writeText(text);
    if (type === 'subject') {
      setCopiedSubject(true);
      setTimeout(() => setCopiedSubject(false), 2000);
    } else {
      setCopiedBody(true);
      setTimeout(() => setCopiedBody(false), 2000);
    }
  };

  // Helper to split generated email subject vs body
  const parseGeneratedEmail = () => {
    if (!generatedEmail) return { subject: '', body: '' };
    const lines = generatedEmail.split('\n');
    let subject = '';
    let bodyLines: string[] = [];
    let isBody = false;

    for (let line of lines) {
      if (line.toLowerCase().startsWith('subject:')) {
        subject = line.replace(/subject:\s*/i, '').trim();
      } else if (line.trim() === '') {
        if (subject) isBody = true;
      } else {
        if (!subject && !isBody) {
          // If no Subject line was explicitly returned first, just default
          subject = `Application for Job Role at ${activeRecruiter?.company}`;
          isBody = true;
        }
        bodyLines.push(line);
      }
    }

    return {
      subject: subject || `Job Opportunity / Referral Request at ${activeRecruiter?.company}`,
      body: bodyLines.join('\n').trim()
    };
  };

  const emailParts = parseGeneratedEmail();

  return (
    <div style={{ padding: '32px 24px 80px', background: '#efece7', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' }}>
      
      {/* Page Header */}
      <div style={{ maxWidth: 1040, margin: '0 auto 32px' }}>
        <DashboardHeader
          title="Career Hub 👥"
          subtitle="Access verified recruiter and HR contacts at top tech companies. Instantly generate optimized, highly personalized cold outreach emails using AI."
          plan={plan}
        />
      </div>

      <div style={{ maxWidth: 1040, margin: '0 auto', position: 'relative' }}>
        
        {/* Filters Panel */}
        <div style={{
          display: 'flex',
          gap: 12,
          marginBottom: 24,
          flexWrap: 'wrap',
          alignItems: 'center',
          filter: plan === 'free' ? 'blur(4px)' : 'none',
          pointerEvents: plan === 'free' ? 'none' : 'auto'
        }}>
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <input
              type="text"
              placeholder="Search by name, company, or domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 42px',
                background: '#faf7f4',
                border: '1.5px solid #cdc8c0',
                borderRadius: '12px',
                fontSize: '14px',
                outline: 'none',
                fontFamily: 'inherit',
                color: '#1c1917',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s'
              }}
            />
            <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontSize: 16, color: '#a8a29e' }}>🔍</span>
          </div>

          {/* Company Type Filters */}
          <div style={{ display: 'flex', gap: 6, background: '#e8e4de', padding: 4, borderRadius: 10 }}>
            {['All', 'Startup', 'Mid-size', 'MNC'].map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: 'none',
                  background: selectedType === type ? '#faf7f4' : 'transparent',
                  color: selectedType === type ? '#1c1917' : '#78716c',
                  fontWeight: selectedType === type ? 700 : 500,
                  fontSize: 13,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                {type}
              </button>
            ))}
          </div>

          {/* City Selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{
                padding: '12px 32px 12px 16px',
                background: '#faf7f4',
                border: '1.5px solid #cdc8c0',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 600,
                outline: 'none',
                color: '#1c1917',
                appearance: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">📍 All Cities</option>
              {cities.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: 10 }}>▼</span>
          </div>

          {/* Domain Selector */}
          <div style={{ position: 'relative' }}>
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              style={{
                padding: '12px 32px 12px 16px',
                background: '#faf7f4',
                border: '1.5px solid #cdc8c0',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 600,
                outline: 'none',
                color: '#1c1917',
                appearance: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">🏷️ All Domains</option>
              {domains.filter(d => d !== 'All').map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: 10 }}>▼</span>
          </div>
        </div>

        {/* Contacts Grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 18 }}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} style={{ background: '#faf7f4', border: '1px solid #cdc8c0', borderRadius: 18, padding: 22, height: 190, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#dedad3' }} className="shimmer" />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ height: 16, background: '#dedad3', width: '60%' }} className="shimmer" />
                    <div style={{ height: 12, background: '#dedad3', width: '40%' }} className="shimmer" />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <div style={{ height: 20, background: '#dedad3', width: 80, borderRadius: 6 }} className="shimmer" />
                  <div style={{ height: 20, background: '#dedad3', width: 70, borderRadius: 6 }} className="shimmer" />
                </div>
                <div style={{ height: 1, background: '#e8e4de', marginTop: 8 }} />
                <div style={{ height: 36, background: '#dedad3', borderRadius: 10 }} className="shimmer" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 18,
              filter: plan === 'free' ? 'blur(6px)' : 'none',
              pointerEvents: plan === 'free' ? 'none' : 'auto',
              userSelect: plan === 'free' ? 'none' : 'auto'
            }}
          >
            {filteredContacts.map((c, i) => (
              <motion.div
                key={c.id}
                custom={i}
                variants={fadeUp}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                style={{
                  background: '#faf7f4',
                  border: '1.5px solid #cdc8c0',
                  borderRadius: 18,
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div>
                  {/* Recruiter Identity */}
                  <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
                    <div style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      fontWeight: 700,
                      color: 'white',
                      boxShadow: '0 2px 8px rgba(91,82,232,0.2)'
                    }}>
                      {c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1c1917', margin: '0 0 3px' }}>{c.name}</h3>
                      <p style={{ fontSize: 12, color: '#78716c', margin: 0 }}>{c.designation}</p>
                    </div>
                  </div>

                  {/* Company & Tags Row */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 8, background: 'rgba(91,82,232,0.08)', color: '#5b52e8', border: '1px solid rgba(91,82,232,0.12)' }}>
                      🏢 {c.company}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 8, background: '#e8e4de', color: '#57534e' }}>
                      📍 {c.location}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 8, background: '#e8e4de', color: '#57534e' }}>
                      🏷️ {c.domain}
                    </span>
                  </div>
                </div>

                {/* Contact Actions */}
                <div style={{ borderTop: '1px solid #e8e4de', paddingTop: 16, marginTop: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 12, fontFamily: 'monospace', color: '#78716c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
                      ✉️ {c.email}
                    </span>
                    {c.linkedin_url && (
                      <a
                        href={c.linkedin_url}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: 12, color: '#0077b5', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}
                      >
                        LinkedIn ↗
                      </a>
                    )}
                  </div>

                  <button
                    onClick={() => setActiveRecruiter(c)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: 'none',
                      background: '#5b52e8',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      boxShadow: '0 2px 8px rgba(91,82,232,0.18)',
                      transition: 'background 0.2s'
                    }}
                  >
                    <span>⚡</span> Write Cold Email
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Free Plan Locked Screen Overlay */}
        {!loading && plan === 'free' && (
          <div style={{
            position: 'absolute',
            inset: '-10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px 16px',
            zIndex: 20,
            pointerEvents: 'auto'
          }}>
            <div style={{
              background: 'rgba(250, 247, 244, 0.96)',
              backdropFilter: 'blur(16px)',
              border: '2px solid rgba(91,82,232,0.25)',
              borderRadius: 24,
              padding: '44px 36px',
              maxWidth: 480,
              width: '100%',
              textAlign: 'center',
              boxShadow: '0 12px 45px rgba(91,82,232,0.18)',
            }}>
              <div style={{
                width: 60,
                height: 60,
                borderRadius: 18,
                background: 'linear-gradient(135deg, #5b52e8, #a78bfa)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 4px 14px rgba(91,82,232,0.30)',
                fontSize: 26
              }}>
                🔒
              </div>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#1c1917', margin: '0 0 10px' }}>Unlock Career Hub</h2>
              <p style={{ fontSize: 14, color: '#57534e', lineHeight: 1.6, margin: '0 0 24px' }}>
                Upgrade to Pro to search, filter, and access our database of direct recruiter contacts. Instantly write hyper-personalized cold emails using our integrated AI generator.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28, background: 'rgba(91,82,232,0.04)', padding: '16px 20px', borderRadius: 14, border: '1.5px dashed rgba(91,82,232,0.18)' }}>
                <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> 1000+ Direct Recruiter & HR Contacts at top tech companies</div>
                <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> Filters by startup/MNC type, cities, and tech domains</div>
                <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: '#1c1917' }}><span style={{ color: '#5b52e8', fontWeight: 'bold' }}>✓</span> AI Cold Email Writer (personalized for target company type & roles)</div>
              </div>

              <Link href="/dashboard/settings" style={{
                display: 'block',
                textDecoration: 'none',
                width: '100%',
                padding: '14px',
                borderRadius: 12,
                border: 'none',
                background: '#5b52e8',
                color: 'white',
                fontWeight: 700,
                fontSize: 14,
                textAlign: 'center',
                boxShadow: '0 4px 12px rgba(91,82,232,0.25)',
                transition: 'background 0.2s',
                boxSizing: 'border-box'
              }}>
                Upgrade to Pro — ₹79/mo
              </Link>
              <p style={{ fontSize: 11, color: '#a8a29e', marginTop: 12, margin: '12px 0 0' }}>Get instant access to all premium features.</p>
            </div>
          </div>
        )}
      </div>

      {/* Cold Email Generator Slide-over Modal */}
      <AnimatePresence>
        {activeRecruiter && (
          <>
            {/* Modal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveRecruiter(null)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.4)',
                backdropFilter: 'blur(4px)',
                zIndex: 100,
                cursor: 'pointer'
              }}
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              style={{
                position: 'fixed',
                top: '6%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '90%',
                maxWidth: 620,
                maxHeight: '88vh',
                background: '#faf7f4',
                border: '1.5px solid #cdc8c0',
                borderRadius: 24,
                boxShadow: '0 20px 50px rgba(0,0,0,0.15)',
                zIndex: 101,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                padding: '28px'
              }}
            >
              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e8e4de', paddingBottom: 16, marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1c1917', margin: '0 0 4px', fontFamily: 'Syne, sans-serif' }}>AI Cold Email Writer ⚡</h2>
                  <p style={{ fontSize: 13, color: '#78716c', margin: 0 }}>
                    Crafting email to <strong>{activeRecruiter.name}</strong> ({activeRecruiter.designation} at <strong>{activeRecruiter.company}</strong>)
                  </p>
                </div>
                <button
                  onClick={() => setActiveRecruiter(null)}
                  style={{
                    background: '#e8e4de',
                    border: 'none',
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: 16,
                    color: '#78716c',
                    transition: 'all 0.15s'
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Modal Form */}
              <form onSubmit={handleGenerateEmail} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                
                {/* Domain & Experience Level in a 2-column layout */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#1c1917', display: 'block', marginBottom: 6 }}>Target Role / Domain</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Software Engineer"
                      value={genDomain}
                      onChange={(e) => setGenDomain(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        background: 'white',
                        border: '1.5px solid #cdc8c0',
                        borderRadius: 10,
                        fontSize: 13,
                        outline: 'none',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: '#1c1917', display: 'block', marginBottom: 6 }}>Your Experience Level</label>
                    <select
                      value={genExp}
                      onChange={(e) => setGenExp(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        background: 'white',
                        border: '1.5px solid #cdc8c0',
                        borderRadius: 10,
                        fontSize: 13,
                        outline: 'none',
                        boxSizing: 'border-box',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Internship/Fresh Graduate">Internship / Fresh Grad</option>
                      <option value="Entry-level (0-2 years)">Entry-level (0-2 yrs)</option>
                      <option value="Mid-level (2-5 years)">Mid-level (2-5 yrs)</option>
                      <option value="Senior-level (5+ years)">Senior-level (5+ yrs)</option>
                    </select>
                  </div>
                </div>

                {/* Email Tone selection */}
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#1c1917', display: 'block', marginBottom: 6 }}>Email Tone</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {['Professional', 'Direct & Confident', 'Creative & Passionate', 'Short & Casual'].map(t => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setGenTone(t)}
                        style={{
                          padding: '10px 6px',
                          borderRadius: 8,
                          border: '1.5px solid',
                          borderColor: genTone === t ? '#5b52e8' : '#cdc8c0',
                          background: genTone === t ? 'rgba(91,82,232,0.06)' : 'white',
                          color: genTone === t ? '#5b52e8' : '#78716c',
                          fontWeight: genTone === t ? 700 : 500,
                          fontSize: 11,
                          cursor: 'pointer',
                          transition: 'all 0.15s'
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Highlight Project / Skill */}
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: '#1c1917', display: 'block', marginBottom: 6 }}>
                    Key Project or Skill to Highlight <span style={{ color: '#78716c', fontWeight: 500 }}>(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. AI Resume Parser built with Next.js, or my 3 months experience scaling Postgres queries..."
                    value={genProject}
                    onChange={(e) => setGenProject(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      background: 'white',
                      border: '1.5px solid #cdc8c0',
                      borderRadius: 10,
                      fontSize: 13,
                      outline: 'none',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>

                {/* Action button */}
                <button
                  type="submit"
                  disabled={generating}
                  style={{
                    width: '100%',
                    padding: '13px',
                    borderRadius: 12,
                    border: 'none',
                    background: '#5b52e8',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: generating ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 12px rgba(91,82,232,0.22)',
                    transition: 'all 0.2s',
                    marginTop: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8
                  }}
                >
                  {generating ? (
                    <>
                      <svg className="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ animation: 'spin 1s linear infinite' }}>
                        <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="8" />
                      </svg>
                      <span>Generating with AI...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡ Generate Cold Email</span>
                      <span style={{ fontSize: 11, fontWeight: 500, background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: 4 }}>Costs 1 Credit</span>
                    </>
                  )}
                </button>
              </form>

              {/* Error Message */}
              {errorMsg && (
                <div style={{ marginTop: 16, padding: '12px 16px', background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: 10, color: '#991b1b', fontSize: 13, fontWeight: 500 }}>
                  ⚠️ {errorMsg}
                </div>
              )}

              {/* Generated Result */}
              {generatedEmail && (
                <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16, borderTop: '1px solid #e8e4de', paddingTop: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1c1917', margin: 0 }}>Generated Email</h3>
                    <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span>✓</span> Ready to send
                    </span>
                  </div>

                  {/* Subject field */}
                  <div style={{ background: 'white', border: '1px solid #cdc8c0', borderRadius: 10, padding: '12px 14px', position: 'relative' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#78716c', marginBottom: 4 }}>SUBJECT</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1c1917', paddingRight: 60, wordBreak: 'break-word' }}>{emailParts.subject}</div>
                    <button
                      onClick={() => handleCopy(emailParts.subject, 'subject')}
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        padding: '6px 10px',
                        background: '#e8e4de',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        color: copiedSubject ? '#16a34a' : '#1c1917'
                      }}
                    >
                      {copiedSubject ? 'Copied! ✓' : 'Copy'}
                    </button>
                  </div>

                  {/* Body field */}
                  <div style={{ background: 'white', border: '1px solid #cdc8c0', borderRadius: 10, padding: '16px 14px', position: 'relative' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#78716c', marginBottom: 6 }}>EMAIL BODY</div>
                    <pre style={{
                      fontSize: 13,
                      lineHeight: '1.6',
                      color: '#1c1917',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'inherit',
                      margin: 0,
                      paddingRight: 60,
                      wordBreak: 'break-word'
                    }}>{emailParts.body}</pre>
                    <button
                      onClick={() => handleCopy(emailParts.body, 'body')}
                      style={{
                        position: 'absolute',
                        right: 8,
                        top: 8,
                        padding: '6px 10px',
                        background: '#e8e4de',
                        border: 'none',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        cursor: 'pointer',
                        color: copiedBody ? '#16a34a' : '#1c1917'
                      }}
                    >
                      {copiedBody ? 'Copied! ✓' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CSS Animation Keyframes */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes shimmer {
          from { background-position: -200% 0; }
          to { background-position: 200% 0; }
        }
        .shimmer {
          background: linear-gradient(90deg, #e8e4de 25%, #dedad3 50%, #e8e4de 75%);
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
        }
        .spinner {
          display: inline-block;
          border-radius: 50%;
        }
      `}</style>
    </div>
  );
}
