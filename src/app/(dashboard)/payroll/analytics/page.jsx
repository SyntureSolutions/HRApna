'use client';

import React, { useState, useRef, useMemo } from 'react';
import { UploadCloud, BarChart3, PieChart as PieIcon, FileSpreadsheet, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function AnalyticsPage() {
  const [data, setData] = useState([]);
  const [selectedMetric, setSelectedMetric] = useState('Attendance');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const metrics = [
    { id: 'Attendance', label: 'Attendance (%)' },
    { id: 'Leaves', label: 'Leaves Taken' },
    { id: 'Performance', label: 'Performance Score' },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawJsonData = XLSX.utils.sheet_to_json(worksheet);
        
        // Clean the keys (trim whitespace and normalize)
        const jsonData = rawJsonData.map(row => {
          const cleanRow = {};
          Object.keys(row).forEach(key => {
            cleanRow[key.trim()] = row[key];
          });
          return cleanRow;
        });

        if (jsonData.length === 0) {
          setError('The uploaded file is empty.');
          return;
        }

        setData(jsonData);
      } catch (err) {
        console.error('Error parsing file:', err);
        setError('Error parsing the file. Please make sure it is a valid Excel or CSV file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const chartData = useMemo(() => {
    if (data.length === 0) return null;

    const labels = data.map(row => {
      const keys = Object.keys(row);
      const nameKey = keys.find(k => k.toLowerCase().includes('name')) || keys[0];
      return row[nameKey] || 'Unknown';
    });
    
    const parseNumber = (val) => {
      if (val === undefined || val === null) return 0;
      const parsed = parseFloat(String(val).replace(/[^0-9.-]+/g, ""));
      return isNaN(parsed) ? 0 : parsed;
    };

    let datasetData = [];
    let backgroundColor = '';

    if (selectedMetric === 'Attendance') {
      datasetData = data.map(row => {
        const key = Object.keys(row).find(k => k.toLowerCase().includes('attend'));
        return key ? parseNumber(row[key]) : 0;
      });
      backgroundColor = 'rgba(59, 130, 246, 0.8)'; // blue-500
    } else if (selectedMetric === 'Leaves') {
      datasetData = data.map(row => {
        const key = Object.keys(row).find(k => k.toLowerCase().includes('leav'));
        return key ? parseNumber(row[key]) : 0;
      });
      backgroundColor = 'rgba(239, 68, 68, 0.8)'; // red-500
    } else if (selectedMetric === 'Performance') {
      datasetData = data.map(row => {
        const key = Object.keys(row).find(k => k.toLowerCase().includes('perform'));
        return key ? parseNumber(row[key]) : 0;
      });
      backgroundColor = 'rgba(16, 185, 129, 0.8)'; // emerald-500
    }

    // Colors for pie chart
    const pieColors = [
      'rgba(59, 130, 246, 0.8)',
      'rgba(239, 68, 68, 0.8)',
      'rgba(16, 185, 129, 0.8)',
      'rgba(245, 158, 11, 0.8)',
      'rgba(139, 92, 246, 0.8)',
      'rgba(236, 72, 153, 0.8)',
      'rgba(14, 165, 233, 0.8)',
      'rgba(168, 85, 247, 0.8)',
      'rgba(34, 197, 94, 0.8)',
      'rgba(249, 115, 22, 0.8)'
    ];

    return {
      bar: {
        labels,
        datasets: [
          {
            label: metrics.find(m => m.id === selectedMetric)?.label || selectedMetric,
            data: datasetData,
            backgroundColor: backgroundColor,
            borderWidth: 0,
            borderRadius: 4,
          },
        ],
      },
      pie: {
        labels,
        datasets: [
          {
            label: metrics.find(m => m.id === selectedMetric)?.label || selectedMetric,
            data: datasetData,
            backgroundColor: labels.map((_, i) => pieColors[i % pieColors.length]),
            borderWidth: 1,
            borderColor: '#ffffff',
          },
        ],
      }
    };
  }, [data, selectedMetric]);

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' },
      title: { display: false },
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics & Charts</h1>
        <p className="text-gray-600">Import employee data to visualize performance, attendance, and leaves.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Import Section */}
        <div className="md:col-span-1 bg-white p-6 rounded-xl border shadow-sm">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <UploadCloud className="w-5 h-5 mr-2 text-indigo-600" />
            Import Data
          </h2>
          
          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-500 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileSpreadsheet className="w-10 h-10 mx-auto text-gray-400 mb-2" />
            <p className="text-sm font-medium text-gray-700">Click to upload file</p>
            <p className="text-xs text-gray-500 mt-1">.xlsx or .csv format</p>
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef}
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={handleFileUpload}
            />
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md text-sm flex items-start">
              <AlertCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800 mb-2">Required Columns:</h3>
            <ul className="text-sm text-blue-700 space-y-1 list-disc pl-4">
              <li>Employee Name</li>
              <li>Attendance (e.g. 95)</li>
              <li>Leaves (e.g. 2)</li>
              <li>Performance (e.g. 85)</li>
            </ul>
          </div>
        </div>

        {/* Chart Section */}
        <div className="md:col-span-2 bg-white p-6 rounded-xl border shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-indigo-600" />
              Data Visualization
            </h2>
            
            {data.length > 0 && (
              <div className="flex bg-gray-100 p-1 rounded-lg">
                {metrics.map(metric => (
                  <button
                    key={metric.id}
                    onClick={() => setSelectedMetric(metric.id)}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      selectedMetric === metric.id 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {metric.id}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-grow min-h-[400px]">
            {data.length > 0 ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  {/* Bar Chart Container */}
                  <div className="bg-white border rounded-xl p-4 shadow-sm">
                    <h3 className="text-center font-medium text-gray-700 mb-4">{selectedMetric} - Bar Chart</h3>
                    <div className="h-[300px] relative w-full">
                      <Bar data={chartData.bar} options={barOptions} />
                    </div>
                  </div>
                  
                  {/* Pie Chart Container */}
                  <div className="bg-white border rounded-xl p-4 shadow-sm">
                    <h3 className="text-center font-medium text-gray-700 mb-4">{selectedMetric} - Pie Chart</h3>
                    <div className="h-[300px] relative w-full">
                      <Pie data={chartData.pie} options={pieOptions} />
                    </div>
                  </div>
                </div>
                
                {/* Debug Data Table */}
                <div className="mt-8 overflow-x-auto">
                  <h3 className="text-sm font-semibold mb-2 flex justify-between">
                    <span>Raw Data Output</span>
                    <span className="text-xs text-indigo-500 font-mono bg-indigo-50 px-2 py-1 rounded">Chart Array: {JSON.stringify(chartData.bar.datasets[0].data)}</span>
                  </h3>
                  <table className="min-w-full text-xs text-left text-gray-500 border rounded-lg">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b">
                      <tr>
                        <th className="px-4 py-2 border-r">Employee Name</th>
                        <th className="px-4 py-2 border-r">Attendance</th>
                        <th className="px-4 py-2 border-r">Leaves</th>
                        <th className="px-4 py-2">Performance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((row, i) => {
                        const keys = Object.keys(row);
                        const nameKey = keys.find(k => k.toLowerCase().includes('name')) || keys[0];
                        const attKey = keys.find(k => k.toLowerCase().includes('attend'));
                        const leaveKey = keys.find(k => k.toLowerCase().includes('leav'));
                        const perfKey = keys.find(k => k.toLowerCase().includes('perform'));
                        
                        return (
                          <tr key={i} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-4 py-2 font-medium text-gray-900 border-r">{row[nameKey]}</td>
                            <td className="px-4 py-2 border-r">{attKey ? row[attKey] : 'N/A'}</td>
                            <td className="px-4 py-2 border-r">{leaveKey ? row[leaveKey] : 'N/A'}</td>
                            <td className="px-4 py-2">{perfKey ? row[perfKey] : 'N/A'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-gray-400 h-[400px]">
                <PieIcon className="w-16 h-16 mb-4 opacity-20" />
                <p>Import data to view charts</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
