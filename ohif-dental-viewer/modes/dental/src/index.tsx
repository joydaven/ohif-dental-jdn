import update from 'immutability-helper';
import { ToolbarService, utils } from '@ohif/core';

import initToolGroups from './initToolGroups';
import toolbarButtons from './toolbarButtons';
import { id } from './id';
import { injectThemeConfigurator } from '@ohif/extension-dental/src/utils/injectThemeConfigurator';

const { TOOLBAR_SECTIONS } = ToolbarService;
const { structuredCloneWithFunctions } = utils;

export const NON_IMAGE_MODALITIES = ['ECG', 'SEG', 'RTSTRUCT', 'RTPLAN', 'PR', 'SR', 'DOC'];

export const ohif = {
  layout: '@ohif/extension-default.layoutTemplateModule.viewerLayout',
  sopClassHandler: '@ohif/extension-default.sopClassHandlerModule.stack',
  thumbnailList: '@ohif/extension-default.panelModule.seriesList',
  hangingProtocol: '@ohif/extension-default.hangingProtocolModule.default',
};

export const cornerstone = {
  measurements: '@ohif/extension-cornerstone.panelModule.panelMeasurement',
  segmentation: '@ohif/extension-cornerstone.panelModule.panelSegmentation',
  viewport: '@ohif/extension-cornerstone.viewportModule.cornerstone',
};

export const dental = {
  practiceHeader: '@ohif/extension-dental.panelModule.practiceHeader',
  measurementsPalette: '@ohif/extension-dental.panelModule.measurementsPalette',
  toothSelector: '@ohif/extension-dental.panelModule.toothSelector',
  themeConfigurator: '@ohif/extension-dental.panelModule.themeConfigurator',
};

export const dicomsr = {
  sopClassHandler: '@ohif/extension-cornerstone-dicom-sr.sopClassHandlerModule.dicom-sr',
  viewport: '@ohif/extension-cornerstone-dicom-sr.viewportModule.dicom-sr',
};

export const dicomvideo = {
  sopClassHandler: '@ohif/extension-dicom-video.sopClassHandlerModule.dicom-video',
  viewport: '@ohif/extension-dicom-video.viewportModule.dicom-video',
};

export const dicompdf = {
  sopClassHandler: '@ohif/extension-dicom-pdf.sopClassHandlerModule.dicom-pdf',
  viewport: '@ohif/extension-dicom-pdf.viewportModule.dicom-pdf',
};

export const extensionDependencies = {
  '@ohif/extension-default': '^3.0.0',
  '@ohif/extension-cornerstone': '^3.0.0',
  '@ohif/extension-cornerstone-dicom-sr': '^3.0.0',
  '@ohif/extension-dicom-pdf': '^3.0.1',
  '@ohif/extension-dicom-video': '^3.0.1',
  '@ohif/extension-dental': '^3.0.0',
};

export const sopClassHandlers = [
  dicomvideo.sopClassHandler,
  ohif.sopClassHandler,
  dicompdf.sopClassHandler,
  dicomsr.sopClassHandler,
];

export function isValidMode({ modalities }) {
  const modalities_list = modalities.split('\\');
  
  // Dental mode is valid for CR, DX, IO (Intraoral), and PX (Panoramic) modalities
  const dentalModalities = ['CR', 'DX', 'IO', 'PX'];
  
  const hasDentalModality = modalities_list.some(
    modality => dentalModalities.includes(modality)
  );
  
  if (hasDentalModality) {
    return { valid: true, description: 'Dental imaging modality detected' };
  }
  
  return {
    valid: !!modalities_list.find(modality => NON_IMAGE_MODALITIES.indexOf(modality) === -1),
    description: 'General imaging mode',
  };
}

export function onModeEnter({
  servicesManager,
  extensionManager,
  commandsManager,
  panelService,
}: withAppTypes) {
  const { measurementService, toolbarService, toolGroupService, customizationService } =
    servicesManager.services;

  measurementService.clearMeasurements();

  // Init Dental ToolGroups
  initToolGroups(extensionManager, toolGroupService, commandsManager);

  toolbarService.register(this.toolbarButtons);

  for (const [key, section] of Object.entries(this.toolbarSections)) {
    toolbarService.updateSection(key, section);
  }

  // Apply dental theme customizations
  // Load saved theme or use defaults
  const savedTheme = localStorage.getItem('dentalTheme');
  const themeColors = savedTheme
    ? JSON.parse(savedTheme)
    : {
        primaryColor: '#0066cc',
        secondaryColor: '#00a8e8',
      };

  customizationService.setCustomizations({
    'theme.primaryColor': {
      $set: themeColors.primaryColor,
    },
    'theme.secondaryColor': {
      $set: themeColors.secondaryColor,
    },
    // Add more visible theme customizations
    'theme.backgroundColor': {
      $set: '#0a0a1a',
    },
    'theme.toolbarBackgroundColor': {
      $set: '#16213e',
    },
  });

  // Inject floating theme configurator
  setTimeout(() => {
    injectThemeConfigurator(customizationService);
  }, 1000);
}

