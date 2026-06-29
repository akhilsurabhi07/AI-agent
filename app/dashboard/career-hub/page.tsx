'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import dynamic from 'next/dynamic';
import { Globe, Bot, BarChart, Cloud, Smartphone, Lock, Users, Map as MapIcon, FileText, BookOpen, Crown, Search, MapPin, Tag, Building2, Mail, Zap, Download, Lightbulb, Target, Star, CheckCircle, AlertTriangle } from 'lucide-react';
import { roadmapsData, interviewData } from '@/lib/career-hub-data';
import 'reactflow/dist/style.css';

// Lazy-load ReactFlow to avoid SSR issues
const ReactFlow = dynamic(() => import('reactflow').then(m => m.ReactFlow), { ssr: false });
const Controls = dynamic(() => import('reactflow').then(m => m.Controls), { ssr: false });
const MiniMap = dynamic(() => import('reactflow').then(m => m.MiniMap), { ssr: false });
const Background = dynamic(() => import('reactflow').then(m => m.Background), { ssr: false });

type MainTab = 'hr-contacts' | 'roadmaps' | 'resumes' | 'resources';
type ResourceTab = 'email' | 'interview' | null;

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

const domains = [
  { title: 'Web Development', icon: <Globe size={32} />, desc: 'React, Node.js, and modern full-stack tools.' },
  { title: 'Artificial Intelligence / ML', icon: <Bot size={32} />, desc: 'Python, PyTorch, and deploying machine learning models.' },
  { title: 'Data Science', icon: <BarChart size={32} />, desc: 'SQL, Pandas, Data Visualization, and Statistics.' },
  { title: 'Cloud Computing / DevOps', icon: <Cloud size={32} />, desc: 'AWS, Docker, Kubernetes, and CI/CD pipelines.' },
  { title: 'Mobile App Development', icon: <Smartphone size={32} />, desc: 'React Native, Flutter, Android, and iOS.' },
  { title: 'Cybersecurity', icon: <Lock size={32} />, desc: 'Network security, ethical hacking, and cryptography.' },
];

