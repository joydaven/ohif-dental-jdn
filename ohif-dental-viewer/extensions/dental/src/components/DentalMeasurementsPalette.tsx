import React, { useState } from 'react';
import PropTypes from 'prop-types';

interface Measurement {
  id: string;
  type: string;
  label: string;
  value: number;
  unit: string;
  timestamp: Date;
  toothNumber?: string;
}

interface DentalMeasurementsPaletteProps {
  onMeasurementSelect?: (measurementType: string) => void;
  measurements?: Measurement[];
  onExportJSON?: () => void;
}

const DentalMeasurementsPalette: React.FC<DentalMeasurementsPaletteProps> = ({
  onMeasurementSelect,
  measurements = [],
  onExportJSON,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'type' | 'value'>('timestamp');

  const measurementPresets = [
    {
      id: 'periapical-length',
      label: 'Periapical Length',
      icon: '📏',
      toolType: 'Length',
      autoLabel: 'PA Length',
      unit: 'mm',
      description: 'Measure periapical lesion length',
    },
    {
      id: 'canal-angle',
      label: 'Canal Angle',
      icon: '📐',
      toolType: 'Angle',
      autoLabel: 'Canal Angle',
      unit: '°',
      description: 'Measure root canal angle',
    },
    {
      id: 'crown-width',
      label: 'Crown Width',
      icon: '↔️',
      toolType: 'Length',
      autoLabel: 'Crown Width',
      unit: 'mm',
      description: 'Measure crown width',
    },
    {
      id: 'root-length',
      label: 'Root Length',
      icon: '📏',
      toolType: 'Length',
      autoLabel: 'Root Length',
      unit: 'mm',
      description: 'Measure root length',
    },
    {
      id: 'bone-loss',
      label: 'Bone Loss',
      icon: '📉',
      toolType: 'Length',
      autoLabel: 'Bone Loss',
      unit: 'mm',
      description: 'Measure alveolar bone loss',
    },
    {
      id: 'crown-root-ratio',
      label: 'Crown/Root Ratio',
      icon: '⚖️',
      toolType: 'Bidirectional',
      autoLabel: 'C/R Ratio',
      unit: 'ratio',
      description: 'Measure crown to root ratio',
    },
  ];

  const handleMeasurementClick = (preset: typeof measurementPresets[0]) => {
    if (onMeasurementSelect) {
      onMeasurementSelect(preset.id);
    }
  };

  const handleExport = () => {
    const exportData = {
      studyInfo: {
        exportDate: new Date().toISOString(),
        totalMeasurements: measurements.length,
      },
      measurements: measurements.map(m => ({
        id: m.id,
        type: m.type,
        label: m.label,
        value: m.value,
        unit: m.unit,
        timestamp: m.timestamp,
        toothNumber: m.toothNumber,
      })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dental-measurements-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onExportJSON) {
      onExportJSON();
    }
  };

  const filteredMeasurements = measurements.filter(m => 
    filterType === 'all' || m.type === filterType
  );

  const sortedMeasurements = [...filteredMeasurements].sort((a, b) => {
    if (sortBy === 'timestamp') {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    } else if (sortBy === 'type') {
      return a.type.localeCompare(b.type);
    } else {
      return b.value - a.value;
    }
  });

  return (
    <div style={{
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid #333',
        backgroundColor: '#16213e',
      }}>
        <h2 style={{
          fontSize: '18px',
          fontWeight: 'bold',
          margin: '0 0 8px 0',
          color: '#00a8e8',
        }}>
          Dental Measurements
        </h2>
        <p style={{
          fontSize: '12px',
          color: '#888',
          margin: 0,
        }}>
          Quick measurement presets for dental imaging
        </p>
      </div>

      {/* Measurement Presets */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid #333',
      }}>
        <h3 style={{
          fontSize: '14px',
          fontWeight: '600',
          margin: '0 0 12px 0',
          color: '#ccc',
        }}>
          Measurement Presets
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '8px',
        }}>
          {measurementPresets.map(preset => (
            <button
              key={preset.id}
              onClick={() => handleMeasurementClick(preset)}
              style={{
                backgroundColor: '#2a2a3e',
                border: '1px solid #444',
                borderRadius: '6px',
                padding: '12px 8px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s',
                color: 'white',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#0066cc';
                e.currentTarget.style.borderColor = '#0088ff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#2a2a3e';
                e.currentTarget.style.borderColor = '#444';
              }}
              title={preset.description}
            >
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>
                {preset.icon}
              </div>
              <div style={{ fontSize: '11px', fontWeight: '600' }}>
                {preset.label}
              </div>
              <div style={{ fontSize: '9px', color: '#888', marginTop: '2px' }}>
                ({preset.unit})
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Measurements List */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '16px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
        }}>
          <h3 style={{
            fontSize: '14px',
            fontWeight: '600',
            margin: 0,
            color: '#ccc',
          }}>
            Measurements ({measurements.length})
          </h3>
          <button
            onClick={handleExport}
            disabled={measurements.length === 0}
            style={{
              backgroundColor: measurements.length > 0 ? '#00a86b' : '#333',
              color: 'white',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: measurements.length > 0 ? 'pointer' : 'not-allowed',
              fontSize: '12px',
              fontWeight: '600',
            }}
          >
            📥 Export JSON
          </button>
        </div>

        {/* Filter and Sort Controls */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '12px',
        }}>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              flex: 1,
              backgroundColor: '#2a2a3e',
              color: 'white',
              border: '1px solid #444',
              borderRadius: '4px',
              padding: '6px',
              fontSize: '12px',
            }}
          >
            <option value="all">All Types</option>
            <option value="periapical-length">Periapical</option>
            <option value="canal-angle">Canal Angle</option>
            <option value="crown-width">Crown Width</option>
            <option value="root-length">Root Length</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            style={{
              flex: 1,
              backgroundColor: '#2a2a3e',
              color: 'white',
              border: '1px solid #444',
              borderRadius: '4px',
              padding: '6px',
              fontSize: '12px',
            }}
          >
            <option value="timestamp">Sort by Time</option>
            <option value="type">Sort by Type</option>
            <option value="value">Sort by Value</option>
          </select>
        </div>

        {/* Measurements Items */}
        {sortedMeasurements.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '32px 16px',
            color: '#666',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📏</div>
            <div style={{ fontSize: '14px' }}>No measurements yet</div>
            <div style={{ fontSize: '12px', marginTop: '8px' }}>
              Use the presets above to start measuring
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sortedMeasurements.map(measurement => (
              <div
                key={measurement.id}
                style={{
                  backgroundColor: '#2a2a3e',
                  border: '1px solid #444',
                  borderRadius: '6px',
                  padding: '12px',
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'start',
                  marginBottom: '4px',
                }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#00a8e8',
                  }}>
                    {measurement.label}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#fff',
                  }}>
                    {measurement.value.toFixed(2)} {measurement.unit}
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#888',
                }}>
                  <span>Type: {measurement.type}</span>
                  {measurement.toothNumber && (
                    <span>Tooth #{measurement.toothNumber}</span>
                  )}
                </div>
                <div style={{
                  fontSize: '10px',
                  color: '#666',
                  marginTop: '4px',
                }}>
                  {new Date(measurement.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

DentalMeasurementsPalette.propTypes = {
  onMeasurementSelect: PropTypes.func,
  measurements: PropTypes.array,
  onExportJSON: PropTypes.func,
};

export default DentalMeasurementsPalette;

