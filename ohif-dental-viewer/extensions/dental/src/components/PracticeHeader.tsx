import React, { useState } from 'react';
import PropTypes from 'prop-types';

interface PracticeHeaderProps {
  practiceName?: string;
  patientName?: string;
  patientId?: string;
  patientAge?: string;
  patientSex?: string;
  studyDate?: string;
  onToothSelect?: (tooth: string) => void;
}

const PracticeHeader: React.FC<PracticeHeaderProps> = ({
  practiceName = 'Dental Practice',
  patientName = 'Patient Name',
  patientId = 'ID-000000',
  patientAge = 'N/A',
  patientSex = 'N/A',
  studyDate = 'N/A',
  onToothSelect,
}) => {
  const [selectedTooth, setSelectedTooth] = useState<string>('');
  const [numberingSystem, setNumberingSystem] = useState<'FDI' | 'Universal'>('FDI');

  // FDI Notation (International): 11-18, 21-28, 31-38, 41-48
  const fdiTeeth = [
    // Upper Right
    [18, 17, 16, 15, 14, 13, 12, 11],
    // Upper Left
    [21, 22, 23, 24, 25, 26, 27, 28],
    // Lower Left
    [38, 37, 36, 35, 34, 33, 32, 31],
    // Lower Right
    [41, 42, 43, 44, 45, 46, 47, 48],
  ];

  // Universal Notation (US): 1-32
  const universalTeeth = [
    // Upper Right to Upper Left
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
    // Lower Left to Lower Right
    [32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17],
  ];

  const handleToothClick = (tooth: number) => {
    const toothStr = tooth.toString();
    setSelectedTooth(toothStr);
    if (onToothSelect) {
      onToothSelect(toothStr);
    }
  };

  const toggleNumberingSystem = () => {
    setNumberingSystem(prev => (prev === 'FDI' ? 'Universal' : 'FDI'));
  };

  return (
    <div style={{
      backgroundColor: '#1a1a2e',
      color: '#ffffff',
      padding: '16px 24px',
      borderBottom: '2px solid #0066cc',
    }}>
      {/* Practice and Patient Info */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
      }}>
        <div>
          <h1 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            margin: '0 0 8px 0',
            color: '#00a8e8',
          }}>
            {practiceName}
          </h1>
          <div style={{
            display: 'flex',
            gap: '24px',
            fontSize: '14px',
          }}>
            <div>
              <span style={{ color: '#888' }}>Patient: </span>
              <span style={{ fontWeight: '600' }}>{patientName}</span>
            </div>
            <div>
              <span style={{ color: '#888' }}>ID: </span>
              <span>{patientId}</span>
            </div>
            <div>
              <span style={{ color: '#888' }}>Age: </span>
              <span>{patientAge}</span>
            </div>
            <div>
              <span style={{ color: '#888' }}>Sex: </span>
              <span>{patientSex}</span>
            </div>
            <div>
              <span style={{ color: '#888' }}>Study Date: </span>
              <span>{studyDate}</span>
            </div>
          </div>
        </div>
        
        {/* Numbering System Toggle */}
        <button
          onClick={toggleNumberingSystem}
          style={{
            backgroundColor: '#0066cc',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
          }}
        >
          {numberingSystem} Notation
        </button>
      </div>

      {/* Tooth Selector */}
      <div style={{
        backgroundColor: '#16213e',
        padding: '12px',
        borderRadius: '8px',
      }}>
        <div style={{
          fontSize: '12px',
          color: '#888',
          marginBottom: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span>Tooth Selector</span>
          {selectedTooth && (
            <span style={{ color: '#00a8e8', fontWeight: '600' }}>
              Selected: Tooth #{selectedTooth}
            </span>
          )}
        </div>
        
        {numberingSystem === 'FDI' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Upper Jaw */}
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
              {fdiTeeth[0].map(tooth => (
                <button
                  key={tooth}
                  onClick={() => handleToothClick(tooth)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: selectedTooth === tooth.toString() ? '#0066cc' : '#2a2a3e',
                    color: 'white',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                  }}
                >
                  {tooth}
                </button>
              ))}
              <div style={{ width: '8px' }} />
              {fdiTeeth[1].map(tooth => (
                <button
                  key={tooth}
                  onClick={() => handleToothClick(tooth)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: selectedTooth === tooth.toString() ? '#0066cc' : '#2a2a3e',
                    color: 'white',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                  }}
                >
                  {tooth}
                </button>
              ))}
            </div>
            
            {/* Lower Jaw */}
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
              {fdiTeeth[3].map(tooth => (
                <button
                  key={tooth}
                  onClick={() => handleToothClick(tooth)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: selectedTooth === tooth.toString() ? '#0066cc' : '#2a2a3e',
                    color: 'white',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                  }}
                >
                  {tooth}
                </button>
              ))}
              <div style={{ width: '8px' }} />
              {fdiTeeth[2].map(tooth => (
                <button
                  key={tooth}
                  onClick={() => handleToothClick(tooth)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: selectedTooth === tooth.toString() ? '#0066cc' : '#2a2a3e',
                    color: 'white',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                  }}
                >
                  {tooth}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Upper Jaw */}
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
              {universalTeeth[0].map(tooth => (
                <button
                  key={tooth}
                  onClick={() => handleToothClick(tooth)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: selectedTooth === tooth.toString() ? '#0066cc' : '#2a2a3e',
                    color: 'white',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                  }}
                >
                  {tooth}
                </button>
              ))}
            </div>
            
            {/* Lower Jaw */}
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
              {universalTeeth[1].map(tooth => (
                <button
                  key={tooth}
                  onClick={() => handleToothClick(tooth)}
                  style={{
                    width: '32px',
                    height: '32px',
                    backgroundColor: selectedTooth === tooth.toString() ? '#0066cc' : '#2a2a3e',
                    color: 'white',
                    border: '1px solid #444',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '11px',
                    fontWeight: '600',
                  }}
                >
                  {tooth}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

PracticeHeader.propTypes = {
  practiceName: PropTypes.string,
  patientName: PropTypes.string,
  patientId: PropTypes.string,
  patientAge: PropTypes.string,
  patientSex: PropTypes.string,
  studyDate: PropTypes.string,
  onToothSelect: PropTypes.func,
};

export default PracticeHeader;