export default function CareerHubPage() {
  const [tab, setTab] = useState<MainTab>('hr-contacts');
  const [contacts, setContacts] = useState<HRContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState('free');

  const isGold = plan === 'gold' || plan === 'premium';

  // HR Contacts filters
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  // Cold Email Modal
  const [activeRecruiter, setActiveRecruiter] = useState<HRContact | null>(null);
  const [genDomain, setGenDomain] = useState('');
  const [genExp, setGenExp] = useState('Entry-level (0-2 years)');
  const [genTone, setGenTone] = useState('Professional');
  const [genProject, setGenProject] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const [emailError, setEmailError] = useState('');

  // Roadmaps
  const [selectedRoadmap, setSelectedRoadmap] = useState<string | null>(null);
  const [roadmapNodes, setRoadmapNodes] = useState<any[]>([]);
  const [roadmapEdges, setRoadmapEdges] = useState<any[]>([]);

  // Resources
  const [resourceTab, setResourceTab] = useState<ResourceTab>(null);
  const [expandedQ, setExpandedQ] = useState<string | null>(null);

  // Fetch plan & contacts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { setLoading(false); return; }

        const res = await fetch('/api/credits', { headers: { Authorization: `Bearer ${session.access_token}` } });
        const creditData = await res.json();
        const userPlan = creditData.plan ?? 'free';
        setPlan(userPlan);

        if (userPlan !== 'free') {
          const { data, error } = await supabase.from('hr_details').select('*').order('name', { ascending: true });
          if (!error && data && data.length > 0) setContacts(data);
          else setContacts(mockContacts);
        } else {
          setContacts(mockContacts);
        }
      } catch {
        setContacts(mockContacts);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (activeRecruiter) {
      setGenDomain(activeRecruiter.domain === 'IT' ? 'Software Development' : activeRecruiter.domain);
      setGeneratedEmail('');
      setEmailError('');
    }
  }, [activeRecruiter]);

  useEffect(() => {
    if (selectedRoadmap && roadmapsData[selectedRoadmap]) {
      setRoadmapNodes(roadmapsData[selectedRoadmap].nodes);
      setRoadmapEdges(roadmapsData[selectedRoadmap].edges);
    }
  }, [selectedRoadmap]);

  const cities = ['All', ...Array.from(new Set(contacts.map(c => c.location)))];
  const contactDomains = ['All', ...Array.from(new Set(contacts.map(c => c.domain)))];

  const filteredContacts = contacts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.company.toLowerCase().includes(search.toLowerCase()) ||
      c.designation.toLowerCase().includes(search.toLowerCase()) ||
      c.domain.toLowerCase().includes(search.toLowerCase());
    return matchesSearch &&
      (selectedType === 'All' || c.company_type === selectedType) &&
      (selectedCity === 'All' || c.location === selectedCity) &&
      (selectedDomain === 'All' || c.domain === selectedDomain);
  });

  const handleGenerateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecruiter) return;
    setGenerating(true); setEmailError(''); setGeneratedEmail('');
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('You must be signed in.');
      const response = await fetch('/api/ai-generate/cold-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ hrName: activeRecruiter.name, companyName: activeRecruiter.company, domain: genDomain, experience: genExp, tone: genTone, highlightProject: genProject }),
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || 'Failed to generate email');
      setGeneratedEmail(resData.email);
    } catch (err: any) {
      setEmailError(err.message || 'Something went wrong. Please check your credit balance and try again.');
    } finally {
      setGenerating(false);
    }
  };

  const parseGeneratedEmail = () => {
    if (!generatedEmail) return { subject: '', body: '' };
    const lines = generatedEmail.split('\n');
    let subject = '';
    let bodyLines: string[] = [];
    let isBody = false;
    for (const line of lines) {
      if (line.toLowerCase().startsWith('subject:')) {
        subject = line.replace(/subject:\s*/i, '').trim();
      } else if (line.trim() === '') {
        if (subject) isBody = true;
      } else {
        if (!subject && !isBody) { subject = `Application for Job Role at ${activeRecruiter?.company}`; isBody = true; }
        bodyLines.push(line);
      }
    }
    return { subject: subject || `Job Opportunity at ${activeRecruiter?.company}`, body: bodyLines.join('\n').trim() };
  };

  const handleCopy = (text: string, type: 'subject' | 'body') => {
    navigator.clipboard.writeText(text);
    if (type === 'subject') { setCopiedSubject(true); setTimeout(() => setCopiedSubject(false), 2000); }
    else { setCopiedBody(true); setTimeout(() => setCopiedBody(false), 2000); }
  };

  const emailParts = parseGeneratedEmail();

  const TABS = [
    { id: 'hr-contacts' as MainTab, label: <><Users size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> HR Contacts</>, desc: 'Recruiter database + AI cold email' },
    { id: 'roadmaps' as MainTab, label: <><MapIcon size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Roadmaps</>, desc: 'Interactive domain roadmaps' },
    { id: 'resumes' as MainTab, label: <><FileText size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> ATS Resumes</>, desc: 'High-score resume templates' },
    { id: 'resources' as MainTab, label: <><BookOpen size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'text-bottom' }} /> Resources</>, desc: 'Email templates & interview prep' },
  ];

  return (
    <div style={{ padding: 'clamp(12px,3vw,32px) clamp(12px,3vw,24px) 80px', background: 'var(--bg)', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' }}>
      {/* Page Header */}
      <div style={{ maxWidth: 1100, margin: '0 auto 28px' }}>
        <DashboardHeader
          title="Career Hub 🚀"
          subtitle="Your all-in-one career acceleration platform — HR contacts, domain roadmaps, ATS resumes, and interview prep."
          plan={plan}
        />
      </div>

        <div className="career-hub-tabs" style={{ maxWidth: 1100, margin: '0 auto 28px' }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '10px 18px',
                borderRadius: 12,
                border: tab === t.id ? '2px solid var(--accent-primary)' : '1.5px solid var(--border)',
                background: tab === t.id ? 'rgba(200,169,81,0.08)' : 'var(--card)',
                color: tab === t.id ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontWeight: tab === t.id ? 700 : 500,
                fontSize: 14,
                cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif',
                transition: 'all 0.18s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', position: 'relative' }}>

        {/* ── TAB: HR CONTACTS ── */}
        {tab === 'hr-contacts' && (
          <motion.div key="hr" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {/* Filters */}
            <div className="ch-filter-row" style={{
              filter: !isGold ? 'blur(4px)' : 'none',
              pointerEvents: !isGold ? 'none' : 'auto'
            }}>
              <div style={{ position: 'relative', flex: '1 1 280px' }}>
                <input type="text" placeholder="Search by name, company, or domain..."
                  value={search} onChange={e => setSearch(e.target.value)}
                  style={{ width: '100%', padding: '12px 16px 12px 42px', background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 14, outline: 'none', fontFamily: 'inherit', color: 'var(--text-primary)', boxSizing: 'border-box' }}
                />
                <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontSize: 16, color: 'var(--text-muted)' }}><Search size={16} /></span>
              </div>
              <div className="ch-type-pills" style={{ display: 'flex', gap: 6, background: 'var(--card-hover)', padding: 4, borderRadius: 10 }}>
                {['All', 'Startup', 'Mid-size', 'MNC'].map(type => (
                  <button key={type} onClick={() => setSelectedType(type)} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: selectedType === type ? 'var(--card)' : 'transparent', color: selectedType === type ? 'var(--text-primary)' : 'var(--text-secondary)', fontWeight: selectedType === type ? 700 : 500, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s' }}>{type}</button>
                ))}
              </div>
              <select value={selectedCity} onChange={e => setSelectedCity(e.target.value)} style={{ padding: '12px 32px 12px 16px', background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 13, fontWeight: 600, outline: 'none', color: 'var(--text-primary)', appearance: 'none', cursor: 'pointer' }}>
                <option value="All">📍 All Cities</option>
                {cities.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={selectedDomain} onChange={e => setSelectedDomain(e.target.value)} style={{ padding: '12px 32px 12px 16px', background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 12, fontSize: 13, fontWeight: 600, outline: 'none', color: 'var(--text-primary)', appearance: 'none', cursor: 'pointer' }}>
                <option value="All">🏷️ All Domains</option>
                {contactDomains.filter(d => d !== 'All').map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Contacts Grid */}
            {loading ? (
              <div className="ch-contacts-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 18 }}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 18, padding: 22, height: 190 }} className="shimmer" />
                ))}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ch-contacts-grid" style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18,
                filter: !isGold ? 'blur(6px)' : 'none',
                pointerEvents: !isGold ? 'none' : 'auto',
              }}>
                {filteredContacts.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 12px rgba(0,0,0,0.02)', position: 'relative', overflow: 'hidden' }}
                  >
                    <div>
                      <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
                        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', boxShadow: '0 2px 8px rgba(200,169,81,0.2)', flexShrink: 0 }}>
                          {c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 3px' }}>{c.name}</h3>
                          <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>{c.designation}</p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 8, background: 'rgba(200,169,81,0.08)', color: 'var(--accent-primary)', border: '1px solid rgba(200,169,81,0.12)', display: 'flex', alignItems: 'center', gap: 4 }}><Building2 size={12} /> {c.company}</span>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 8, background: 'var(--card-hover)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {c.location}</span>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 8, background: 'var(--card-hover)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}><Tag size={12} /> {c.domain}</span>
                      </div>
                    </div>
                    <div style={{ borderTop: '1px solid var(--card-hover)', paddingTop: 16, marginTop: 4 }}>
                      <div className="ch-card-contact-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%', display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={12} /> {c.email}</span>
                        {c.linkedin_url && <a href={c.linkedin_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#0077b5', textDecoration: 'none', fontWeight: 600 }}>LinkedIn ↗</a>}
                      </div>
                      <button onClick={() => setActiveRecruiter(c)} style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: 'none', background: 'var(--accent-primary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 2px 8px rgba(200,169,81,0.18)', transition: 'background 0.2s' }}>
                        <Zap size={14} /> Write Cold Email
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Gold Plan Lock */}
            {!loading && !isGold && (
              <div style={{ position: 'absolute', inset: '-10px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px', zIndex: 20 }}>
                <div className="ch-lock-card" style={{ background: 'rgba(15,16,17,0.96)', backdropFilter: 'blur(16px)', border: '2px solid rgba(212,160,23,0.35)', borderRadius: 24, maxWidth: 480, width: '100%', textAlign: 'center', boxShadow: '0 12px 45px rgba(212,160,23,0.18)' }}>
                  <div style={{ width: 64, height: 64, borderRadius: 18, background: 'linear-gradient(135deg, #d4a017, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#1e1b00', boxShadow: '0 4px 16px rgba(212,160,23,0.35)' }}><Crown size={32} /></div>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px' }}>Gold Exclusive Feature</h2>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65, margin: '0 0 24px' }}>HR Contacts & Cold Email Generator is exclusively for <strong style={{ color: '#b7860d' }}>Gold members</strong>. Upgrade to access 1000+ verified recruiter contacts and AI cold email generation.</p>
                  <div className="ch-lock-features" style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left', marginBottom: 28, background: 'rgba(212,160,23,0.06)', padding: '16px 20px', borderRadius: 14, border: '1.5px dashed rgba(212,160,23,0.3)' }}>
                    {['1000+ Verified HR & Recruiter Contacts', 'Filter by Startup / MNC / Mid-size, City & Domain', 'AI Cold Email Writer — personalized outreach in 1 click', 'Direct email + LinkedIn access for every contact'].map(f => (
                      <div key={f} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                        <span style={{ color: '#d4a017', fontWeight: 'bold', fontSize: 15 }}>★</span> {f}
                      </div>
                    ))}
                  </div>
                  <Link href="/dashboard/settings" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, textDecoration: 'none', width: '100%', padding: 14, borderRadius: 12, background: 'linear-gradient(135deg, #d4a017, #f59e0b)', color: '#1e1b00', fontWeight: 800, fontSize: 14, textAlign: 'center', boxShadow: '0 4px 16px rgba(212,160,23,0.35)', boxSizing: 'border-box', letterSpacing: 0.2 }}>
                    <Crown size={16} /> Upgrade to Gold — ₹299/mo
                  </Link>
                  {plan !== 'free' && (
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '12px 0 0' }}>You're on Pro. Upgrade to Gold to unlock HR Contacts.</p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── TAB: ROADMAPS ── */}
        {tab === 'roadmaps' && (
          <motion.div key="roadmaps" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {!selectedRoadmap ? (
              <>
                <div style={{ marginBottom: 24 }}>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>Interactive Domain Roadmaps</h2>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>Step-by-step visual guides to mastering tech skills. Click any domain to explore the full interactive roadmap.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }} className="ch-roadmap-grid">
                  {domains.map((d, i) => (
                    <motion.div key={d.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: 24, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.02)', cursor: 'pointer' }}
                      onClick={() => setSelectedRoadmap(d.title)}
                    >
                      <div style={{ display: 'flex', color: 'var(--accent-primary)', marginBottom: 12 }}>{d.icon}</div>
                      <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{d.title}</h3>
                      <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>{d.desc}</p>
                      <button style={{ alignSelf: 'flex-start', marginTop: 'auto', padding: '9px 18px', borderRadius: 10, border: 'none', background: 'var(--accent-primary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                        Explore Path →
                      </button>
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="ch-roadmap-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{selectedRoadmap} Roadmap</h2>
                  <button onClick={() => setSelectedRoadmap(null)} style={{ padding: '9px 18px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>← Back to Domains</button>
                </div>
                <div className="roadmap-flow-container" style={{ height: 680, background: '#1a1a1a', borderRadius: 18, border: '1.5px solid #333', overflow: 'hidden', position: 'relative' }}>
                  <ReactFlow
                    nodes={roadmapNodes}
                    edges={roadmapEdges}
                    fitView
                    attributionPosition="bottom-right"
                  >
                    <Controls style={{ background: '#222', border: '1px solid #444', borderRadius: 8 }} />
                    <MiniMap nodeColor={() => 'var(--accent-primary)'} maskColor="rgba(0,0,0,0.5)" style={{ background: '#111', border: '1px solid #333', borderRadius: 8 }} />
                    <Background color="#333" gap={16} />
                  </ReactFlow>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Lightbulb size={12} /> Drag to pan · Scroll to zoom · Click nodes to interact</p>
              </div>
            )}
          </motion.div>
        )}

        {/* ── TAB: ATS RESUMES ── */}
        {tab === 'resumes' && (
          <motion.div key="resumes" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>High ATS Score Resume Templates</h2>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>Download our proven templates that bypass automated tracking systems and get you more interviews.</p>
            </div>
            <div className="resume-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 20 }}>
              {[
                { title: 'Editable Resume Template.docx', format: 'Word Document', size: '45 KB', desc: 'Clean, ATS-optimized single-column resume. Best for software & tech roles.', url: 'https://static.topmate.io/uwCRfhGyhLe1CssgjvkT7D.docx', badge: '🔥 Most Popular' },
                { title: 'Modern Tech Resume.pdf', format: 'PDF Template', size: '88 KB', desc: 'Modern two-column layout with skills sidebar. Perfect for experienced engineers.', url: 'https://static.topmate.io/uwCRfhGyhLe1CssgjvkT7D.docx', badge: '⚡ Pro Pick' },
                { title: 'Fresher/Entry-Level Resume.docx', format: 'Word Document', size: '38 KB', desc: 'Optimized for fresh graduates with no experience. Highlights projects & education.', url: 'https://static.topmate.io/uwCRfhGyhLe1CssgjvkT7D.docx', badge: '🎓 Fresher' },
              ].map((resume, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  style={{ background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 18, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                    <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-muted))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bg)', flexShrink: 0 }}><FileText size={24} /></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{resume.title}</h3>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: 'rgba(200,169,81,0.1)', color: 'var(--accent-primary)', border: '1px solid rgba(200,169,81,0.2)', whiteSpace: 'nowrap' }}>{resume.badge}</span>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>Format: {resume.format} · Size: {resume.size}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>{resume.desc}</p>
                  <a href={resume.url} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px', borderRadius: 12, background: 'var(--accent-primary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 14, textDecoration: 'none', boxShadow: '0 4px 12px rgba(200,169,81,0.22)', transition: 'background 0.2s', marginTop: 'auto' }}>
                    <Download size={16} /> Download Template
                  </a>
                </motion.div>
              ))}
            </div>

            {/* Usage Tips */}
            <div style={{ marginTop: 28, background: 'rgba(200,169,81,0.04)', border: '1.5px solid rgba(200,169,81,0.15)', borderRadius: 18, padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}><Lightbulb size={18} color="var(--accent-primary)" /> ATS Optimization Tips</h3>
              <div className="ch-tips-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                {['Use the exact keywords from the job description', 'Avoid tables, images, and complex formatting', 'Use standard section headings (Experience, Education, Skills)', 'Save as .docx format when applying online', 'Keep margins at 0.5-1 inch with readable font sizes', 'Quantify achievements with numbers and percentages'].map((tip, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 14px', background: 'var(--card)', borderRadius: 10, border: '1px solid var(--card-hover)' }}>
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold', flexShrink: 0 }}>✓</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── TAB: RESOURCES ── */}
        {tab === 'resources' && (
          <motion.div key="resources" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {!resourceTab ? (
              <>
                <div style={{ marginBottom: 24 }}>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 8px' }}>Resource Center</h2>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>Exclusive guides and templates to help you land the job.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }} className="ch-resources-grid">
                  {[
                    { id: 'email', icon: <Mail size={36} />, title: 'Cold Email Templates', desc: 'Proven scripts to get referrals and interview calls from recruiters and alumni.', cta: 'View Templates', color: 'var(--accent-primary)', goldOnly: false },
                    { id: 'interview', icon: <Target size={36} />, title: 'The 50 Ultimate Interview Questions', desc: 'Top 50 frequently asked HR and technical questions with perfect answer structures using the STAR method.', cta: 'View Cheat Sheet', color: '#16a34a', goldOnly: false },
                    { id: 'hr-contacts', icon: <Users size={36} />, title: 'HR Contact Database', desc: 'Access 3000+ verified HR emails from top tech companies. Copy contacts to reach out directly.', cta: 'Open Database', color: '#d97706', external: 'https://docs.google.com/spreadsheets/d/1E_WB675JtwhKzaxqeSRb52dWKhGgnKqFpyooYHm5ats/edit', goldOnly: true },
                  ].map((r, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                      style={{ background: 'var(--card)', border: `1.5px solid ${r.goldOnly && !isGold ? 'rgba(212,160,23,0.35)' : 'var(--border)'}`, borderRadius: 18, padding: 28, display: 'flex', flexDirection: 'column', gap: 14, position: 'relative', overflow: 'hidden' }}>
                      {/* Gold badge for locked items */}
                      {r.goldOnly && !isGold && (
                        <div style={{ position: 'absolute', top: 14, right: 14, background: 'linear-gradient(135deg, #d4a017, #f59e0b)', color: '#1e1b00', fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 4 }}><Crown size={10} /> GOLD</div>
                      )}
                      <div style={{ color: r.color, marginBottom: 8 }}>{r.icon}</div>
                      <div>
                        <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px' }}>{r.title}</h3>
                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>{r.desc}</p>
                      </div>
                      {/* Gold-locked: show locked button */}
                      {r.goldOnly && !isGold ? (
                        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(212,160,23,0.08)', border: '1.5px dashed rgba(212,160,23,0.4)', color: '#b7860d', fontWeight: 700, fontSize: 13, textAlign: 'center', cursor: 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            <Lock size={14} /> Gold Members Only
                          </div>
                          <a href="/dashboard/settings" style={{ padding: '10px 16px', borderRadius: 12, background: 'linear-gradient(135deg, #d4a017, #f59e0b)', color: '#1e1b00', fontWeight: 800, fontSize: 13, textDecoration: 'none', textAlign: 'center', boxShadow: '0 4px 12px rgba(212,160,23,0.25)', display: 'block' }}>
                            Upgrade to Gold — ₹299/mo
                          </a>
                        </div>
                      ) : r.external ? (
                        <a href={r.external} target="_blank" rel="noreferrer" style={{ padding: '12px 16px', borderRadius: 12, background: r.color, color: 'var(--text-primary)', fontWeight: 700, fontSize: 14, textDecoration: 'none', textAlign: 'center', boxShadow: `0 4px 12px ${r.color}33`, marginTop: 'auto' }}>
                          {r.cta} ↗
                        </a>
                      ) : (
                        <button onClick={() => setResourceTab(r.id as ResourceTab)} style={{ padding: '12px 16px', borderRadius: 12, border: 'none', background: r.color, color: 'var(--text-primary)', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: `0 4px 12px ${r.color}33`, marginTop: 'auto' }}>
                          {r.cta}
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </>
            ) : resourceTab === 'email' ? (
              <div>
                <div className="ch-roadmap-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, gap: 12 }}>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>Cold Email Templates <Mail size={22} /></h2>
                  <button onClick={() => setResourceTab(null)} style={{ padding: '9px 18px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>← Back</button>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '0 0 28px' }}>Use these proven scripts to reach out to recruiters and alumni. Copy the text, fill in the blanks, and send!</p>
                {[
                  { title: 'Template 1: Reaching out to a Recruiter', content: `Subject: Application for [Role Name] - [Your Name]\n\nHi [Recruiter Name],\n\nI hope you're having a great week!\n\nI recently applied for the [Role Name] position at [Company Name] and wanted to personally express my strong interest. With my background in [Your Key Skill/Tech] and recent experience building [briefly mention a project], I am confident I would be a great fit for the team.\n\nI have attached my resume for your convenience. I would love to chat briefly about how my skills align with the company's goals.\n\nBest regards,\n[Your Name]\n[LinkedIn Profile Link]` },
                  { title: 'Template 2: Requesting an Alumni Referral', content: `Subject: Fellow [University Name] grad reaching out!\n\nHi [Alumni Name],\n\nI saw on LinkedIn that you graduated from [University Name] and are now working as a [Role] at [Company]. I'm a recent grad from [University] and I'm very interested in joining [Company].\n\nIf you have 5 minutes next week, I would love to ask you a couple of quick questions about your experience at the company and any advice you might have for an applicant.\n\nThank you for your time!\n\nBest,\n[Your Name]\n[LinkedIn Profile Link]` },
                  { title: 'Template 3: Cold Outreach for Internship', content: `Subject: Passionate CS Student Seeking Internship at [Company]\n\nHi [Name],\n\nI'm [Your Name], a [Year] year Computer Science student at [University]. I've been following [Company]'s work on [specific product/initiative] and I'm incredibly excited about the direction you're taking.\n\nI've built [project] that demonstrates my skills in [relevant tech stack]. I believe I could add real value to your [specific team].\n\nWould you be open to a brief 15-minute call to discuss potential internship opportunities?\n\nThank you for considering!\n[Your Name]` },
                ].map((template, i) => (
                  <div key={i} style={{ background: "var(--card)", border: '1px solid #333', borderRadius: 14, padding: '20px 24px 24px', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <h4 style={{ color: 'var(--accent-muted)', margin: 0, fontSize: 14, fontWeight: 700 }}>{template.title}</h4>
                      <button onClick={() => { navigator.clipboard.writeText(template.content); }} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: 'rgba(200,169,81,0.2)', color: 'var(--accent-muted)', fontWeight: 600, fontSize: 11, cursor: 'pointer' }}>
                        Copy
                      </button>
                    </div>
                    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', color: 'var(--border-subtle)', margin: 0, fontSize: 13, lineHeight: 1.7, overflowX: 'auto' }}>{template.content}</pre>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <div className="ch-roadmap-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12 }}>
                  <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>The 50 Ultimate Interview Questions <Target size={22} color="#16a34a" /></h2>
                  <button onClick={() => setResourceTab(null)} style={{ padding: '9px 18px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--card)', color: 'var(--text-secondary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>← Back</button>
                </div>
                {/* STAR Method */}
                <div className="ch-star-method" style={{ background: 'linear-gradient(135deg, rgba(200,169,81,0.08), rgba(167,139,250,0.05))', border: '1.5px solid rgba(200,169,81,0.2)', borderRadius: 16, marginBottom: 28, padding: 20 }}>
                  <h3 style={{ color: 'var(--accent-primary)', marginTop: 0, marginBottom: 12, fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}><Star size={18} fill="currentColor" /> The STAR Method — Your Secret Weapon</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 12, fontSize: 14, lineHeight: 1.6 }}>Use this framework to answer ANY "Tell me about a time when..." question:</p>
                  <div className="ch-star-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                    {[
                      { label: 'Situation (20%)', desc: 'Set the context — "In my final year project..."' },
                      { label: 'Task (10%)', desc: 'What was your goal? — "We had a hard deadline..."' },
                      { label: 'Action (60%)', desc: 'What did YOU do? — "I took the initiative to..."' },
                      { label: 'Result (10%)', desc: 'Positive outcome — "We delivered 2 days early..."' },
                    ].map(s => (
                      <div key={s.label} style={{ background: 'var(--card)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--card-hover)' }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{s.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interview Questions */}
                {interviewData.map((category, catIdx) => (
                  <div key={catIdx} style={{ marginBottom: 32 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', borderBottom: '2px solid var(--card-hover)', paddingBottom: 10, marginBottom: 16 }}>{category.category}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {category.questions.map((item, qIdx) => {
                        const key = `${catIdx}-${qIdx}`;
                        const isOpen = expandedQ === key;
                        return (
                          <div key={qIdx} style={{ background: 'var(--card)', border: `1.5px solid ${isOpen ? 'var(--accent-primary)' : 'var(--card-hover)'}`, borderRadius: 14, overflow: 'hidden', transition: 'border-color 0.2s' }}>
                            <button onClick={() => setExpandedQ(isOpen ? null : key)} style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', flex: 1 }}>{item.q}</span>
                              <span style={{ fontSize: 18, color: isOpen ? 'var(--accent-primary)' : 'var(--text-muted)', flexShrink: 0, transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>▾</span>
                            </button>
                            {isOpen && (
                              <div style={{ padding: '0 20px 20px' }}>
                                <div style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.15)', borderRadius: 8, padding: '10px 14px', marginBottom: 12 }}>
                                  <span style={{ fontSize: 12, fontWeight: 700, color: '#991b1b', display: 'flex', alignItems: 'center', gap: 6 }}><AlertTriangle size={14} /> Trap to Avoid: </span>
                                  <span style={{ fontSize: 12, color: '#991b1b' }}>{item.trap}</span>
                                </div>
                                <div style={{ background: 'rgba(200,169,81,0.04)', border: '1px solid rgba(200,169,81,0.15)', borderLeft: '3px solid var(--accent-primary)', borderRadius: 8, padding: '12px 16px' }}>
                                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}><CheckCircle size={14} /> Winning Answer:</span>
                                  <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>{item.answer}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Cold Email Modal */}
      <AnimatePresence>
        {activeRecruiter && (
          <div className="ch-modal-container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveRecruiter(null)}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', cursor: 'pointer' }}
            />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              style={{ position: 'relative', width: '100%', maxWidth: 620, maxHeight: '85vh', background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 24, boxShadow: '0 20px 50px rgba(0,0,0,0.15)', zIndex: 101, overflowY: 'auto', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}
              className="ch-email-modal"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--card-hover)', paddingBottom: 16, marginBottom: 20 }}>
                <div>
                  <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 4px', fontFamily: 'Syne, sans-serif' }}>AI Cold Email Writer ⚡</h2>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>Crafting email to <strong>{activeRecruiter.name}</strong> ({activeRecruiter.designation} at <strong>{activeRecruiter.company}</strong>)</p>
                </div>
                <button onClick={() => setActiveRecruiter(null)} style={{ background: 'var(--card-hover)', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 16, color: 'var(--text-secondary)' }}>✕</button>
              </div>

              <form onSubmit={handleGenerateEmail} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="ch-email-form-grid">
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Target Role / Domain</label>
                    <input type="text" required placeholder="e.g. Software Engineer" value={genDomain} onChange={e => setGenDomain(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', background: "var(--card)", border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Your Experience Level</label>
                    <select value={genExp} onChange={e => setGenExp(e.target.value)} style={{ width: '100%', padding: '10px 12px', background: "var(--card)", border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box', cursor: 'pointer' }}>
                      <option value="Internship/Fresh Graduate">Internship / Fresh Grad</option>
                      <option value="Entry-level (0-2 years)">Entry-level (0-2 yrs)</option>
                      <option value="Mid-level (2-5 years)">Mid-level (2-5 yrs)</option>
                      <option value="Senior-level (5+ years)">Senior-level (5+ yrs)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Email Tone</label>
                  <div className="ch-tone-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {['Professional', 'Direct & Confident', 'Creative & Passionate', 'Short & Casual'].map(t => (
                      <button type="button" key={t} onClick={() => setGenTone(t)}
                        style={{ padding: '10px 6px', borderRadius: 8, border: '1.5px solid', borderColor: genTone === t ? 'var(--accent-primary)' : 'var(--border)', background: genTone === t ? 'rgba(200,169,81,0.06)' : 'var(--text-primary)', color: genTone === t ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: genTone === t ? 700 : 500, fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' }}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Key Project or Skill to Highlight <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>(Optional)</span></label>
                  <textarea rows={2} placeholder="e.g. AI Resume Parser built with Next.js..." value={genProject} onChange={e => setGenProject(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', background: "var(--card)", border: '1.5px solid var(--border)', borderRadius: 10, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }} />
                </div>

                <button type="submit" disabled={generating}
                  style={{ width: '100%', padding: 13, borderRadius: 12, border: 'none', background: 'var(--accent-primary)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 14, cursor: generating ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(200,169,81,0.22)', opacity: generating ? 0.75 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {generating ? '⏳ Generating...' : '⚡ Generate Cold Email · 1 Credit'}
                </button>
              </form>

              {emailError && <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.15)', borderRadius: 10, color: '#991b1b', fontSize: 13 }}>⚠️ {emailError}</div>}

              {generatedEmail && (
                <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 16, borderTop: '1px solid var(--card-hover)', paddingTop: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Generated Email</h3>
                    <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 700 }}>✓ Ready to send</span>
                  </div>
                  <div style={{ background: "var(--card)", border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>SUBJECT</span>
                      <button onClick={() => handleCopy(emailParts.subject, 'subject')} style={{ padding: '6px 10px', background: 'var(--card-hover)', border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer', color: copiedSubject ? '#16a34a' : 'var(--text-primary)' }}>
                        {copiedSubject ? 'Copied! ✓' : 'Copy'}
                      </button>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{emailParts.subject}</div>
                  </div>
                  <div style={{ background: "var(--card)", border: '1px solid var(--border)', borderRadius: 10, padding: '14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>EMAIL BODY</span>
                      <button onClick={() => handleCopy(emailParts.body, 'body')} style={{ padding: '6px 10px', background: 'var(--card-hover)', border: 'none', borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer', color: copiedBody ? '#16a34a' : 'var(--text-primary)' }}>
                        {copiedBody ? 'Copied! ✓' : 'Copy'}
                      </button>
                    </div>
                    <pre style={{ fontSize: 13, lineHeight: '1.6', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>{emailParts.body}</pre>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes shimmer { from{background-position:-200% 0} to{background-position:200% 0} }
        .shimmer { background:linear-gradient(90deg,var(--card-hover) 25%,var(--border) 50%,var(--card-hover) 75%); background-size:200% 100%; animation:shimmer 1.4s infinite; }
        .react-flow__controls button { background: #222 !important; border-color: #444 !important; color: #ccc !important; }
        .react-flow__controls button:hover { background: #333 !important; }
      `}</style>
    </div>
  );
}


