import { id } from './id';
import getPanelModule from './getPanelModule';
import getHangingProtocolModule from './getHangingProtocolModule';
import { injectPracticeHeader } from './utils/injectPracticeHeader';
import { injectMeasurementsPalette } from './utils/injectMeasurementsPalette';

/**
 * Dental Extension
 * 
 * Provides dental-specific features including:
 * - Practice Header with patient information
 * - Tooth Selector (FDI/Universal numbering)
 * - Dental Measurements Palette with presets
 * - 2x2 Hanging Protocol for dental imaging
 * - JSON export for measurements
 */

export default {
  id,

  /**
   * @param {object} params
   * @param {ServicesManager} params.servicesManager
   * @param {CommandsManager} params.commandsManager
   * @param {ExtensionManager} params.extensionManager
   */
  preRegistration({ servicesManager, commandsManager, extensionManager }) {
    console.log('🦷 Dental extension pre-registration');
    
    // Inject Practice Header and Measurements Palette directly into DOM
    // Pass servicesManager and commandsManager to enable proper tool activation
    setTimeout(() => {
      injectPracticeHeader(servicesManager);
      injectMeasurementsPalette(servicesManager, commandsManager);
    }, 2000);
  },

  /**
   * Get panel module
   */
  getPanelModule,

  /**
   * Get hanging protocol module
   */
  getHangingProtocolModule,
};