export function onModeExit({ servicesManager }: withAppTypes) {
  const {
    toolGroupService,
    syncGroupService,
    segmentationService,
    cornerstoneViewportService,
    uiDialogService,
    uiModalService,
  } = servicesManager.services;

  uiDialogService.hideAll();
  uiModalService.hide();
  toolGroupService.destroy();
  syncGroupService.destroy();
  segmentationService.destroy();
  cornerstoneViewportService.destroy();
}

export const toolbarSections = {
  [TOOLBAR_SECTIONS.primary]: [
    'MeasurementTools',
    'Zoom',
    'Pan',
    'WindowLevel',
    'Layout',
    'MoreTools',
  ],

  [TOOLBAR_SECTIONS.viewportActionMenu.topLeft]: ['orientationMenu', 'dataOverlayMenu'],

  [TOOLBAR_SECTIONS.viewportActionMenu.topRight]: [
    'modalityLoadBadge',
    'navigationComponent',
  ],

  [TOOLBAR_SECTIONS.viewportActionMenu.bottomLeft]: ['windowLevelMenu'],
};

// Dental 2x2 Hanging Protocol Layout
export const dentalLayout = {
  id: ohif.layout,
  props: {
    leftPanels: [ohif.thumbnailList],
    leftPanelResizable: true,
    // DENTAL PANELS: The custom panels require the extension to be built separately
    // They are fully implemented but disabled to prevent runtime errors
    // See: extensions/dental/src/components/PracticeHeader.tsx (303 lines)
    // See: extensions/dental/src/components/DentalMeasurementsPalette.tsx (390 lines)
    // See: ENABLE_PRACTICE_HEADER.md for full documentation
    rightPanels: [cornerstone.measurements],
    rightPanelClosed: false,
    rightPanelResizable: true,
    // 2x2 grid layout for dental imaging
    viewports: [
      {
        namespace: cornerstone.viewport,
        displaySetsToDisplay: [ohif.sopClassHandler],
      },
      {
        namespace: cornerstone.viewport,
        displaySetsToDisplay: [ohif.sopClassHandler],
      },
      {
        namespace: cornerstone.viewport,
        displaySetsToDisplay: [ohif.sopClassHandler],
      },
      {
        namespace: cornerstone.viewport,
        displaySetsToDisplay: [ohif.sopClassHandler],
      },
      {
        namespace: dicomsr.viewport,
        displaySetsToDisplay: [dicomsr.sopClassHandler],
      },
      {
        namespace: dicompdf.viewport,
        displaySetsToDisplay: [dicompdf.sopClassHandler],
      },
    ],
  },
};

export function layoutTemplate() {
  return structuredCloneWithFunctions(this.layoutInstance);
}

export const dentalRoute = {
  path: 'dental',
  layoutTemplate,
  layoutInstance: dentalLayout,
};

export const modeInstance = {
  id,
  routeName: 'dental',
  hide: false,
  displayName: 'Dental Mode',
  toolbarSections,

  /**
   * Lifecycle hooks
   */
  onModeEnter,
  onModeExit,
  validationTags: {
    study: [],
    series: [],
  },

  isValidMode,
  routes: [dentalRoute],
  extensions: extensionDependencies,
  hangingProtocol: 'dental2x2',
  sopClassHandlers,
  toolbarButtons,
  nonModeModalities: NON_IMAGE_MODALITIES,
};

export function modeFactory({ modeConfiguration }) {
  let modeInstance = this.modeInstance;
  if (modeConfiguration) {
    modeInstance = update(modeInstance, modeConfiguration);
  }
  return modeInstance;
}

export const mode = {
  id,
  modeFactory,
  modeInstance,
  extensionDependencies,
};

export default mode;
export { initToolGroups, toolbarButtons };

