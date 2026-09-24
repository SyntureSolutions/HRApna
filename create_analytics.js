const fs = require('fs');
const filePath = 'C:/Users/Admin/hrms1/src/app/(dashboard)/talent/analytics/page.jsx';

const content = `"use client";

import { useState } from "react";
import { Target, TrendingUp, Award, Users } from "lucide-react";
import { useSession } from "@/context/SessionContext";

// Import Chart.js components
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  LinearScale,
  CategoryScale
} from 'chart.js';
import { Radar, Scatter } from 'react-chartjs-2';

// Register Chart.js modules
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  LinearScale,
  CategoryScale
);

export default function PerformanceAnalytics() {
  const { user } = useSession();

  // Simulated Radar Data for a Top Performer vs Average
  const radarData = {
    labels: ['Communication', 'Technical Skills', 'Leadership', 'Punctuality', 'Teamwork', 'Problem Solving'],
    datasets: [
      {
        label: 'Top Performers (Average)',
        data: [90, 85, 80, 95, 88, 92],
        backgroundColor: 'rgba(16, 185, 129, 0.2)', // Emerald
        borderColor: 'rgba(16, 185, 129, 1)',
        borderWidth: 2,
      },
      {
        label: 'Current Employee Review (John Doe)',
        data: [65, 75, 50, 80, 60, 70],
        backgroundColor: 'rgba(99, 102, 241, 0.2)', // Indigo
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 2,
      }
    ]
  };

  // Simulated 9-Box Grid Data (Scatter Plot)
  // X = Performance (1-5), Y = Potential (1-5)
  const nineBoxData = {
    datasets: [
      {
        label: 'High Potential / High Performance (Stars)',
        data: [{ x: 4.5, y: 4.8 }, { x: 4.2, y: 4.5 }, { x: 4.8, y: 4.9 }],
        backgroundColor: 'rgba(16, 185, 129, 1)', // Emerald
        pointRadius: 8,
      },
      {
        label: 'High Performance / Mod Potential (Core Players)',
        data: [{ x: 4.1, y: 3.2 }, { x: 4.4, y: 3.8 }, { x: 3.9, y: 3.5 }],
        backgroundColor: 'rgba(59, 130, 246, 1)', // Blue
        pointRadius: 8,
      },
      {
        label: 'Low Performance / Low Potential (Risk)',
        data: [{ x: 2.1, y: 1.8 }, { x: 1.5, y: 2.2 }],
        backgroundColor: 'rgba(239, 68, 68, 1)', // Red
        pointRadius: 8,
      }
    ]
  };

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Analytics</h1>
          <p className="text-slate-500 mt-1">Deep insights into employee potential, skills, and organizational health.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
            <Award size={24} />
          </div>
          <h3 className="text-3xl font-bold text-slate-900">12</h3>
          <p className="text-slate-500 font-medium mt-1">Top Performers (Star Ratings)</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4">
            <TrendingUp size={24} />
          </div>
          <h3 className="text-3xl font-bold text-slate-900">84%</h3>
          <p className="text-slate-500 font-medium mt-1">Average Goal Completion Rate</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center mb-4">
            <Target size={24} />
          </div>
          <h3 className="text-3xl font-bold text-slate-900">3</h3>
          <p className="text-slate-500 font-medium mt-1">Employees on PIP (At Risk)</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Radar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
                <Target size={20} className="text-indigo-600"/>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Skill Radar Matrix</h3>
                  <p className="text-xs text-slate-500">Comparing individual skills against the company average.</p>
                </div>
            </div>
            <div className="relative h-[350px] flex items-center justify-center">
                <Radar 
                    data={radarData} 
                    options={{
                        scales: {
                            r: {
                                beginAtZero: true,
                                max: 100,
                                ticks: { stepSize: 20 }
                            }
                        },
                        plugins: {
                            legend: { position: 'bottom' }
                        }
                    }} 
                />
            </div>
        </div>

        {/* 9-Box Grid (Scatter) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
                <Users size={20} className="text-emerald-600"/>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">9-Box Grid (Talent Mapping)</h3>
                  <p className="text-xs text-slate-500">X-Axis: Performance | Y-Axis: Potential (Scores 1 to 5)</p>
                </div>
            </div>
            <div className="h-[350px]">
                <Scatter 
                    data={nineBoxData} 
                    options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            x: {
                                title: { display: true, text: 'Performance Rating', font: { weight: 'bold' } },
                                min: 1, max: 5,
                                grid: { color: 'rgba(0,0,0,0.05)' }
                            },
                            y: {
                                title: { display: true, text: 'Potential Rating', font: { weight: 'bold' } },
                                min: 1, max: 5,
                                grid: { color: 'rgba(0,0,0,0.05)' }
                            }
                        },
                        plugins: {
                            legend: { position: 'bottom' },
                            tooltip: {
                                callbacks: {
                                    label: (context) => {
                                        return context.dataset.label + ': (Perf: ' + context.parsed.x + ', Pot: ' + context.parsed.y + ')';
                                    }
                                }
                            }
                        }
                    }} 
                />
            </div>
        </div>

      </div>
    </div>
  );
}
`;

fs.writeFileSync(filePath, content, 'utf8');
console.log("Created Performance Analytics page");