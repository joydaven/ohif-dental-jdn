/**
 * Inject a floating theme configurator button into the page
 * This works without needing to be registered as a panel
 */

export function injectThemeConfigurator(customizationService) {
  // Check if already injected
  if (document.getElementById('dental-theme-configurator')) {
    return;
  }

  // Color palettes
  const colorPalettes = [
    {
      name: 'Professional Blue',
      primaryColor: '#0066cc',
      secondaryColor: '#00a8e8',
    },
    {
      name: 'Calming Green',
      primaryColor: '#00a86b',
      secondaryColor: '#00d084',
    },
    {
      name: 'Modern Purple',
      primaryColor: '#6366f1',
      secondaryColor: '#8b5cf6',
    },
    {
      name: 'Warm Orange',
      primaryColor: '#f97316',
      secondaryColor: '#fb923c',
    },
    {
      name: 'Clinical Gray',
      primaryColor: '#64748b',
      secondaryColor: '#94a3b8',
    },
  ];

  // Load saved theme
  const savedTheme = localStorage.getItem('dentalTheme');
  let currentTheme = savedTheme
    ? JSON.parse(savedTheme)
    : {
        primaryColor: '#0066cc',
        secondaryColor: '#00a8e8',
        sidebarColor: '#1a1a2e',
        headerColor: '#0f1729',
        fontFamily: 'system-ui',
        fontSize: 'medium',
      };

  // Apply theme function
  function applyTheme(theme) {
    currentTheme = theme;
    localStorage.setItem('dentalTheme', JSON.stringify(theme));

    // Apply to customization service
    customizationService.setCustomizations({
      'theme.primaryColor': { $set: theme.primaryColor },
      'theme.secondaryColor': { $set: theme.secondaryColor },
    });

    // Update custom CSS
    updateCustomCSS(theme);
  }

  // Font families and sizes
  const fontFamilies = {
    'system-ui': 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    'inter': '"Inter", system-ui, sans-serif',
    'roboto': '"Roboto", system-ui, sans-serif',
    'open-sans': '"Open Sans", system-ui, sans-serif',
  };

  const fontSizes = {
    small: '13px',
    medium: '14px',
    large: '16px',
  };

  // Update custom CSS
  function updateCustomCSS(theme) {
    let style = document.getElementById('dental-theme-custom-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dental-theme-custom-css';
      document.head.appendChild(style);
    }

    const fontFamily = fontFamilies[theme.fontFamily] || fontFamilies['system-ui'];
    const fontSize = fontSizes[theme.fontSize] || fontSizes['medium'];

    style.textContent = `
      /* Dental Mode Custom Styling */
      
      /* Typography - Apply globally */
      body, #root, * {
        font-family: ${fontFamily} !important;
      }
      
      /* Font size for all text elements */
      body, #root, div, span, p, button, label, input, select, textarea {
        font-size: ${fontSize} !important;
      }
      
      /* Viewport overlays and labels */
      [data-cy="viewport-grid"] *,
      [class*="viewport"] *,
      [class*="ViewportLabel"] *,
      [class*="ViewportOverlay"] * {
        font-size: ${fontSize} !important;
      }
      
      /* Sidebar and panels */
      [class*="SidePanel"] *,
      [class*="ohif-scrollable"] *,
      .ohif-scrollable-area * {
        font-size: ${fontSize} !important;
      }
      
      /* Study list and thumbnails */
      [class*="StudyBrowser"] *,
      [class*="ThumbnailList"] * {
        font-size: ${fontSize} !important;
      }
      
      [data-cy="viewport-grid"] {
        background-color: #0a0a1a !important;
      }
      
      /* Active tool buttons */
      button[data-active="true"],
      button.active {
        background-color: ${theme.primaryColor} !important;
        border-color: ${theme.secondaryColor} !important;
      }
      
      /* Hover states */
      button:hover:not(:disabled) {
        background-color: ${theme.secondaryColor}33 !important;
        border-color: ${theme.secondaryColor} !important;
      }
      
      /* Sidebar Background - Left & Right Panels */
      aside,
      [class*="SidePanel"],
      [class*="ohif-scrollable"],
      .ohif-scrollable-area,
      [class*="StudyBrowser"],
      div[style*="flex-direction: column"][style*="overflow"] {
        background-color: ${theme.sidebarColor || '#1a1a2e'} !important;
      }
      
      /* Right sidebar - Measurements panel */
      [data-cy="measurements-panel"],
      aside:last-child,
      div[class*="right"] aside,
      #root > div > div > aside:last-of-type,
      body > div > div > div > aside:last-of-type {
        background-color: ${theme.sidebarColor || '#1a1a2e'} !important;
      }
      
      /* All vertical borders between panels */
      aside + *,
      * + aside,
      [class*="border-l"],
      [class*="border-r"],
      div[class*="border"][class*="border-primary"],
      [data-cy="viewport-grid"] + aside {
        border-left-color: ${theme.headerColor || '#0f1729'} !important;
        border-right-color: ${theme.headerColor || '#0f1729'} !important;
      }
      
      /* Header/Top Bar - Navigation - TARGET SPECIFIC OHIF CLASSES */
      .bg-secondary-dark,
      header,
      header > *,
      [class*="Header"],
      [class*="ViewerHeader"],
      [class*="NavBar"],
      nav {
        background-color: ${theme.headerColor || '#0f1729'} !important;
        background: ${theme.headerColor || '#0f1729'} !important;
      }
      
      /* Force header background - Tailwind override with high specificity */
      div.bg-secondary-dark,
      div[class*="bg-secondary"],
      .bg-primary-dark,
      .bg-primary-main,
      .bg-black {
        background-color: ${theme.headerColor || '#0f1729'} !important;
      }
      
      /* Panel headers */
      .ohif-scrollable-area > div:first-child {
        background-color: ${theme.headerColor || '#0f1729'} !important;
        border-bottom: 2px solid ${theme.primaryColor} !important;
      }
      
      /* Left sidebar border - Remove or match header color */
      aside,
      [class*="SidePanel"],
      aside > div,
      [data-cy="study-browser-panel"] {
        border-color: ${theme.headerColor || '#0f1729'} !important;
        border-left: none !important;
        border-top: none !important;
      }
      
      /* Remove green/teal border from sidebar */
      div[class*="border-"],
      aside[class*="border-"],
      [class*="SidePanel"][class*="border-"] {
        border-color: ${theme.headerColor || '#0f1729'} !important;
      }
      
      /* Specifically target any cyan/green borders */
      [class*="border-cyan"],
      [class*="border-teal"],
      [class*="border-primary"],
      .border-primary,
      .border-primary-active {
        border-color: ${theme.headerColor || '#0f1729'} !important;
      }
      
      /* Theme configurator button */
      #dental-theme-button {
        background: linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor}) !important;
      }
    `;
  }

  // Create floating button with Palette/Theme icon SVG
  const button = document.createElement('button');
  button.id = 'dental-theme-button';
  button.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C12.55 22 13 21.55 13 21C13 20.76 12.92 20.54 12.79 20.37C12.67 20.19 12.6 19.97 12.6 19.74C12.6 19.19 13.05 18.74 13.6 18.74H15C18.31 18.74 21 16.05 21 12.74C21 6.87 16.73 2 12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="6.5" cy="11.5" r="1.5" fill="currentColor"/>
      <circle cx="9.5" cy="7.5" r="1.5" fill="currentColor"/>
      <circle cx="14.5" cy="7.5" r="1.5" fill="currentColor"/>
      <circle cx="17.5" cy="11.5" r="1.5" fill="currentColor"/>
    </svg>
  `;
  button.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    border: none;
    cursor: pointer;
    z-index: 9999;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    transition: transform 0.2s, box-shadow 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  `;

  button.onmouseenter = () => {
    button.style.transform = 'scale(1.1)';
    button.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.4)';
  };

  button.onmouseleave = () => {
    button.style.transform = 'scale(1)';
    button.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
  };

  // Create modal
  const modal = document.createElement('div');
  modal.id = 'dental-theme-configurator';
  modal.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: #1a1a2e;
    padding: 24px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    z-index: 10000;
    display: none;
    max-width: 400px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    color: white;
    font-family: system-ui, -apple-system, sans-serif;
  `;

  // Modal content
  modal.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2 style="margin: 0; font-size: 20px; color: #00a8e8;">Theme Configurator</h2>
      <button id="close-theme-modal" style="background: none; border: none; color: white; font-size: 24px; cursor: pointer; padding: 0; width: 32px; height: 32px;">×</button>
    </div>

    <div style="margin-bottom: 24px;">
      <h3 style="font-size: 14px; font-weight: 600; margin-bottom: 12px; color: #ccc;">Quick Palettes</h3>
      <div id="palette-buttons" style="display: flex; flex-direction: column; gap: 8px;"></div>
    </div>

    <div style="margin-bottom: 24px;">
      <h3 style="font-size: 14px; font-weight: 600; margin-bottom: 12px; color: #ccc;">Typography</h3>
      
      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 12px; margin-bottom: 6px; color: #aaa;">Font Family</label>
        <select id="font-family-select" style="width: 100%; padding: 8px 12px; background: #16213e; color: white; border: 1px solid #444; border-radius: 4px; font-size: 13px; cursor: pointer;">
          <option value="system-ui" ${currentTheme.fontFamily === 'system-ui' ? 'selected' : ''}>System UI (Default)</option>
          <option value="inter" ${currentTheme.fontFamily === 'inter' ? 'selected' : ''}>Inter</option>
          <option value="roboto" ${currentTheme.fontFamily === 'roboto' ? 'selected' : ''}>Roboto</option>
          <option value="open-sans" ${currentTheme.fontFamily === 'open-sans' ? 'selected' : ''}>Open Sans</option>
        </select>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 12px; margin-bottom: 6px; color: #aaa;">Font Size</label>
        <select id="font-size-select" style="width: 100%; padding: 8px 12px; background: #16213e; color: white; border: 1px solid #444; border-radius: 4px; font-size: 13px; cursor: pointer;">
          <option value="small" ${currentTheme.fontSize === 'small' ? 'selected' : ''}>Small (13px)</option>
          <option value="medium" ${currentTheme.fontSize === 'medium' ? 'selected' : ''}>Medium (14px)</option>
          <option value="large" ${currentTheme.fontSize === 'large' ? 'selected' : ''}>Large (16px)</option>
        </select>
      </div>
    </div>

    <div style="margin-bottom: 24px;">
      <h3 style="font-size: 14px; font-weight: 600; margin-bottom: 12px; color: #ccc;">Custom Colors</h3>
      
      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 12px; margin-bottom: 6px; color: #aaa;">Primary Color</label>
        <div style="display: flex; gap: 8px; align-items: center;">
          <input type="color" id="primary-color-picker" value="${currentTheme.primaryColor}" style="width: 50px; height: 36px; border: none; border-radius: 4px; cursor: pointer;">
          <input type="text" id="primary-color-text" value="${currentTheme.primaryColor}" style="flex: 1; padding: 8px 12px; background: #16213e; color: white; border: 1px solid #444; border-radius: 4px; font-size: 13px;">
        </div>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 12px; margin-bottom: 6px; color: #aaa;">Secondary Color</label>
        <div style="display: flex; gap: 8px; align-items: center;">
          <input type="color" id="secondary-color-picker" value="${currentTheme.secondaryColor}" style="width: 50px; height: 36px; border: none; border-radius: 4px; cursor: pointer;">
          <input type="text" id="secondary-color-text" value="${currentTheme.secondaryColor}" style="flex: 1; padding: 8px 12px; background: #16213e; color: white; border: 1px solid #444; border-radius: 4px; font-size: 13px;">
        </div>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 12px; margin-bottom: 6px; color: #aaa;">Sidebar Color</label>
        <div style="display: flex; gap: 8px; align-items: center;">
          <input type="color" id="sidebar-color-picker" value="${currentTheme.sidebarColor}" style="width: 50px; height: 36px; border: none; border-radius: 4px; cursor: pointer;">
          <input type="text" id="sidebar-color-text" value="${currentTheme.sidebarColor}" style="flex: 1; padding: 8px 12px; background: #16213e; color: white; border: 1px solid #444; border-radius: 4px; font-size: 13px;">
        </div>
      </div>

      <div style="margin-bottom: 16px;">
        <label style="display: block; font-size: 12px; margin-bottom: 6px; color: #aaa;">Header Color</label>
        <div style="display: flex; gap: 8px; align-items: center;">
          <input type="color" id="header-color-picker" value="${currentTheme.headerColor}" style="width: 50px; height: 36px; border: none; border-radius: 4px; cursor: pointer;">
          <input type="text" id="header-color-text" value="${currentTheme.headerColor}" style="flex: 1; padding: 8px 12px; background: #16213e; color: white; border: 1px solid #444; border-radius: 4px; font-size: 13px;">
        </div>
      </div>
    </div>

    <div style="margin-bottom: 16px;">
      <h3 style="font-size: 14px; font-weight: 600; margin-bottom: 12px; color: #ccc;">Preview</h3>
      <div style="padding: 16px; background: #16213e; border-radius: 6px; border: 2px solid ${currentTheme.primaryColor};">
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 12px;">
          <div style="text-align: center;">
            <div id="preview-primary" style="width: 100%; height: 40px; background: ${currentTheme.primaryColor}; border-radius: 4px; margin-bottom: 4px;"></div>
            <span style="font-size: 10px; color: #aaa;">Primary</span>
          </div>
          <div style="text-align: center;">
            <div id="preview-secondary" style="width: 100%; height: 40px; background: ${currentTheme.secondaryColor}; border-radius: 4px; margin-bottom: 4px;"></div>
            <span style="font-size: 10px; color: #aaa;">Secondary</span>
          </div>
          <div style="text-align: center;">
            <div id="preview-sidebar" style="width: 100%; height: 40px; background: ${currentTheme.sidebarColor}; border-radius: 4px; margin-bottom: 4px;"></div>
            <span style="font-size: 10px; color: #aaa;">Sidebar</span>
          </div>
          <div style="text-align: center;">
            <div id="preview-header" style="width: 100%; height: 40px; background: ${currentTheme.headerColor}; border-radius: 4px; margin-bottom: 4px;"></div>
            <span style="font-size: 10px; color: #aaa;">Header</span>
          </div>
        </div>
        <p style="margin: 0; font-size: 12px; color: ${currentTheme.secondaryColor};">Theme colors preview</p>
      </div>
    </div>

    <button id="reset-theme" style="width: 100%; padding: 10px; background: #444; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 500;">
      Reset to Default
    </button>
  `;

  // Add palette buttons
  const paletteContainer = modal.querySelector('#palette-buttons');
  colorPalettes.forEach(palette => {
    const btn = document.createElement('button');
    btn.innerHTML = `
      <div style="width: 20px; height: 20px; border-radius: 4px; background: ${palette.primaryColor};"></div>
      ${palette.name}
    `;
    btn.style.cssText = `
      padding: 10px 12px;
      background: #16213e;
      color: white;
      border: 2px solid ${palette.primaryColor};
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    `;
    btn.onmouseenter = () => {
      btn.style.background = palette.primaryColor;
    };
    btn.onmouseleave = () => {
      btn.style.background = '#16213e';
    };
    btn.onclick = () => {
      applyTheme({
        ...currentTheme,
        primaryColor: palette.primaryColor,
        secondaryColor: palette.secondaryColor,
      });
      updateModalInputs();
    };
    paletteContainer.appendChild(btn);
  });

  // Update modal inputs
  function updateModalInputs() {
    document.getElementById('primary-color-picker').value = currentTheme.primaryColor;
    document.getElementById('primary-color-text').value = currentTheme.primaryColor;
    document.getElementById('secondary-color-picker').value = currentTheme.secondaryColor;
    document.getElementById('secondary-color-text').value = currentTheme.secondaryColor;
    document.getElementById('sidebar-color-picker').value = currentTheme.sidebarColor;
    document.getElementById('sidebar-color-text').value = currentTheme.sidebarColor;
    document.getElementById('header-color-picker').value = currentTheme.headerColor;
    document.getElementById('header-color-text').value = currentTheme.headerColor;
    document.getElementById('preview-primary').style.background = currentTheme.primaryColor;
    document.getElementById('preview-secondary').style.background = currentTheme.secondaryColor;
    document.getElementById('preview-sidebar').style.background = currentTheme.sidebarColor;
    document.getElementById('preview-header').style.background = currentTheme.headerColor;
  }

  // Typography events
  modal.querySelector('#font-family-select').onchange = e => {
    currentTheme.fontFamily = e.target.value;
    applyTheme(currentTheme);
  };

  modal.querySelector('#font-size-select').onchange = e => {
    currentTheme.fontSize = e.target.value;
    applyTheme(currentTheme);
  };

  // Color picker events
  modal.querySelector('#primary-color-picker').oninput = e => {
    currentTheme.primaryColor = e.target.value;
    applyTheme(currentTheme);
    updateModalInputs();
  };

  modal.querySelector('#primary-color-text').oninput = e => {
    if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
      currentTheme.primaryColor = e.target.value;
      applyTheme(currentTheme);
      updateModalInputs();
    }
  };

  modal.querySelector('#secondary-color-picker').oninput = e => {
    currentTheme.secondaryColor = e.target.value;
    applyTheme(currentTheme);
    updateModalInputs();
  };

  modal.querySelector('#secondary-color-text').oninput = e => {
    if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
      currentTheme.secondaryColor = e.target.value;
      applyTheme(currentTheme);
      updateModalInputs();
    }
  };

  // Sidebar color picker events
  modal.querySelector('#sidebar-color-picker').oninput = e => {
    currentTheme.sidebarColor = e.target.value;
    applyTheme(currentTheme);
    updateModalInputs();
  };

  modal.querySelector('#sidebar-color-text').oninput = e => {
    if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
      currentTheme.sidebarColor = e.target.value;
      applyTheme(currentTheme);
      updateModalInputs();
    }
  };

  // Header color picker events
  modal.querySelector('#header-color-picker').oninput = e => {
    currentTheme.headerColor = e.target.value;
    applyTheme(currentTheme);
    updateModalInputs();
  };

  modal.querySelector('#header-color-text').oninput = e => {
    if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
      currentTheme.headerColor = e.target.value;
      applyTheme(currentTheme);
      updateModalInputs();
    }
  };

  // Reset button
  modal.querySelector('#reset-theme').onclick = () => {
    applyTheme({
      primaryColor: '#0066cc',
      secondaryColor: '#00a8e8',
      sidebarColor: '#1a1a2e',
      headerColor: '#0f1729',
      fontFamily: 'system-ui',
      fontSize: 'medium',
    });
    updateModalInputs();
    modal.querySelector('#font-family-select').value = 'system-ui';
    modal.querySelector('#font-size-select').value = 'medium';
  };

  // Close button
  modal.querySelector('#close-theme-modal').onclick = () => {
    modal.style.display = 'none';
  };

  // Toggle modal
  button.onclick = () => {
    modal.style.display = modal.style.display === 'none' ? 'block' : 'none';
  };

  // Close on outside click
  window.addEventListener('click', e => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  // Append to body
  document.body.appendChild(button);
  document.body.appendChild(modal);

  // Apply initial theme
  applyTheme(currentTheme);

  console.log('Dental Theme Configurator injected! Click the floating settings button to customize.');
}

