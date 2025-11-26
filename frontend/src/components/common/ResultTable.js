import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Helper function to get correct API URL for both local and production
const getApiUrl = (endpoint) => {
  const baseUrl = window.location.hostname === 'localhost' 
    ? 'http://localhost:8001' 
    : '';
  return `${baseUrl}${endpoint}`;
};

export default function ResultTable({ columns, rows: initialRows, filename, token, onUnsavedChange }) {
  const [rows, setRows] = useState(initialRows);
  const [editing, setEditing] = useState({ row: null, col: null });
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);
  const [unsaved, setUnsaved] = useState(false);

  const handleCellClick = (rowIdx, colIdx) => {
    setEditing({ row: rowIdx, col: colIdx });
  };

  const handleInputChange = (e, rowIdx, colIdx) => {
    const newRows = rows.map((row, i) =>
      i === rowIdx ? row.map((cell, j) => (j === colIdx ? e.target.value : cell)) : row
    );
    setRows(newRows);
    setUnsaved(true);
    if (onUnsavedChange) onUnsavedChange(true);
  };

  const handleInputBlur = () => {
    setEditing({ row: null, col: null });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg(null);
    try {
      // Convert rows array to array of objects with column names
      const tableData = rows.map(row => {
        const rowObj = {};
        columns.forEach((col, idx) => {
          rowObj[col] = row[idx] || null;
        });
        return rowObj;
      });

      console.log('📊 Converting table data...');
      console.log('Columns:', columns);
      console.log('Sample row data:', tableData.slice(0, 3)); // Show first 3 rows

      const response = await axios.post(getApiUrl('/api/files/save-table'), {
        table_data: tableData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('Save response:', response.data); // Debug log

      // Show detailed success message
      const { saved_count, duplicate_count, failed_count, total_processed } = response.data;
      setSaveMsg(`✅ Saved ${saved_count}/${total_processed} transactions${duplicate_count > 0 ? ` (${duplicate_count} duplicates skipped)` : ''}${failed_count > 0 ? ` (${failed_count} failed)` : ''}`);
      setUnsaved(false);
      if (onUnsavedChange) onUnsavedChange(false);
    } catch (e) {
      console.error('Save error:', e.response?.data); // Debug log
      const errorMsg = e.response?.data?.detail || 'Save failed.';
      setSaveMsg(`❌ ${errorMsg}`);
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(null), 5000); // Show message longer for detailed feedback
    }
  };

  // Reset unsaved state if initialRows changes (new table loaded)
  useEffect(() => {
    setRows(initialRows);
    setUnsaved(false);
    if (onUnsavedChange) onUnsavedChange(false);
  }, [initialRows, onUnsavedChange]);

  return (
    <>
      <div className="w-full rounded-lg shadow border border-gray-200 bg-white mt-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-gray-200">
            <thead className="bg-[#eaf1fb]">
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} className="px-3 py-3 text-left text-xs font-semibold text-[#0078D4] uppercase tracking-wider border-b border-gray-200 min-w-[120px] max-w-[200px]">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-[#f3f9fd] transition-colors">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-2 text-sm text-gray-700 border-b border-gray-100 min-w-[120px] max-w-[200px]">
                      {editing.row === i && editing.col === j ? (
                        <input
                          className="w-full border border-gray-300 rounded px-2 py-1 text-sm min-w-[100px]"
                          value={cell || ''}
                          autoFocus
                          onChange={e => handleInputChange(e, i, j)}
                          onBlur={handleInputBlur}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === 'Tab') handleInputBlur();
                          }}
                        />
                      ) : (
                        <span 
                          onClick={() => handleCellClick(i, j)} 
                          className="cursor-pointer block w-full truncate hover:text-clip hover:whitespace-normal" 
                          title={cell || 'Click to edit'} // Show full text on hover or edit hint
                        >
                          {cell ? (
                            cell
                          ) : (
                            <span className="text-gray-400 italic">click to edit</span>
                          )}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="w-full flex flex-col items-center mt-4">
        <button
          title='Saving is disabled'
          // onClick={handleSave}
          onClick={() => {}}
          // disabled={saving}
          className="w-full bg-[#0078D4] text-white py-1.5 rounded-md text-base font-semibold shadow hover:bg-[#005A9E] transition-colors disabled:bg-gray-300 flex items-center justify-center gap-2"
          style={{ minHeight: '36px' }}
        >
          {/* No icon, just text */}
          {saving ? 'Saving...' : 'Save'}
        </button>
        {saveMsg && <span className="text-sm text-gray-600 mt-2">{saveMsg}</span>}
      </div>
    </>
  );
}
