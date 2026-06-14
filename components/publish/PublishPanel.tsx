import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useEditorStore } from '@/store/editor-store';
import { useAuth, useAuthHeader } from '@/lib/auth-context';
import { Copy, ExternalLink, ShieldAlert, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

export default function PublishPanel() {
  const { portfolio } = useEditorStore();
  const { user } = useAuth();
  const authHeader = useAuthHeader();
  
  const [copied, setCopied] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  
  // Custom Domain States
  const [domain, setDomain] = useState('');
  const [submittingDomain, setSubmittingDomain] = useState(false);
  const [domainRequest, setDomainRequest] = useState<any>(null);
  const [userPlan, setUserPlan] = useState<string>('free');

  useEffect(() => {
    if (authHeader) {
      fetch('/api/credits', { headers: { Authorization: authHeader } })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.plan) {
            setUserPlan(data.plan);
          }
        })
        .catch((err) => console.error('Failed to load user plan:', err));
    }
  }, [authHeader]);
  const baseDomain = process.env.NEXT_PUBLIC_BASE_DOMAIN || 'resumeai.app';
  const portfolioId = portfolio?.id;

  useEffect(() => {
    if (portfolio?.publishedAt && portfolio?.slug) {
      setPublishedUrl(`https://${portfolio.slug}.${baseDomain}`);
    }
  }, [portfolio, baseDomain]);

  // Fetch current domain status on mount
  useEffect(() => {
    if (portfolioId) {
      fetch(`/api/domain/request?portfolioId=${portfolioId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.status) {
            setDomainRequest(data);
            if (data.requestedDomain) {
              setDomain(data.requestedDomain);
            }
          }
        })
        .catch((err) => console.error('Failed to load domain status:', err));
    }
  }, [portfolioId]);

  const handlePublish = async () => {
    if (!portfolio || !user) return;
    setPublishing(true);
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portfolioId: portfolio.id,
          userId: user.id,
          userEmail: user.email,
          userName: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Anonymous',
          slug: portfolio.slug,
          sections: portfolio.sections,
          theme: portfolio.theme,
          template: portfolio.template,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPublishedUrl(data.url);
        // Alert/refresh store with published date locally
        useEditorStore.setState((state) => {
          if (!state.portfolio) return {};
          return {
            portfolio: {
              ...state.portfolio,
              publishedAt: new Date(data.publishedAt),
            },
          };
        });
      } else {
        alert(data.error || 'Failed to publish');
      }
    } catch {
      alert('Network error during publishing.');
    } finally {
      setPublishing(false);
    }
  };

  const handleCopy = () => {
    const url = publishedUrl || `${window.location.origin}/portfolio/${portfolio?.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRequestDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolio || !user || userPlan === 'free') return;
    if (!domain.trim()) return;

    setSubmittingDomain(true);
    try {
      const res = await fetch('/api/domain/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portfolioId: portfolio.id,
          userId: user.id,
          requestedDomain: domain.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setDomainRequest(data);
        alert('Domain request submitted successfully! Under admin review.');
      } else {
        alert(data.error || 'Failed to submit request');
      }
    } catch {
      alert('Network error during domain submission.');
    } finally {
      setSubmittingDomain(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-white rounded-2xl">
      {/* LEFT PANEL: Subdomain Publishing */}
      <div className="flex flex-col gap-6 p-6 border border-slate-100 rounded-xl bg-slate-50/50">
        <div>
          <h3 className="text-lg font-bold text-slate-900 font-syne">Free Publish</h3>
          <p className="text-sm text-slate-500">Publish your portfolio to a free subdomain instantly.</p>
        </div>

        {portfolio?.publishedAt ? (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Live Address</span>
              <div className="flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-lg">
                <code className="text-xs text-indigo-600 font-mono break-all flex-1">{publishedUrl}</code>
                <button onClick={handleCopy} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  {copied ? 'Copied' : <Copy size={15} />}
                </button>
              </div>
            </div>

            {/* QR Code and link buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
              <div className="p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
                <QRCodeSVG value={publishedUrl} size={110} />
              </div>
              <div className="flex flex-col gap-2 w-full">
                <a
                  href={`${publishedUrl}?preview=false`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  <ExternalLink size={14} />
                  View Live Site
                </a>
                <button
                  onClick={handlePublish}
                  disabled={publishing}
                  className="w-full py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
                >
                  {publishing ? 'Updating...' : 'Update Live Changes'}
                </button>
              </div>
            </div>

            {/* Analytics Summary */}
            <div className="p-4 bg-white border border-slate-100 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase">Views</span>
                  <p className="text-xl font-bold text-slate-900">{portfolio?.views || 0}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-400 uppercase">Status</span>
                  <p className="text-sm font-bold text-emerald-600">Active</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 gap-4">
            <div className="text-5xl">🌐</div>
            <p className="text-sm text-slate-500 text-center max-w-xs">
              Your portfolio is currently a draft. Publish now to make it visible to the public.
            </p>
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="py-3 px-8 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20"
            >
              {publishing ? 'Publishing...' : '🚀 Publish Portfolio'}
            </button>
          </div>
        )}
      </div>

      {/* RIGHT PANEL: Custom Domains */}
      <div className="relative flex flex-col gap-6 p-6 border border-slate-100 rounded-xl">
        {/* Lock Overlay for Free users */}
        {userPlan === 'free' && (
          <div className="absolute inset-0 bg-slate-50/70 backdrop-blur-sm z-10 rounded-xl flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-indigo-150 flex items-center justify-center text-indigo-600 mb-3 font-semibold">⚡</div>
            <h4 className="text-base font-bold text-slate-900 font-syne mb-1">Custom Domains</h4>
            <p className="text-xs text-slate-500 max-w-xs mb-4">
              Connect your own custom branded domain (e.g., yourname.com) to make your portfolio look premium.
            </p>
            <a
              href="/dashboard/settings"
              className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors"
            >
              Upgrade to Pro
            </a>
          </div>
        )}

        <div>
          <h3 className="text-lg font-bold text-slate-900 font-syne">Custom Domain</h3>
          <p className="text-sm text-slate-500">Configure a custom branded domain mapping.</p>
        </div>

        <form onSubmit={handleRequestDomain} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-400 uppercase">Domain URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="yourdomain.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={domainRequest?.status === 'pending' || domainRequest?.status === 'active'}
                className="flex-1 p-3 border border-slate-200 rounded-lg text-sm outline-none focus:border-indigo-600"
              />
              {(!domainRequest || domainRequest.status === 'none' || domainRequest.status === 'rejected') && (
                <button
                  type="submit"
                  disabled={submittingDomain || !domain}
                  className="py-3 px-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {submittingDomain ? 'Requesting...' : 'Request'}
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Status Tracker */}
        {domainRequest && domainRequest.status !== 'none' && (
          <div className="flex flex-col gap-4 mt-2">
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-xs font-semibold text-slate-600">Current Status</span>
              <div className="flex items-center gap-1.5">
                {domainRequest.status === 'pending' && (
                  <>
                    <Clock size={14} className="text-amber-500" />
                    <span className="text-xs font-bold text-amber-600">Pending Review</span>
                  </>
                )}
                {domainRequest.status === 'active' && (
                  <>
                    <CheckCircle size={14} className="text-emerald-500" />
                    <span className="text-xs font-bold text-emerald-600">Live & Active</span>
                  </>
                )}
                {domainRequest.status === 'rejected' && (
                  <>
                    <AlertTriangle size={14} className="text-rose-500" />
                    <span className="text-xs font-bold text-rose-600">Rejected</span>
                  </>
                )}
              </div>
            </div>

            {/* Step Row Tracker */}
            <div className="flex justify-between items-center py-2 px-6">
              {[
                { label: 'Requested', done: true },
                { label: 'Review', done: domainRequest.status === 'active' || domainRequest.status === 'pending' },
                { label: 'Active', done: domainRequest.status === 'active' },
              ].map((step, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: step.done ? '#4f46e5' : '#e2e8f0',
                      color: 'white',
                      fontSize: 9,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {idx + 1}
                  </div>
                  <span className="text-xs text-slate-600 font-semibold">{step.label}</span>
                </div>
              ))}
            </div>

            {/* Rejection Note */}
            {domainRequest.status === 'rejected' && domainRequest.adminNote && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs flex gap-2">
                <ShieldAlert size={16} className="shrink-0" />
                <div>
                  <span className="font-bold">Reason for Rejection: </span>
                  {domainRequest.adminNote}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
