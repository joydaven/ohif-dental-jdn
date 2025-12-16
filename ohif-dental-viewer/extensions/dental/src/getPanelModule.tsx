import React from 'react';
import PracticeHeader from './components/PracticeHeader';
import DentalMeasurementsPalette from './components/DentalMeasurementsPalette';
import ThemeConfigurator from './components/ThemeConfigurator';

function getPanelModule({ servicesManager, commandsManager, extensionManager }) {
  const { measurementService } = servicesManager.services;

  return [
    {
      name: 'practiceHeader',
      iconName: 'info',
      iconLabel: 'Practice Info',
      label: 'Practice Header',
      component: props => {
        // Get patient data from DICOM metadata
        const { studyMetadata } = props;
        
        const patientName = studyMetadata?.PatientName || 'Unknown Patient';
        const patientId = studyMetadata?.PatientID || 'N/A';
        const patientAge = studyMetadata?.PatientAge || 'N/A';
        const patientSex = studyMetadata?.PatientSex || 'N/A';
        const studyDate = studyMetadata?.StudyDate || 'N/A';

        return (
          <PracticeHeader
            practiceName="Dental Imaging Center"
            patientName={patientName}
            patientId={patientId}
            patientAge={patientAge}
            patientSex={patientSex}
            studyDate={studyDate}
            onToothSelect={(tooth) => {
              console.log('Selected tooth:', tooth);
              // Store selected tooth in a service for use in measurements
            }}
          />
        );
      },
    },
    {
      name: 'measurementsPalette',
      iconName: 'list-bullets',
      iconLabel: 'Measurements',
      label: 'Dental Measurements',
      component: props => {
        const [measurements, setMeasurements] = React.useState([]);

        React.useEffect(() => {
          // Subscribe to measurement changes
          const subscription = measurementService.subscribe(
            measurementService.EVENTS.MEASUREMENT_UPDATED,
            () => {
              const allMeasurements = measurementService.getMeasurements();
              setMeasurements(allMeasurements);
            }
          );

          // Initial load
          const allMeasurements = measurementService.getMeasurements();
          setMeasurements(allMeasurements);

          return () => {
            subscription.unsubscribe();
          };
        }, []);

        return (
          <DentalMeasurementsPalette
            measurements={measurements}
            onMeasurementSelect={(measurementType) => {
              console.log('Selected measurement type:', measurementType);
              // Activate the appropriate tool
              commandsManager.runCommand('setToolActive', {
                toolName: measurementType.includes('angle') ? 'Angle' : 'Length',
              });
            }}
            onExportJSON={() => {
              console.log('Exported measurements to JSON');
            }}
          />
        );
      },
    },
    {
      name: 'themeConfigurator',
      iconName: 'settings',
      iconLabel: 'Theme',
      label: 'Theme Configurator',
      component: props => {
        return <ThemeConfigurator servicesManager={servicesManager} />;
      },
    },
  ];
}

export default getPanelModule;

