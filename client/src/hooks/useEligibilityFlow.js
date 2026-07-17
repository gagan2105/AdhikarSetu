import { useMutation, useQueryClient } from '@tanstack/react-query';
import { eligibilityApi } from '../api/eligibility.api';
import { useUiStore } from '../store/uiStore';

export const useEligibilityFlow = () => {
  const queryClient = useQueryClient();
  const addToast = useUiStore((state) => state.addToast);

  // Mutation for submitting natural language situation to extract facts + match schemes
  const evaluateEligibility = useMutation({
    mutationFn: async ({ text, lang }) => {
      return await eligibilityApi.processQuery(text, lang);
    },
    onSuccess: () => {
      // Invalidate history query to auto-refresh history listing
      queryClient.invalidateQueries({ queryKey: ['eligibilityHistory'] });
    }
  });

  // Mutation for auto-drafting applications cover letters
  const generateDraft = useMutation({
    mutationFn: async ({ queryId, schemeId }) => {
      return await eligibilityApi.draftApplication(queryId, schemeId);
    }
  });

  return {
    evaluateEligibility,
    generateDraft
  };
};
export default useEligibilityFlow;
