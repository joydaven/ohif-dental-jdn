/**
 * Inject Practice Header directly into the DOM
 * This bypasses the panel registration system
 */

export function injectPracticeHeader(servicesManager) {
  // Check if already injected
  if (document.getElementById('dental-practice-header-injected')) {
    return;
  }

  // Helper function to format patient name
  const formatPatientName = (name) => {
    if (!name) return 'Unknown';
    if (typeof name === 'string') return name;
    
    // Handle DICOM PN format (LastName^FirstName^MiddleName^Prefix^Suffix)
    if (name.Alphabetic) {
      const parts = name.Alphabetic.split('^');
      return `${parts[1] || ''} ${parts[0] || ''}`.trim() || 'Unknown';
    }
    
    return String(name);
  };

  // Helper function to format date
  const formatDate = (date) => {
    if (!date) return '-';
    // DICOM date format: YYYYMMDD
    if (typeof date === 'string' && date.length === 8) {
      return `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
    }
    return date;
  };

  // Helper function to calculate age from birth date
  const calculateAge = (birthDate) => {
    if (!birthDate) return '-';
    
    // DICOM date format: YYYYMMDD
    if (typeof birthDate === 'string' && birthDate.length === 8) {
      const year = parseInt(birthDate.substring(0, 4));
      const month = parseInt(birthDate.substring(4, 6));
      const day = parseInt(birthDate.substring(6, 8));
      
      const birth = new Date(year, month - 1, day);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      
      return age.toString();
    }
    
    return birthDate;
  };

  // Function to update patient info in the UI
  const updatePatientInfoUI = (data) => {
    const patientNameEl = document.getElementById('patient-name');
    const patientIdEl = document.getElementById('patient-id');
    const patientAgeEl = document.getElementById('patient-age');
    const patientSexEl = document.getElementById('patient-sex');
    const studyDateEl = document.getElementById('study-date');

    if (patientNameEl) {
      patientNameEl.textContent = formatPatientName(data.PatientName) || 'Unknown';
    }
    if (patientIdEl) {
      patientIdEl.textContent = data.PatientID || '-';
    }
    if (patientAgeEl) {
      patientAgeEl.textContent = data.PatientAge || calculateAge(data.PatientBirthDate) || '-';
    }
    if (patientSexEl) {
      patientSexEl.textContent = data.PatientSex || '-';
    }
    if (studyDateEl) {
      studyDateEl.textContent = formatDate(data.StudyDate) || '-';
    }
  };

  // Setup subscription to display set service to get patient data
  const setupPatientDataSubscription = (servicesManager) => {
    try {
      const { displaySetService } = servicesManager.services;
      
      if (!displaySetService) {
        console.warn('DisplaySetService not available');
        return;
      }

      // Function to extract patient data from display sets
      const extractPatientData = () => {
        const displaySets = displaySetService.getActiveDisplaySets();
        
        if (!displaySets || displaySets.length === 0) {
          console.log('No active display sets yet');
          return;
        }

        const displaySet = displaySets[0];
        const instance = displaySet?.instances?.[0] || displaySet?.instance;
        
        if (!instance) {
          console.log('No instance data available');
          return;
        }

        console.log('Patient data found:', {
          PatientName: instance.PatientName,
          PatientID: instance.PatientID,
          PatientSex: instance.PatientSex,
          PatientAge: instance.PatientAge,
          PatientBirthDate: instance.PatientBirthDate,
          StudyDate: instance.StudyDate
        });

        updatePatientInfoUI({
          PatientName: instance.PatientName,
          PatientID: instance.PatientID,
          PatientSex: instance.PatientSex,
          PatientAge: instance.PatientAge,
          PatientBirthDate: instance.PatientBirthDate,
          StudyDate: instance.StudyDate
        });
      };

      // Try to get data immediately if available
      extractPatientData();

      // Subscribe to display set changes
      const subscription = displaySetService.subscribe(
        displaySetService.EVENTS.DISPLAY_SETS_ADDED,
        () => {
          console.log('Display sets added, updating patient info');
          extractPatientData();
        }
      );

      console.log('Patient data subscription established');

      // Store subscription for cleanup if needed (ignore TS warning for global)
      // @ts-ignore
      window._dentalPatientDataSubscription = subscription;
    } catch (error) {
      console.error('Error setting up patient data subscription:', error);
    }
  };

  // Wait for the app to be ready
  const checkAndInject = () => {
    // Find the main viewport container that spans full width
    const viewportContainer = document.querySelector('[data-cy="viewport-grid"]')?.parentElement;
    
    if (!viewportContainer) {
      setTimeout(checkAndInject, 500);
      return;
    }

    // Create header container
    const headerContainer = document.createElement('div');
    headerContainer.id = 'dental-practice-header-injected';
    headerContainer.style.position = 'absolute';
    headerContainer.style.top = '52px';
    headerContainer.style.left = '0';
    headerContainer.style.width = 'calc(100% - 40px)';
    headerContainer.style.margin = '0 20px';
    headerContainer.style.height = 'auto';
    headerContainer.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)';
    headerContainer.style.border = '1px solid #0066cc';
    headerContainer.style.borderRadius = '8px';
    headerContainer.style.zIndex = '999';
    headerContainer.style.padding = '12px 20px';
    headerContainer.style.display = 'flex';
    headerContainer.style.flexDirection = 'column';
    headerContainer.style.gap = '10px';
    headerContainer.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.5)';
    headerContainer.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    headerContainer.style.cursor = 'move';

    // Practice name and patient info row
    const topRow = document.createElement('div');
    topRow.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
    `;

    // Practice name with toggle button - draggable handle
    const practiceNameContainer = document.createElement('div');
    practiceNameContainer.className = 'dental-header-drag-handle';
    practiceNameContainer.style.cssText = `
      display: flex;
      align-items: center;
      gap: 15px;
      cursor: grab;
      user-select: none;
      -webkit-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      padding: 4px 0;
    `;
    practiceNameContainer.title = 'Drag to move';

    const practiceName = document.createElement('div');
    practiceName.style.cssText = `
      font-size: 18px;
      font-weight: 600;
      color: #0066cc;
    `;
    practiceName.textContent = 'Dental Imaging Center';

    // Collapse/Expand button
    const collapseBtn = document.createElement('button');
    collapseBtn.style.cssText = `
      padding: 4px 10px;
      background: #334155;
      color: #e2e8f0;
      border: 1px solid #475569;
      border-radius: 4px;
      cursor: pointer;
      font-size: 11px;
      transition: all 0.2s;
    `;
    collapseBtn.textContent = 'Hide Header';
    
    let isCollapsed = false;
    collapseBtn.addEventListener('click', () => {
      isCollapsed = !isCollapsed;
      toothRow.style.display = isCollapsed ? 'none' : 'flex';
      collapseBtn.textContent = isCollapsed ? 'Show Header' : 'Hide Header';
      
      // Adjust body class for spacing
      if (isCollapsed) {
        document.body.classList.add('dental-header-collapsed');
        headerContainer.classList.add('collapsed');
      } else {
        document.body.classList.remove('dental-header-collapsed');
        headerContainer.classList.remove('collapsed');
      }
    });

    practiceNameContainer.appendChild(practiceName);
    practiceNameContainer.appendChild(collapseBtn);

    // Patient info
    const patientInfo = document.createElement('div');
    patientInfo.id = 'dental-patient-info';
    patientInfo.style.cssText = `
      display: flex;
      gap: 20px;
      font-size: 13px;
      color: #cbd5e1;
    `;
    patientInfo.innerHTML = `
      <span><strong>Patient:</strong> <span id="patient-name">Loading...</span></span>
      <span><strong>ID:</strong> <span id="patient-id">-</span></span>
      <span><strong>Age:</strong> <span id="patient-age">-</span></span>
      <span><strong>Sex:</strong> <span id="patient-sex">-</span></span>
      <span><strong>Date:</strong> <span id="study-date">-</span></span>
    `;

    topRow.appendChild(practiceNameContainer);
    topRow.appendChild(patientInfo);

    // Tooth selector row
    const toothRow = document.createElement('div');
    toothRow.style.cssText = `
      display: flex;
      align-items: center;
      gap: 15px;
    `;

    // Label
    const toothLabel = document.createElement('div');
    toothLabel.style.cssText = `
      font-size: 13px;
      font-weight: 600;
      color: #94a3b8;
    `;
    toothLabel.textContent = 'Tooth Selector:';

    // Toggle button for FDI/Universal
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'tooth-notation-toggle';
    toggleBtn.style.cssText = `
      padding: 6px 16px;
      background: linear-gradient(135deg, #0066cc 0%, #0052a3 100%);
      color: white;
      border: 1px solid #0052a3;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      transition: all 0.2s;
      box-shadow: 0 2px 4px rgba(0, 102, 204, 0.3);
    `;
    toggleBtn.textContent = 'FDI Notation';
    
    let currentNotation = 'FDI';
    toggleBtn.addEventListener('click', () => {
      currentNotation = currentNotation === 'FDI' ? 'Universal' : 'FDI';
      toggleBtn.textContent = `${currentNotation} Notation`;
      renderTeeth(currentNotation);
      
      // Visual feedback
      toggleBtn.style.transform = 'scale(0.95)';
      setTimeout(() => {
        toggleBtn.style.transform = 'scale(1)';
      }, 150);
    });

    toggleBtn.addEventListener('mouseenter', () => {
      toggleBtn.style.background = 'linear-gradient(135deg, #0052a3 0%, #003d7a 100%)';
      toggleBtn.style.boxShadow = '0 4px 8px rgba(0, 102, 204, 0.5)';
    });
    toggleBtn.addEventListener('mouseleave', () => {
      toggleBtn.style.background = 'linear-gradient(135deg, #0066cc 0%, #0052a3 100%)';
      toggleBtn.style.boxShadow = '0 2px 4px rgba(0, 102, 204, 0.3)';
    });

    // Tooth grid container
    const toothGrid = document.createElement('div');
    toothGrid.id = 'tooth-grid';
    toothGrid.style.cssText = `
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
      flex: 1;
    `;

    // Selected tooth display
    const selectedDisplay = document.createElement('div');
    selectedDisplay.id = 'selected-tooth-display';
    selectedDisplay.style.cssText = `
      font-size: 12px;
      color: #94a3b8;
      padding: 4px 10px;
      background: #1e293b;
      border-radius: 4px;
      min-width: 120px;
      text-align: center;
    `;
    selectedDisplay.textContent = 'No tooth selected';

    // Function to render teeth
    let selectedTooth = null;
    
    const renderTeeth = (notation) => {
      toothGrid.innerHTML = '';
      
      let teeth = [];
      if (notation === 'FDI') {
        teeth = [
          18, 17, 16, 15, 14, 13, 12, 11,
          21, 22, 23, 24, 25, 26, 27, 28,
          38, 37, 36, 35, 34, 33, 32, 31,
          48, 47, 46, 45, 44, 43, 42, 41
        ];
      } else {
        teeth = Array.from({ length: 32 }, (_, i) => i + 1);
      }

      teeth.forEach(tooth => {
        const btn = document.createElement('button');
        btn.style.cssText = `
          padding: 4px 8px;
          min-width: 36px;
          background: #1e293b;
          color: #cbd5e1;
          border: 1px solid #334155;
          border-radius: 3px;
          cursor: pointer;
          font-size: 11px;
          transition: all 0.15s;
          font-weight: 500;
        `;
        btn.textContent = String(tooth);
        
        if (selectedTooth === tooth) {
          btn.style.background = '#0066cc';
          btn.style.borderColor = '#0052a3';
          btn.style.color = 'white';
        }

        btn.addEventListener('click', () => {
          selectedTooth = tooth;
          selectedDisplay.textContent = `Selected: Tooth #${tooth}`;
          selectedDisplay.style.color = '#0066cc';
          renderTeeth(notation);
          console.log('Selected tooth:', tooth, notation);
        });

        btn.addEventListener('mouseenter', () => {
          if (selectedTooth !== tooth) {
            btn.style.background = '#334155';
            btn.style.borderColor = '#475569';
          }
        });

        btn.addEventListener('mouseleave', () => {
          if (selectedTooth !== tooth) {
            btn.style.background = '#1e293b';
            btn.style.borderColor = '#334155';
          }
        });

        toothGrid.appendChild(btn);
      });
    };

    // Initial render
    renderTeeth('FDI');

    // Assemble tooth row
    toothRow.appendChild(toothLabel);
    toothRow.appendChild(toggleBtn);
    toothRow.appendChild(toothGrid);
    toothRow.appendChild(selectedDisplay);

    // Assemble header
    headerContainer.appendChild(topRow);
    headerContainer.appendChild(toothRow);

    // Insert into body (absolute positioning will handle placement)
    document.body.appendChild(headerContainer);

    // Add drag functionality
    makeDraggable(headerContainer, practiceNameContainer);

    // Add spacing to push content down
    addViewportSpacing();

    // Subscribe to display set changes to get patient data
    if (servicesManager) {
      setupPatientDataSubscription(servicesManager);
    }

    console.log('Dental Practice Header injected successfully (draggable)!');
  };

  // Make header draggable
  const makeDraggable = (element, handle) => {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    
    if (!element || !handle) {
      console.error('Draggable element or handle not found');
      return;
    }
    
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
      element.style.right = 'auto';
      element.style.margin = '0';
    }

    function closeDragElement() {
      handle.style.cursor = 'grab';
      document.onmouseup = null;
      document.onmousemove = null;
    }
    
    console.log('Drag functionality added to Dental Header');
  };

  // Helper to add spacing for viewports
  const addViewportSpacing = () => {
    const style = document.createElement('style');
    style.id = 'dental-header-spacing';
    style.textContent = `
      /* Dental Measurements is now a floating panel - no positioning needed */
      
      /* Push only the main content area down, not the entire body */
      /* Header is at top: 52px (below OHIF toolbar) + ~120px header height = ~172px total */
      .ohif-main-layout {
        padding-top: 180px !important;
        margin-top: 0 !important;
      }
      
      /* Ensure viewport grid starts below dental header */
      [data-cy="viewport-grid"],
      .viewport-grid,
      [class*="ViewportGrid"] {
        margin-top: 0 !important;
        padding-top: 0 !important;
      }
      
      /* When Practice Header is collapsed */
      #dental-practice-header-injected.collapsed {
        height: 50px !important;
      }
      
      body.dental-header-collapsed .ohif-main-layout {
        padding-top: 100px !important;
      }
      
      /* When Measurements Palette is hidden (not needed for floating) */
      body.dental-measurements-hidden .ohif-main-layout {
        padding-top: 150px !important;
      }
      
      body.dental-header-collapsed.dental-measurements-hidden .ohif-main-layout {
        padding-top: 70px !important;
      }
    `;
    
    if (!document.getElementById('dental-header-spacing')) {
      document.head.appendChild(style);
    }
  };

  // Start the injection
  checkAndInject();

  // Expose function for manual updates (ignore TS warning for global)
  // @ts-ignore
  window.updateDentalPatientInfo = (patientData) => {
    updatePatientInfoUI(patientData);
  };
}

