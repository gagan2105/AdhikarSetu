import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schemeApi } from '../../api/scheme.api';
import axiosClient from '../../api/axiosClient';
import { useSessionStore } from '../../store/sessionStore';
import { useUiStore } from '../../store/uiStore';
import { SchemeTable } from '../components/admin/SchemeTable';
import { SchemeEditorForm } from '../components/admin/SchemeEditorForm';
import { Button } from '../components/shared/Button';
import { Plus, ShieldAlert } from 'lucide-react';

export const AdminPage = () => {
  const [view, setView] = useState('table'); // 'table', 'create', 'edit'
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSessionStore();
  const { addToast } = useUiStore();

  // Redirect non-admins out of the page immediately
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      addToast('Access denied. Admin role required.', 'error');
      navigate('/');
    }
  }, [user, navigate, addToast]);

  // Fetch all active schemes
  const { data, isLoading, isError } = useQuery({
    queryKey: ['adminSchemesList'],
    queryFn: () => schemeApi.getSchemes({ limit: 100 })
  });

  const createMutation = useMutation({
    mutationFn: (newScheme) => axiosClient.post('/admin/schemes', newScheme),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSchemesList'] });
      queryClient.invalidateQueries({ queryKey: ['schemesList'] });
      addToast('Scheme created successfully', 'success');
      setView('table');
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to create scheme', 'error');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ schemeId, updatedFields }) => 
      axiosClient.put(`/admin/schemes/${schemeId}`, updatedFields),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSchemesList'] });
      queryClient.invalidateQueries({ queryKey: ['schemesList'] });
      addToast('Scheme updated successfully', 'success');
      setView('table');
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to update scheme', 'error');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (schemeId) => axiosClient.delete(`/admin/schemes/${schemeId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSchemesList'] });
      queryClient.invalidateQueries({ queryKey: ['schemesList'] });
      addToast('Scheme soft-deleted successfully', 'success');
    },
    onError: (err) => {
      addToast(err.response?.data?.message || 'Failed to delete scheme', 'error');
    }
  });

  if (!user || user.role !== 'admin') {
    return (
      <main className="max-w-md mx-auto py-20 px-4 text-center">
        <ShieldAlert className="w-12 h-12 text-rust mx-auto mb-4" />
        <h3 className="font-display text-2xl text-rust uppercase mb-2">Access Denied</h3>
        <p className="font-sans text-ink-soft text-sm">You do not have administrative privileges to access this portal.</p>
      </main>
    );
  }

  const handleEditClick = (scheme) => {
    setSelectedScheme(scheme);
    setView('edit');
  };

  const handleCreateClick = () => {
    setSelectedScheme(null);
    setView('create');
  };

  const handleSave = async (schemePayload) => {
    setIsMutating(true);
    if (view === 'create') {
      createMutation.mutate(schemePayload, {
        onSettled: () => setIsMutating(false)
      });
    } else if (view === 'edit') {
      updateMutation.mutate({
        schemeId: selectedScheme.schemeId,
        updatedFields: schemePayload
      }, {
        onSettled: () => setIsMutating(false)
      });
    }
  };

  const handleDelete = (schemeId) => {
    deleteMutation.mutate(schemeId);
  };

  const schemes = data?.schemes || [];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-l-4 border-yellow pl-3 mb-6 select-none">
        <div>
          <h2 className="font-display text-3xl text-green-deep leading-none uppercase m-0">
            Welfare Scheme Management
          </h2>
          <p className="font-sans text-xs sm:text-[13px] text-ink-soft mt-1">
            Create, update, and manage the database rulesets of AdhikarSetu
          </p>
        </div>

        {view === 'table' && (
          <Button
            onClick={handleCreateClick}
            className="flex items-center gap-1.5 self-start sm:self-auto py-2.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Scheme</span>
          </Button>
        )}
      </div>

      {/* Render View panels */}
      {view === 'table' ? (
        isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3" aria-live="polite">
            <span className="w-8 h-8 border-4 border-ink/10 border-t-green-deep rounded-full animate-spin-custom" />
            <span className="font-mono text-xs text-ink-soft">Loading schemes database...</span>
          </div>
        ) : isError ? (
          <div className="bg-rust/5 border border-rust/15 rounded-post p-5 text-center mt-6">
            <p className="font-sans text-rust text-[14px]">Failed to retrieve scheme database records. Please refresh the page.</p>
          </div>
        ) : (
          <SchemeTable
            schemes={schemes}
            onEdit={handleEditClick}
            onDelete={handleDelete}
          />
        )
      ) : (
        <SchemeEditorForm
          scheme={selectedScheme}
          onSave={handleSave}
          onCancel={() => setView('table')}
          isLoading={isMutating}
        />
      )}

    </main>
  );
};
export default AdminPage;
