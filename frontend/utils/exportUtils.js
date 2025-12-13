/**
 * Utility functions for exporting data in various formats
 */

/**
 * Downloads content as a file with the specified filename and MIME type
 * @param {string} content - The content to download
 * @param {string} filename - The name of the file to download
 * @param {string} mimeType - The MIME type of the file
 */
export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates a filename with today's date
 * @param {string} prefix - The prefix for the filename
 * @param {string} extension - The file extension
 * @returns {string} The generated filename
 */
export function generateExportFilename(prefix, extension) {
  const dateStr = new Date().toISOString().slice(0, 10);
  return `${prefix}_${dateStr}.${extension}`;
}

/**
 * Converts results data to CSV format
 * @param {Object} results - The results object containing columns and data
 * @returns {string} CSV content
 */
export function convertToCSV(results) {
  if (!results || !results.data) return null;

  const headers = results.columns.map((col) => col.name);

  const csvRows = [
    headers.join(','),
    ...results.data.map((row) =>
      headers
        .map((header) => {
          const value = row[header];
          if (value === null || value === undefined) return '';
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(',')
    ),
  ];

  return csvRows.join('\n');
}

/**
 * Exports results as a CSV file
 * @param {Object} results - The results object containing columns and data
 */
export function exportCSV(results) {
  const csvContent = convertToCSV(results);
  if (!csvContent) return;

  downloadFile(
    csvContent,
    generateExportFilename('facet_export', 'csv'),
    'text/csv;charset=utf-8;'
  );
}

/**
 * Exports results as a JSON file
 * @param {Object} results - The results object containing data
 */
export function exportJSON(results) {
  if (!results || !results.data) return;

  const jsonContent = JSON.stringify(results.data, null, 2);
  downloadFile(
    jsonContent,
    generateExportFilename('facet_export', 'json'),
    'application/json;charset=utf-8;'
  );
}

/**
 * Exports the SQL query as a SQL file
 * @param {Object} results - The results object containing the sql property
 */
export function exportSQL(results) {
  if (!results || !results.sql) return;

  downloadFile(
    results.sql,
    generateExportFilename('facet_query', 'sql'),
    'text/plain;charset=utf-8;'
  );
}
