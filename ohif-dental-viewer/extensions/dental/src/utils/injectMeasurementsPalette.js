/**
 * Inject Dental Measurements Palette directly into the DOM
 * This bypasses the panel registration system
 */

export function injectMeasurementsPalette(servicesManager, commandsManager) {
  // Check if already injected
  if (document.getElementById('dental-measurements-palette-injected')) {
    return;
  }

  // Wait for the app to be ready
  const checkAndInject = () => {
    // Check if body is ready
    if (!document.body) {
      setTimeout(checkAndInject, 100);
      return;
    }

    // Create measurements palette container - compact and draggable with fixed size
    const paletteContainer = document.createElement('div');
    paletteContainer.id = 'dental-measurements-palette-injected';
    paletteContainer.style.position = 'fixed';
    paletteContainer.style.bottom = '80px';
    paletteContainer.style.right = '20px';
    paletteContainer.style.width = '300px';
    paletteContainer.style.maxHeight = '400px';
    paletteContainer.style.minHeight = '200px';
    paletteContainer.style.height = 'auto';
    paletteContainer.style.overflow = 'visible';
    paletteContainer.style.background = 'rgba(26, 26, 46, 0.95)';
    paletteContainer.style.border = '1px solid #334155';
    paletteContainer.style.borderRadius = '8px';
    paletteContainer.style.padding = '8px';
    paletteContainer.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    paletteContainer.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.5)';
    paletteContainer.style.zIndex = '1002';

    // Title with collapse button - compact and draggable handle
    const titleRow = document.createElement('div');
    titleRow.className = 'drag-handle';
    titleRow.style.cssText = `
      font-size: 12px;
      font-weight: 600;
      color: #e2e8f0;
      margin-bottom: 6px;
      padding: 4px 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #0f172a;
      border-radius: 4px;
      cursor: move;
      user-select: none;
      -webkit-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
    `;

    const titleLeft = document.createElement('div');
    titleLeft.style.cssText = `
      display: flex;
      align-items: center;
      gap: 10px;
    `;
    titleLeft.innerHTML = `<span>Dental Measurements</span>`;

    // Collapse/Expand button - smaller
    const collapseBtn = document.createElement('button');
    collapseBtn.style.cssText = `
      padding: 2px 6px;
      background: #334155;
      color: #e2e8f0;
      border: 1px solid #475569;
      border-radius: 3px;
      cursor: pointer;
      font-size: 9px;
      transition: all 0.2s;
    `;
    collapseBtn.textContent = 'Hide';
    
    let isCollapsed = false;
    collapseBtn.addEventListener('click', () => {
      isCollapsed = !isCollapsed;
      presetsGrid.style.display = isCollapsed ? 'none' : 'grid';
      exportBtn.style.display = isCollapsed ? 'none' : 'flex';
      collapseBtn.textContent = isCollapsed ? 'Show' : 'Hide';
      titleRow.style.marginBottom = isCollapsed ? '0' : '12px';
      
      // Update body class for spacing adjustment
      if (isCollapsed) {
        document.body.classList.add('dental-measurements-hidden');
      } else {
        document.body.classList.remove('dental-measurements-hidden');
      }
    });

    collapseBtn.addEventListener('mouseenter', () => {
      collapseBtn.style.background = '#475569';
    });
    collapseBtn.addEventListener('mouseleave', () => {
      collapseBtn.style.background = '#334155';
    });

    titleLeft.appendChild(collapseBtn);

    const titleRight = document.createElement('span');
    titleRight.id = 'active-measurements-count';
    titleRight.style.cssText = `font-size: 9px; color: #94a3b8; margin-right: 4px;`;
    titleRight.textContent = '0';

    titleRow.appendChild(titleLeft);
    titleRow.appendChild(titleRight);
    
    const title = titleRow;

    // Measurement presets
    const presets = [
      {
        id: 'periapical-length',
        label: 'Periapical Length',
        icon: '📏',
        toolName: 'Length',
        autoLabel: 'PA length',
        unit: 'mm',
      },
      {
        id: 'canal-angle',
        label: 'Canal Angle',
        icon: '📐',
        toolName: 'Angle',
        autoLabel: 'Canal angle',
        unit: '°',
      },
      {
        id: 'crown-width',
        label: 'Crown Width',
        icon: '↔️',
        toolName: 'Length',
        autoLabel: 'Crown width',
        unit: 'mm',
      },
      {
        id: 'root-length',
        label: 'Root Length',
        icon: '📏',
        toolName: 'Length',
        autoLabel: 'Root length',
        unit: 'mm',
      },
      {
        id: 'bone-loss',
        label: 'Bone Loss',
        icon: '📉',
        toolName: 'Length',
        autoLabel: 'Bone loss',
        unit: 'mm',
      },
      {
        id: 'crown-root-ratio',
        label: 'Crown/Root Ratio',
        icon: '⚖️',
        toolName: 'Length',
        autoLabel: 'C/R ratio',
        unit: '',
      },
    ];

    // Create preset buttons - compact grid
    const presetsGrid = document.createElement('div');
    presetsGrid.style.cssText = `
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      margin-bottom: 6px;
    `;

    presets.forEach(preset => {
      const btn = document.createElement('button');
      btn.style.cssText = `
        padding: 6px 8px;
        background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
        color: #cbd5e1;
        border: 1px solid #334155;
        border-radius: 4px;
        cursor: pointer;
        font-size: 10px;
        transition: all 0.2s;
        text-align: left;
        display: flex;
        flex-direction: column;
        gap: 2px;
      `;
      btn.innerHTML = `
        <div style="font-weight: 500; font-size: 10px;">${preset.label}</div>
        <div style="font-size: 8px; color: #64748b;">${preset.autoLabel}</div>
      `;

      btn.addEventListener('click', () => {
        // Activate the tool
        activateTool(preset);
        
        // Visual feedback
        btn.style.background = 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)';
        btn.style.borderColor = '#0066cc';
        
        setTimeout(() => {
          btn.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
          btn.style.borderColor = '#334155';
        }, 300);
      });

      btn.addEventListener('mouseenter', () => {
        btn.style.background = 'linear-gradient(135deg, #334155 0%, #1e293b 100%)';
        btn.style.borderColor = '#475569';
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
        btn.style.borderColor = '#334155';
      });

      presetsGrid.appendChild(btn);
    });

    // Export button - compact, no emoji
    const exportBtn = document.createElement('button');
    exportBtn.style.cssText = `
      width: 100%;
      padding: 6px;
      background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
      color: white;
      border: 1px solid #15803d;
      border-radius: 4px;
      cursor: pointer;
      font-size: 10px;
      font-weight: 600;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    `;
    exportBtn.textContent = 'Export JSON';

    exportBtn.addEventListener('click', () => {
      exportMeasurements();
      
      // Visual feedback
      const originalText = exportBtn.textContent;
      exportBtn.textContent = 'Exported!';
      setTimeout(() => {
        exportBtn.textContent = originalText;
      }, 2000);
    });

    exportBtn.addEventListener('mouseenter', () => {
      exportBtn.style.background = 'linear-gradient(135deg, #15803d 0%, #166534 100%)';
    });

    exportBtn.addEventListener('mouseleave', () => {
      exportBtn.style.background = 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)';
    });

    // Assemble palette
    paletteContainer.appendChild(title);
    paletteContainer.appendChild(presetsGrid);
    paletteContainer.appendChild(exportBtn);

    // Insert into body (floating panel)
    document.body.appendChild(paletteContainer);

    // Add drag functionality after a brief delay to ensure DOM is ready
    setTimeout(() => {
      makeDraggable(paletteContainer, titleRow);
      console.log(' Dental Measurements Palette injected successfully (draggable)!');
    }, 100);
  };

  // Make element draggable
  const makeDraggable = (element, handle) => {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    
    if (!element || !handle) {
      console.error('Draggable element or handle not found');
      return;
    }
    
    // Add visual feedback
    handle.style.cursor = 'grab';
    handle.title = 'Drag to move';
    
    handle.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
      e = e || window.event;
      e.preventDefault();
      e.stopPropagation();
      
      handle.style.cursor = 'grabbing';
      
      pos3 = e.clientX;
      pos4 = e.clientY;
      document.onmouseup = closeDragElement;
      document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
      e = e || window.event;
      e.preventDefault();
      
      pos1 = pos3 - e.clientX;
      pos2 = pos4 - e.clientY;
      pos3 = e.clientX;
      pos4 = e.clientY;
      
      const newTop = element.offsetTop - pos2;
      const newLeft = element.offsetLeft - pos1;
      
      element.style.top = newTop + "px";
      element.style.left = newLeft + "px";
      element.style.right = 'auto'; // Remove right positioning when dragging
      element.style.bottom = 'auto'; // Remove bottom positioning when dragging
    }

    function closeDragElement() {
      handle.style.cursor = 'grab';
      document.onmouseup = null;
      document.onmousemove = null;
    }
    
    console.log('Drag functionality added to:', element.id);
  };

  // Helper to activate a measurement tool
  const activateTool = (preset) => {
    console.log('🔧 Activating tool:', preset.toolName, 'with label:', preset.autoLabel);
    
    // Store the auto-label for this measurement
    window.dentalCurrentMeasurementLabel = preset.autoLabel;
    
    // Strategy 1: Use OHIF's commandsManager (most reliable)
    if (commandsManager) {
      try {
        // Map preset tool names to actual OHIF tool names
        const toolNameMap = {
          'Length': 'Length',
          'Angle': 'Angle',
        };
        
        const ohifToolName = toolNameMap[preset.toolName] || preset.toolName;
        
        // Use setToolActiveToolbar command to activate across all tool groups
        commandsManager.runCommand('setToolActiveToolbar', {
          toolName: ohifToolName,
        });
        
        console.log(' Tool activated via commandsManager:', ohifToolName);
        return;
      } catch (error) {
        console.log(' CommandsManager failed:', error.message);
        console.log('Falling back to button click method...');
      }
    } else {
      console.log(' CommandsManager not available');
    }
    
    // Strategy 2: Try to find and click the tool button in the toolbar
    let toolButton = null;
    
    // Look for measurement tools in the toolbar
    const allButtons = document.querySelectorAll('button, [role="button"]');
    toolButton = Array.from(allButtons).find(btn => {
      const ariaLabel = btn.getAttribute('aria-label') || '';
      const title = btn.getAttribute('title') || '';
      const dataCy = btn.getAttribute('data-cy') || '';
      const text = btn.textContent || '';
      
      // Check if this button is for the tool we want
      const combined = (ariaLabel + title + dataCy + text).toLowerCase();
      const toolNameLower = preset.toolName.toLowerCase();
      
      return combined.includes(toolNameLower) && 
             (combined.includes('tool') || combined.includes('measure'));
    });
    
    // Click the button if found
    if (toolButton) {
      toolButton.click();
      console.log(' Tool activated via button click:', preset.toolName);
      return;
    }
    
    // Strategy 3: Show user instruction
    console.log(' Auto-activation failed. Please manually click the tool from the toolbar.');
    console.log(' Required tool:', preset.toolName);
    console.log(' Label will be:', preset.autoLabel);
    
    // Show a notification to the user
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 70px;
      right: 20px;
      background: linear-gradient(135deg, #0066cc 0%, #0052a3 100%);
      color: white;
      padding: 12px 16px;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      z-index: 10000;
      font-size: 13px;
      max-width: 300px;
      animation: slideIn 0.3s ease-out;
    `;
    notification.innerHTML = `
      <div style="font-weight: 600; margin-bottom: 4px;">Tool Activation</div>
      <div>Please click the <strong>${preset.toolName}</strong> tool from the toolbar to draw "${preset.autoLabel}"</div>
    `;
    
    // Add slide-in animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      notification.style.transition = 'opacity 0.3s';
      notification.style.opacity = '0';
      setTimeout(() => notification.remove(), 300);
    }, 4000);
  };

  // Helper to export measurements
  const exportMeasurements = () => {
    let measurements = [];
    
    // Strategy 1: Get measurements from OHIF's MeasurementService
    if (servicesManager && servicesManager.services?.measurementService) {
      try {
        const { measurementService } = servicesManager.services;
        const allMeasurements = measurementService.getMeasurements();
        
        console.log(' Found measurements in service:', allMeasurements.length);
        
        measurements = allMeasurements.map((measurement, index) => {
          // Extract measurement data
          const label = measurement.label || 'Measurement';
          const displayText = measurement.displayText?.primary?.join(', ') || '';
          const unit = measurement.unit || '';
          
          return {
            id: index + 1,
            label: `${label}: ${displayText}`,
            type: measurement.type || 'unknown',
            value: displayText,
            unit: unit,
            referenceStudyUID: measurement.referenceStudyUID,
            referenceSeriesUID: measurement.referenceSeriesUID,
            timestamp: new Date().toISOString(),
          };
        });
      } catch (error) {
        console.log(' Could not get measurements from service:', error.message);
      }
    }
    
    // Strategy 2: Try to get measurements from the DOM
    if (measurements.length === 0) {
      const measurementElements = document.querySelectorAll('[data-cy="measurement-item"], .measurement-item, [class*="measurement"]');
      
      measurements = Array.from(measurementElements)
        .map((el, index) => {
          const text = el.textContent || '';
          // Skip if text is too short or looks like a header
          if (text.trim().length < 3 || text.includes('Measurements') || text.includes('Panel')) {
            return null;
          }
          return {
            id: index + 1,
            label: text.trim(),
            timestamp: new Date().toISOString(),
          };
        })
        .filter(m => m !== null);
    }

    // If still no measurements found, create informative message
    if (measurements.length === 0) {
      measurements.push({
        id: 1,
        label: 'No measurements available',
        note: 'Create measurements using the dental presets above',
        timestamp: new Date().toISOString(),
      });
      console.log(' No measurements found to export');
    } else {
      console.log(` Exporting ${measurements.length} measurement(s)`);
    }

    const exportData = {
      practiceName: 'Dental Imaging Center',
      patientName: document.getElementById('patient-name')?.textContent || 'Unknown',
      patientId: document.getElementById('patient-id')?.textContent || 'Unknown',
      studyDate: document.getElementById('study-date')?.textContent || new Date().toLocaleDateString(),
      exportDate: new Date().toISOString(),
      measurements: measurements,
      totalMeasurements: measurements.length,
    };

    // Create and download JSON file
    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dental-measurements-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);

    console.log(' Measurements exported:', exportData);
  };

  // Start the injection
  checkAndInject();
}

