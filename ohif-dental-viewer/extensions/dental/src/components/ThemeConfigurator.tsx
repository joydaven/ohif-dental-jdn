import React, { useState, useEffect } from 'react';

interface ThemeConfiguratorProps {
  servicesManager: any;
}

const ThemeConfigurator: React.FC<ThemeConfiguratorProps> = ({ servicesManager }) => {
  const { customizationService } = servicesManager.services;

  // Load saved theme or use defaults
  const savedTheme = localStorage.getItem('dentalTheme');
  const defaultTheme = savedTheme
    ? JSON.parse(savedTheme)
    : {
        primaryColor: '#0066cc',
        secondaryColor: '#00a8e8',
        backgroundColor: '#1a1a2e',
        headerColor: '#16213e',
        accentColor: '#00a8e8',
      };

  const [theme, setTheme] = useState(defaultTheme);
  const [isExpanded, setIsExpanded] = useState(false);

  // Predefined color palettes
  const colorPalettes = [
    {
      name: 'Professional Blue (Default)',
      colors: {
        primaryColor: '#0066cc',
        secondaryColor: '#00a8e8',
        backgroundColor: '#1a1a2e',
        headerColor: '#16213e',
        accentColor: '#00a8e8',
      },
    },
    {
      name: 'Calming Green',
      colors: {
        primaryColor: '#00a86b',
        secondaryColor: '#00d084',
        backgroundColor: '#1a2e1a',
        headerColor: '#163e16',
        accentColor: '#00d084',
      },
    },
    {
      name: 'Modern Purple',
      colors: {
        primaryColor: '#6366f1',
        secondaryColor: '#8b5cf6',
        backgroundColor: '#1e1a2e',
        headerColor: '#1e163e',
        accentColor: '#8b5cf6',
      },
    },
    {
      name: 'Warm Orange',
      colors: {
        primaryColor: '#f97316',
        secondaryColor: '#fb923c',
        backgroundColor: '#2e1e1a',
        headerColor: '#3e1e16',
        accentColor: '#fb923c',
      },
    },
    {
      name: 'Clinical Gray',
      colors: {
        primaryColor: '#64748b',
        secondaryColor: '#94a3b8',
        backgroundColor: '#1e1e2e',
        headerColor: '#16162e',
        accentColor: '#94a3b8',
      },
    },
  ];

  // Apply theme to customization service
  const applyTheme = (newTheme: typeof theme) => {
    customizationService.setCustomizations({
      'theme.primaryColor': { $set: newTheme.primaryColor },
      'theme.secondaryColor': { $set: newTheme.secondaryColor },
    });

    // Save to localStorage
    localStorage.setItem('dentalTheme', JSON.stringify(newTheme));
    setTheme(newTheme);
  };

  // Apply theme on mount
  useEffect(() => {
    applyTheme(theme);
  }, []);

  const handleColorChange = (colorKey: keyof typeof theme, value: string) => {
    const newTheme = { ...theme, [colorKey]: value };
    applyTheme(newTheme);
  };

  const handlePaletteSelect = (palette: typeof colorPalettes[0]) => {
    applyTheme(palette.colors);
  };

  const resetToDefault = () => {
    const defaultPalette = colorPalettes[0];
    applyTheme(defaultPalette.colors);
  };

  return (
    <div
      style={{
        backgroundColor: theme.backgroundColor,
        color: '#ffffff',
        padding: '16px',
        borderRadius: '8px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          cursor: 'pointer',
        }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3
          style={{
            fontSize: '16px',
            fontWeight: 'bold',
            margin: 0,
            color: theme.accentColor,
          }}
        >
           Theme Configurator
        </h3>
        <span style={{ fontSize: '20px' }}>{isExpanded ? '▼' : '▶'}</span>
      </div>

      {isExpanded && (
        <>
          {/* Quick Palettes */}
          <div style={{ marginBottom: '20px' }}>
            <h4
              style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '12px',
                color: '#ccc',
              }}
            >
              Quick Palettes
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {colorPalettes.map(palette => (
                <button
                  key={palette.name}
                  onClick={() => handlePaletteSelect(palette)}
                  style={{
                    padding: '10px 12px',
                    backgroundColor: theme.headerColor,
                    color: '#fff',
                    border: `2px solid ${palette.colors.primaryColor}`,
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '500',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.backgroundColor = palette.colors.primaryColor;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.backgroundColor = theme.headerColor;
                  }}
                >
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      backgroundColor: palette.colors.primaryColor,
                    }}
                  />
                  {palette.name}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Colors */}
          <div style={{ marginBottom: '20px' }}>
            <h4
              style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '12px',
                color: '#ccc',
              }}
            >
              Custom Colors
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Primary Color */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    marginBottom: '6px',
                    color: '#aaa',
                  }}
                >
                  Primary Color
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={theme.primaryColor}
                    onChange={e => handleColorChange('primaryColor', e.target.value)}
                    style={{
                      width: '50px',
                      height: '36px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  />
                  <input
                    type="text"
                    value={theme.primaryColor}
                    onChange={e => handleColorChange('primaryColor', e.target.value)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      backgroundColor: theme.headerColor,
                      color: '#fff',
                      border: '1px solid #444',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>

              {/* Secondary Color */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    marginBottom: '6px',
                    color: '#aaa',
                  }}
                >
                  Secondary Color
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={theme.secondaryColor}
                    onChange={e => handleColorChange('secondaryColor', e.target.value)}
                    style={{
                      width: '50px',
                      height: '36px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  />
                  <input
                    type="text"
                    value={theme.secondaryColor}
                    onChange={e => handleColorChange('secondaryColor', e.target.value)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      backgroundColor: theme.headerColor,
                      color: '#fff',
                      border: '1px solid #444',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    marginBottom: '6px',
                    color: '#aaa',
                  }}
                >
                  Accent Color
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={theme.accentColor}
                    onChange={e => handleColorChange('accentColor', e.target.value)}
                    style={{
                      width: '50px',
                      height: '36px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  />
                  <input
                    type="text"
                    value={theme.accentColor}
                    onChange={e => handleColorChange('accentColor', e.target.value)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      backgroundColor: theme.headerColor,
                      color: '#fff',
                      border: '1px solid #444',
                      borderRadius: '4px',
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div style={{ marginBottom: '16px' }}>
            <h4
              style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '12px',
                color: '#ccc',
              }}
            >
              Preview
            </h4>
            <div
              style={{
                padding: '16px',
                backgroundColor: theme.headerColor,
                borderRadius: '6px',
                border: `2px solid ${theme.primaryColor}`,
              }}
            >
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: theme.primaryColor,
                    borderRadius: '4px',
                  }}
                />
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: theme.secondaryColor,
                    borderRadius: '4px',
                  }}
                />
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: theme.accentColor,
                    borderRadius: '4px',
                  }}
                />
              </div>
              <p style={{ margin: 0, fontSize: '12px', color: theme.accentColor }}>
                Theme colors preview
              </p>
            </div>
          </div>

          {/* Reset Button */}
          <button
            onClick={resetToDefault}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: '#444',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '500',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#555';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#444';
            }}
          >
            Reset to Default
          </button>
        </>
      )}
    </div>
  );
};

export default ThemeConfigurator;

