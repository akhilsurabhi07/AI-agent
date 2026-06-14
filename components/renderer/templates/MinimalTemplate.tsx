import { Portfolio, PortfolioSection } from '@/types/portfolio';
import { Mail, Phone, Briefcase, Code, User, Award, PhoneCall } from 'lucide-react';

const LinkedInIcon = ({ size, style }: { size: number; style?: React.CSSProperties }) => (
  <svg width={size} height={size} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const GitHubIcon = ({ size, style }: { size: number; style?: React.CSSProperties }) => (
  <svg width={size} height={size} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

interface TemplateProps {
  portfolio: Portfolio;
  renderSectionWrapper: (section: PortfolioSection, children: React.ReactNode) => React.ReactNode;
}

export default function MinimalTemplate({ portfolio, renderSectionWrapper }: TemplateProps) {
  const { theme } = portfolio;
  const sections = [...portfolio.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  // Styling helper based on theme config
  const containerStyle = {
    fontFamily: theme.fontBody ? `${theme.fontBody}, sans-serif` : 'Inter, sans-serif',
    background: theme.darkMode ? '#0f172a' : '#f8fafc',
    color: theme.darkMode ? '#f1f5f9' : '#1e293b',
    minHeight: '100vh',
    transition: 'all 0.3s ease',
  };

  const getCardStyle = () => ({
    background: theme.darkMode ? '#1e293b' : 'white',
    borderRadius: theme.borderRadius === 'none' ? 0
      : theme.borderRadius === 'sm' ? 8
      : theme.borderRadius === 'md' ? 14
      : theme.borderRadius === 'lg' ? 24
      : 32,
    border: theme.darkMode ? '1px solid #334155' : '1px solid #e2e8f0',
    boxShadow: theme.darkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 24px rgba(0,0,0,0.03)',
    padding: '32px',
    marginBottom: '28px',
  });

  const getHeaderStyle = () => ({
    fontFamily: theme.fontHeading ? `${theme.fontHeading}, sans-serif` : 'Syne, sans-serif',
    color: theme.darkMode ? 'white' : '#0f172b',
    fontWeight: 800,
  });

  return (
    <div style={containerStyle}>
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '60px 20px' }}>
        {sections.map((section) => {
          let sectionBody = null;

          switch (section.type) {
            case 'hero':
              sectionBody = (
                <div style={{ padding: '40px 0 20px', textAlign: 'center' }}>
                  <h1 style={{ ...getHeaderStyle(), fontSize: 'clamp(38px, 6vw, 56px)', lineHeight: 1.05, marginBottom: 16 }}>
                    {section.content.name || 'Your Name'}
                  </h1>
                  <p
                    style={{
                      fontSize: 'clamp(16px, 3vw, 20px)',
                      color: theme.primaryColor || '#5b52e8',
                      fontWeight: 600,
                      maxWidth: 500,
                      margin: '0 auto',
                    }}
                  >
                    {section.content.title || 'Professional Title'}
                  </p>
                </div>
              );
              break;

            case 'about':
              sectionBody = (
                <div style={getCardStyle()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                    <div style={{ color: theme.primaryColor }}><User size={20} /></div>
                    <h2 style={{ ...getHeaderStyle(), fontSize: 20, margin: 0 }}>About Me</h2>
                  </div>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: theme.darkMode ? '#94a3b8' : '#475569', margin: 0 }}>
                    {section.content.bio || 'Enter details about your background here.'}
                  </p>
                </div>
              );
              break;

            case 'experience':
              sectionBody = (
                <div style={getCardStyle()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{ color: theme.primaryColor }}><Briefcase size={20} /></div>
                    <h2 style={{ ...getHeaderStyle(), fontSize: 20, margin: 0 }}>Work Experience</h2>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    {(section.content.items || []).map((item: any, idx: number) => (
                      <div
                        key={idx}
                        style={{
                          borderLeft: `3px solid ${theme.primaryColor || '#5b52e8'}`,
                          paddingLeft: 16,
                          position: 'relative',
                        }}
                      >
                        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 4px' }}>{item.role}</h3>
                        <p style={{ fontSize: 13, fontWeight: 600, color: theme.primaryColor, margin: '0 0 8px' }}>
                          {item.company} &middot; <span style={{ color: '#94a3b8' }}>{item.duration}</span>
                        </p>
                        <p style={{ fontSize: 14, lineHeight: 1.6, color: theme.darkMode ? '#94a3b8' : '#475569', margin: 0 }}>
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
              break;

            case 'projects':
              sectionBody = (
                <div style={getCardStyle()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{ color: theme.primaryColor }}><Code size={20} /></div>
                    <h2 style={{ ...getHeaderStyle(), fontSize: 20, margin: 0 }}>Featured Projects</h2>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
                    {(section.content.items || []).map((project: any, idx: number) => (
                      <div
                        key={idx}
                        style={{
                          padding: 20,
                          borderRadius: 12,
                          background: theme.darkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                          border: theme.darkMode ? '1px solid #334155' : '1px solid #f1f5f9',
                        }}
                      >
                        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>{project.name}</h3>
                        <p style={{ fontSize: 14, lineHeight: 1.6, color: theme.darkMode ? '#94a3b8' : '#475569', marginBottom: 12 }}>
                          {project.description}
                        </p>
                        {project.technologies?.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {project.technologies.map((tech: string, tIdx: number) => (
                              <span
                                key={tIdx}
                                style={{
                                  fontSize: 11,
                                  fontWeight: 600,
                                  padding: '3px 8px',
                                  borderRadius: 99,
                                  background: theme.darkMode ? '#334155' : '#e2e8f0',
                                  color: theme.darkMode ? '#cbd5e1' : '#475569',
                                }}
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
              break;

            case 'skills':
              sectionBody = (
                <div style={getCardStyle()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{ color: theme.primaryColor }}><Award size={20} /></div>
                    <h2 style={{ ...getHeaderStyle(), fontSize: 20, margin: 0 }}>Skills & Expertise</h2>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                    {Object.entries(section.content.categories || {}).map(([catKey, skillsVal]: [string, any], idx) => (
                      <div key={idx}>
                        <h3 style={{ fontSize: 13, fontWeight: 700, color: theme.primaryColor, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                          {catKey}
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {skillsVal.map((skill: string, sIdx: number) => (
                            <span
                              key={sIdx}
                              style={{
                                fontSize: 13,
                                padding: '6px 12px',
                                borderRadius: 8,
                                background: theme.darkMode ? '#334155' : '#f1f5f9',
                                border: theme.darkMode ? '1px solid #475569' : '1px solid #e2e8f0',
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
              break;

            case 'contact':
              sectionBody = (
                <div style={getCardStyle()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{ color: theme.primaryColor }}><PhoneCall size={20} /></div>
                    <h2 style={{ ...getHeaderStyle(), fontSize: 20, margin: 0 }}>Get in Touch</h2>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                    {section.content.email && (
                      <a
                        href={`mailto:${section.content.email}`}
                        style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit', fontSize: 14 }}
                      >
                        <Mail size={16} style={{ color: theme.primaryColor }} />
                        <span>{section.content.email}</span>
                      </a>
                    )}
                    {section.content.phone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                        <Phone size={16} style={{ color: theme.primaryColor }} />
                        <span>{section.content.phone}</span>
                      </div>
                    )}
                    {section.content.linkedin && (
                      <a
                        href={section.content.linkedin}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit', fontSize: 14 }}
                      >
                        <LinkedInIcon size={16} style={{ color: theme.primaryColor }} />
                        <span>LinkedIn Profile</span>
                      </a>
                    )}
                    {section.content.github && (
                      <a
                        href={section.content.github}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit', fontSize: 14 }}
                      >
                        <GitHubIcon size={16} style={{ color: theme.primaryColor }} />
                        <span>GitHub Profile</span>
                      </a>
                    )}
                  </div>
                </div>
              );
              break;
          }

          return renderSectionWrapper(section, sectionBody);
        })}
      </div>
    </div>
  );
}
