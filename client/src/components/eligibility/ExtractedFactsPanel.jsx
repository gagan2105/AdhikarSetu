import React from 'react';
import { Chip } from '../shared/Chip';

export const ExtractedFactsPanel = ({ facts }) => {
  if (!facts || Object.keys(facts).length === 0) return null;

  // Filter out null/undefined values to avoid rendering empty chips
  const activeEntries = Object.entries(facts).filter(
    ([_, value]) => value !== null && value !== undefined && value !== ''
  );

  if (activeEntries.length === 0) return null;

  // Helper to translate database schema properties to citizen readable terms
  const getLabel = (key) => {
    switch (key) {
      case 'state': return 'State';
      case 'occupation': return 'Occupation';
      case 'age': return 'Age';
      case 'gender': return 'Gender';
      case 'marital_status': return 'Marital Status';
      case 'annual_income_inr': return 'Annual Income';
      case 'land_holding_acres': return 'Land Holding (Acres)';
      case 'household_type': return 'Sector';
      case 'social_category': return 'Category';
      case 'disability_percentage': return 'Disability';
      case 'class_grade': return 'Class Grade';
      case 'lpg_connection': return 'LPG Connection';
      case 'epfo_covered': return 'EPFO Member';
      default: return key.replace(/_/g, ' ');
    }
  };

  // Helper to format values for readability
  const formatValue = (key, value) => {
    if (key === 'annual_income_inr') {
      return `₹${Number(value).toLocaleString('en-IN')}/year`;
    }
    if (key === 'disability_percentage') {
      return `${value}%`;
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    return value;
  };

  return (
    <div className="bg-white border border-ink/10 rounded-post p-5 shadow-sm mt-6">
      <h3 className="font-display text-[20px] font-semibold text-green-deep uppercase mb-3 tracking-wide">
        What We Heard (Demographic Profile)
      </h3>
      <div className="flex flex-wrap gap-2.5">
        {activeEntries.map(([key, value]) => (
          <Chip 
            key={key} 
            label={getLabel(key)} 
            value={formatValue(key, value)} 
          />
        ))}
      </div>
    </div>
  );
};
export default ExtractedFactsPanel;
