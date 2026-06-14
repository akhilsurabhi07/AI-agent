import { useEditorStore } from '@/store/editor-store';
import { DEFAULT_THEMES } from '@/lib/portfolio-defaults';
import { Palette, Type, Moon, Sun } from 'lucide-react';

export default function ThemeSwitcher() {
  const { portfolio, updateTheme } = useEditorStore();

  if (!portfolio) return null;

  const currentTheme = portfolio.theme;

  const handleSelectTheme = (themeId: string) => {
    const selected = DEFAULT_THEMES.find((t) => t.id === themeId);
    if (selected) {
      updateTheme(selected);
    }
  };

  const handleToggleDarkMode = () => {
    updateTheme({ darkMode: !currentTheme.darkMode });
  };

  const handleFontHeadingChange = (font: string) => {
    updateTheme({ fontHeading: font });
  };

  const handleBorderRadiusChange = (radius: 'none' | 'sm' | 'md' | 'lg' | 'full') => {
    updateTheme({ borderRadius: radius });
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '10px 20px',
        background: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: 99,
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        backdropFilter: 'blur(8px)',
        flexWrap: 'wrap',
      }}
    >
      {/* Themes picker Swatches */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Palette size={16} style={{ color: '#4b5563', marginRight: 4 }} />
        {DEFAULT_THEMES.map((theme) => (
          <button
            key={theme.id}
            onClick={() => handleSelectTheme(theme.id)}
            title={theme.id.replace('-', ' ')}
            style={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: theme.primaryColor,
              border: `2px solid ${currentTheme.id === theme.id ? '#111827' : 'white'}`,
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              padding: 0,
              transition: 'transform 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.15)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1.0)')}
          />
        ))}
      </div>

      <div style={{ width: 1, height: 20, background: '#e5e7eb' }} />

      {/* Font Selectors */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Type size={15} style={{ color: '#4b5563' }} />
        <select
          value={currentTheme.fontHeading}
          onChange={(e) => handleFontHeadingChange(e.target.value)}
          style={{
            border: 'none',
            fontSize: 12,
            fontWeight: 600,
            color: '#374151',
            background: 'none',
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          <option value="Syne">Syne</option>
          <option value="Outfit">Outfit</option>
          <option value="Inter">Inter</option>
          <option value="Space Grotesk">Space Grotesk</option>
          <option value="Playfair Display">Playfair</option>
          <option value="Cabinet Grotesk">Cabinet</option>
        </select>
      </div>

      <div style={{ width: 1, height: 20, background: '#e5e7eb' }} />

      {/* Border selectors */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' }}>Corner</span>
        <select
          value={currentTheme.borderRadius}
          onChange={(e) => handleBorderRadiusChange(e.target.value as any)}
          style={{
            border: 'none',
            fontSize: 12,
            fontWeight: 600,
            color: '#374151',
            background: 'none',
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          <option value="none">Sharp</option>
          <option value="sm">Soft</option>
          <option value="md">Rounded</option>
          <option value="lg">Curved</option>
          <option value="full">Capsule</option>
        </select>
      </div>

      <div style={{ width: 1, height: 20, background: '#e5e7eb' }} />

      {/* Dark mode toggle */}
      <button
        onClick={handleToggleDarkMode}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#4b5563',
          transition: 'color 0.2s',
        }}
      >
        {currentTheme.darkMode ? <Sun size={17} style={{ color: '#fbbf24' }} /> : <Moon size={17} />}
      </button>
    </div>
  );
}
