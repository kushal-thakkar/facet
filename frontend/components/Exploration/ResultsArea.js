import React, { useState, useEffect, useRef } from 'react';
import ResultsTable from './ResultsTable';
import ResultsChart from './ResultsChart';
import ResultsPreview from './ResultsPreview';
import { useAppState } from '../../context/AppStateContext';
import { exportCSV, exportJSON, exportSQL } from '../../utils/exportUtils';

function ResultsArea({ results, isLoading, onRunQuery }) {
  const { state, actions } = useAppState();
  const { currentExploration, preferences } = state;
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef(null);

  // Handle pagination changes (used by table and preview components)
  const handlePaginationChange = (newOffset, newPageSize) => {
    console.log(
      `DEBUG: Pagination change request - offset: ${newOffset}, pageSize: ${newPageSize}, currentOffset: ${currentExploration.offset}`
    );

    // Create a modified query with pagination parameters
    const newOffsetExploration = {
      ...currentExploration,
      offset: newOffset,
    };

    const newPageSizePreferences = {
      ...preferences,
      tablePageSize: newPageSize,
    };

    console.log(`Running query with new offset: ${newOffset}`);
    return onRunQuery(newOffsetExploration, newPageSizePreferences);
  };

  // Get current visualization type or default to table
  const visualizationType = currentExploration.visualization?.type;

  // Handler for export button
  const handleExport = (format) => {
    if (!results) return;

    switch (format) {
      case 'csv':
        exportCSV(results);
        break;
      case 'json':
        exportJSON(results);
        break;
      case 'sql':
        exportSQL(results);
        break;
      default:
        break;
    }
  };

  // Close export menu when clicking outside or pressing ESC
  useEffect(() => {
    function handleClickOutside(event) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    }

    function handleEscapeKey(event) {
      if (event.key === 'Escape') {
        setShowExportMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  return (
    <div className="h-full flex flex-col bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 rounded-lg shadow-card overflow-hidden">
      {/* Header with export options - reduced height */}
      <div className="px-6 py-2 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <div className="text-sm font-medium text-gray-700 dark:text-gray-300"></div>

        <div className="relative" ref={exportMenuRef}>
          <button
            className={`px-3 py-1 text-sm font-medium rounded-md flex items-center ${
              results
                ? 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
                : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
            }`}
            onClick={() => results && setShowExportMenu(!showExportMenu)}
            disabled={!results}
            aria-disabled={!results}
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"
              ></path>
            </svg>
            Export
            <svg
              className="w-4 h-4 ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              ></path>
            </svg>
          </button>

          {/* Export dropdown menu */}
          <div
            className={`absolute right-0 mt-2 w-40 bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10 ${
              showExportMenu ? '' : 'hidden'
            }`}
          >
            <div className="py-1">
              <button
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => handleExport('csv')}
                disabled={!results}
              >
                Export as CSV
              </button>
              <button
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => handleExport('json')}
                disabled={!results}
              >
                Export as JSON
              </button>
              <button
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                onClick={() => handleExport('sql')}
                disabled={!results}
              >
                Export SQL
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results content area */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          // Loading state
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading results...</p>
            </div>
          </div>
        ) : !results ? (
          // No results yet state
          <div className="h-full flex items-center justify-center">
            <div className="text-center p-8">
              <div className="text-5xl mb-5">📋</div>
              <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">
                Ready to Explore Data
              </h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md">
                Configure your exploration in the side panel and click &quot;Query&quot; to see
                results
              </p>
            </div>
          </div>
        ) : results.error ? (
          // Error state
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-md p-8">
              <div className="text-red-500 text-4xl mb-4">⚠️</div>
              <h3 className="text-xl font-medium text-red-600 dark:text-red-400 mb-3">
                Query Error
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-5">{results.error}</p>
              {results.suggestions && (
                <div className="text-left bg-gray-50 dark:bg-gray-800 p-4 rounded-lg text-sm">
                  <p className="font-medium mb-2">Suggestions:</p>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {results.suggestions.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : visualizationType === 'preview' ? (
          // Preview view
          <ResultsPreview results={results} onPageChange={handlePaginationChange} />
        ) : visualizationType === 'table' ? (
          // Table view
          <ResultsTable results={results} onPageChange={handlePaginationChange} />
        ) : (
          // Chart view
          <ResultsChart results={results} type={visualizationType} />
        )}
      </div>
    </div>
  );
}

export default ResultsArea;
