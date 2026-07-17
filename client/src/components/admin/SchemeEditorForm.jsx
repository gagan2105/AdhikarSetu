import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../shared/Button';
import { X } from 'lucide-react';

export const SchemeEditorForm = ({
  scheme = null,
  onSave,
  onCancel,
  isLoading = false
}) => {
  const isEditMode = !!scheme;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  // Reset/populate form when the active scheme changes
  useEffect(() => {
    if (scheme) {
      // Map schema properties to comma-separated fields for editing
      reset({
        schemeId: scheme.schemeId || '',
        name: scheme.name || '',
        level: scheme.level || 'Central',
        state: scheme.state || 'All India',
        ministryDepartment: scheme.ministryDepartment || '',
        category: scheme.category || '',
        targetGroup: scheme.targetGroup || '',
        minAge: scheme.eligibilityRules?.minAge ?? '',
        maxAge: scheme.eligibilityRules?.maxAge ?? '',
        gender: scheme.eligibilityRules?.gender || 'Any',
        socialCategory: scheme.eligibilityRules?.socialCategory?.join(', ') || 'Any',
        occupation: scheme.eligibilityRules?.occupation?.join(', ') || 'Any',
        maxAnnualIncomeINR: scheme.eligibilityRules?.maxAnnualIncomeINR ?? '',
        landHoldingMaxHectare: scheme.eligibilityRules?.landHoldingMaxHectare ?? '',
        exclusions: scheme.eligibilityRules?.exclusions?.join('; ') || '',
        benefitType: scheme.benefitType || '',
        benefitAmount: scheme.benefitAmount || '',
        applicationMode: scheme.applicationMode || '',
        documentsRequired: scheme.documentsRequired?.join(', ') || '',
        officialWebsite: scheme.officialWebsite || ''
      });
    } else {
      reset({
        schemeId: '',
        name: '',
        level: 'Central',
        state: 'All India',
        ministryDepartment: '',
        category: '',
        targetGroup: '',
        minAge: '',
        maxAge: '',
        gender: 'Any',
        socialCategory: 'Any',
        occupation: 'Any',
        maxAnnualIncomeINR: '',
        landHoldingMaxHectare: '',
        exclusions: '',
        benefitType: '',
        benefitAmount: '',
        applicationMode: '',
        documentsRequired: '',
        officialWebsite: ''
      });
    }
  }, [scheme, reset]);

  const onSubmitForm = (data) => {
    // Parse arrays and numbers before saving
    const payload = {
      schemeId: data.schemeId,
      name: data.name,
      level: data.level,
      state: data.state || 'All India',
      ministryDepartment: data.ministryDepartment,
      category: data.category,
      targetGroup: data.targetGroup,
      benefitType: data.benefitType,
      benefitAmount: data.benefitAmount,
      applicationMode: data.applicationMode,
      officialWebsite: data.officialWebsite,
      documentsRequired: data.documentsRequired
        ? data.documentsRequired.split(',').map(s => s.trim()).filter(Boolean)
        : [],
      eligibilityRules: {
        minAge: data.minAge !== '' ? Number(data.minAge) : null,
        maxAge: data.maxAge !== '' ? Number(data.maxAge) : null,
        gender: data.gender,
        socialCategory: data.socialCategory
          ? data.socialCategory.split(',').map(s => s.trim()).filter(Boolean)
          : ['Any'],
        occupation: data.occupation
          ? data.occupation.split(',').map(s => s.trim()).filter(Boolean)
          : ['Any'],
        maxAnnualIncomeINR: data.maxAnnualIncomeINR !== '' ? Number(data.maxAnnualIncomeINR) : null,
        landHoldingMaxHectare: data.landHoldingMaxHectare !== '' ? Number(data.landHoldingMaxHectare) : null,
        exclusions: data.exclusions
          ? data.exclusions.split(';').map(s => s.trim()).filter(Boolean)
          : []
      }
    };

    onSave(payload);
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="bg-white border border-ink/10 rounded-post p-6 shadow-md font-sans">
      <div className="flex items-center justify-between border-b border-ink/5 pb-3 mb-6 select-none">
        <h3 className="font-display text-2xl text-green-deep m-0 uppercase leading-none">
          {isEditMode ? `Edit Scheme ${scheme.schemeId}` : 'Add New Welfare Scheme'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="p-1 rounded-full text-ink-soft/60 hover:text-ink hover:bg-ink/5"
          aria-label="Cancel editing"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px] text-ink font-medium">
        {/* Core scheme properties */}
        <div className="flex flex-col gap-1">
          <label className="font-semibold">Scheme ID (Unique)</label>
          <input
            type="text"
            placeholder="e.g. CS027"
            disabled={isEditMode || isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2 disabled:opacity-50"
            {...register('schemeId', { required: 'Scheme ID is required' })}
          />
          {errors.schemeId && <span className="text-xs text-rust font-normal mt-0.5">{errors.schemeId.message}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold">Scheme Name</label>
          <input
            type="text"
            placeholder="e.g. Pradhan Mantri Kisan Samman..."
            disabled={isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
            {...register('name', { required: 'Scheme name is required' })}
          />
          {errors.name && <span className="text-xs text-rust font-normal mt-0.5">{errors.name.message}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold">Level</label>
          <select
            disabled={isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2 cursor-pointer"
            {...register('level', { required: 'Level is required' })}
          >
            <option value="Central">Central</option>
            <option value="State">State</option>
            <option value="Central (state-implemented)">Central (state-implemented)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold">State Scope</label>
          <input
            type="text"
            placeholder="e.g. Bihar or All India"
            disabled={isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
            {...register('state')}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold">Ministry / Department</label>
          <input
            type="text"
            placeholder="e.g. Ministry of Agriculture"
            disabled={isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
            {...register('ministryDepartment', { required: 'Ministry is required' })}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-semibold">Category</label>
          <input
            type="text"
            placeholder="e.g. Agriculture"
            disabled={isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
            {...register('category', { required: 'Category is required' })}
          />
        </div>

        <div className="col-span-1 md:col-span-2 flex flex-col gap-1">
          <label className="font-semibold">Target Group Summary</label>
          <input
            type="text"
            placeholder="e.g. Landholding farmer families"
            disabled={isLoading}
            className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
            {...register('targetGroup', { required: 'Target group is required' })}
          />
        </div>

        {/* Eligibility rules group */}
        <div className="col-span-1 md:col-span-2 border-t border-ink/5 pt-4 mt-2">
          <h4 className="font-mono text-xs uppercase font-bold text-rust mb-3 select-none">
            Eligibility Rules
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Min Age (Years)</label>
              <input
                type="number"
                placeholder="Any"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('minAge')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Max Age (Years)</label>
              <input
                type="number"
                placeholder="Any"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('maxAge')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Gender</label>
              <select
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2 cursor-pointer"
                {...register('gender')}
              >
                <option value="Any">Any</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold">Social Categories (comma-separated)</label>
              <input
                type="text"
                placeholder="SC, ST, OBC, EWS"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2 font-mono"
                {...register('socialCategory')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Occupations (comma-separated)</label>
              <input
                type="text"
                placeholder="Farmer, Student"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2 font-mono"
                {...register('occupation')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Max Income (INR/yr)</label>
              <input
                type="number"
                placeholder="None"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('maxAnnualIncomeINR')}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Max Land (Hectares)</label>
              <input
                type="number"
                step="0.01"
                placeholder="None"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('landHoldingMaxHectare')}
              />
            </div>
            <div className="col-span-1 md:col-span-2 flex flex-col gap-1">
              <label className="font-semibold">Exclusions (semicolon-separated)</label>
              <input
                type="text"
                placeholder="Income-tax payers; Government employees"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('exclusions')}
              />
            </div>
          </div>
        </div>

        {/* Benefits & Details */}
        <div className="col-span-1 md:col-span-2 border-t border-ink/5 pt-4 mt-2">
          <h4 className="font-mono text-xs uppercase font-bold text-rust mb-3 select-none">
            Benefits & Submissions
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Benefit Type</label>
              <input
                type="text"
                placeholder="e.g. Cash transfer, Insurance, Subsidy"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('benefitType', { required: 'Benefit type is required' })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Benefit Amount</label>
              <input
                type="text"
                placeholder="e.g. Rs 6,000 per year"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('benefitAmount', { required: 'Benefit amount is required' })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Application Mode</label>
              <input
                type="text"
                placeholder="e.g. Online at pmkisan.gov.in"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2"
                {...register('applicationMode', { required: 'Mode is required' })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-semibold">Documents Required (comma-separated)</label>
              <input
                type="text"
                placeholder="Aadhaar, Land records, Bank account"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2 font-mono"
                {...register('documentsRequired')}
              />
            </div>
            <div className="col-span-1 md:col-span-2 flex flex-col gap-1">
              <label className="font-semibold">Official Website</label>
              <input
                type="url"
                placeholder="e.g. https://pmkisan.gov.in"
                disabled={isLoading}
                className="bg-paper border border-ink/15 rounded-lg px-3 py-2 font-mono"
                {...register('officialWebsite')}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-end gap-3 mt-8 border-t border-ink/5 pt-4 select-none">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={isLoading}
        >
          Save Scheme
        </Button>
      </div>

    </form>
  );
};
export default SchemeEditorForm;
