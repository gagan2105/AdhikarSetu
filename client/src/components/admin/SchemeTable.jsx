import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

export const SchemeTable = ({
  schemes = [],
  onEdit,
  onDelete
}) => {
  return (
    <div className="bg-white border border-ink/10 rounded-post overflow-hidden shadow-sm select-none">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-sans text-xs sm:text-[13.5px]">
          <thead>
            <tr className="bg-paper-dim border-b border-ink/10 font-bold text-ink">
              <th className="px-4 py-3 font-mono">ID</th>
              <th className="px-4 py-3">Scheme Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Level</th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {schemes.map((scheme) => (
              <tr key={scheme.schemeId} className="hover:bg-paper/10 text-ink">
                <td className="px-4 py-3 font-mono font-semibold text-green-deep">{scheme.schemeId}</td>
                <td className="px-4 py-3 font-medium break-words max-w-[200px]">{scheme.name}</td>
                <td className="px-4 py-3 text-ink-soft">{scheme.category}</td>
                <td className="px-4 py-3 text-ink-soft">{scheme.level}</td>
                <td className="px-4 py-3 text-ink-soft">{scheme.state}</td>
                <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                  <button
                    onClick={() => onEdit(scheme)}
                    className="p-1.5 text-sky hover:bg-sky/5 rounded transition-colors"
                    title="Edit scheme"
                    aria-label={`Edit ${scheme.name}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to delete scheme ${scheme.schemeId}?`)) {
                        onDelete(scheme.schemeId);
                      }
                    }}
                    className="p-1.5 text-rust hover:bg-rust/5 rounded transition-colors"
                    title="Delete scheme"
                    aria-label={`Delete ${scheme.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {schemes.length === 0 && (
        <div className="p-8 text-center text-ink-soft italic">No schemes found in database.</div>
      )}
    </div>
  );
};
export default SchemeTable;
