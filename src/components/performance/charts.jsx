"use client";

import { Bar, Line } from "react-chartjs-2";
import {
  BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip,
} from "chart.js";

ChartJS.register(BarElement, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip);

// Fixed order, validated for colour-blind separation on white. A series keeps its slot's colour.
export const SERIES_COLORS = ["#6B2BB5", "#EB6834", "#1BAF7A", "#2A78D6"];
const INK = "#475569";
const GRID = "#E2E8F0";

const options = ({ max, step, suffix = "", legend = false, horizontal = false, notes }) => {
  const valueAxis = {
    min: 0, max,
    ticks: { color: INK, stepSize: step, precision: 0, callback: (v) => `${v}${suffix}` },
    grid: { color: GRID }, border: { display: false },
  };
  const categoryAxis = { ticks: { color: INK }, grid: { display: false }, border: { color: GRID } };
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? "y" : "x",
    interaction: { mode: "index", intersect: false, axis: horizontal ? "y" : "x" },
    scales: horizontal ? { x: valueAxis, y: categoryAxis } : { x: categoryAxis, y: valueAxis },
    plugins: {
      legend: { display: legend, position: "bottom", labels: { color: INK, usePointStyle: true, boxHeight: 8 } },
      tooltip: {
        callbacks: {
          label: (c) => ` ${c.dataset.label}: ${horizontal ? c.parsed.x : c.parsed.y}${suffix}`,
          afterLabel: (c) => notes?.[c.dataIndex],
        },
      },
    },
  };
};

/** series: [{ name, values: (number|null)[], slot? }] — slot pins the colour when series can be removed */
export function LineChart({ labels, series, label, height = 260, ...opts }) {
  return (
    <div style={{ height }}>
      <Line
        role="img"
        aria-label={label}
        data={{
          labels,
          datasets: series.map((s, i) => {
            const color = SERIES_COLORS[s.slot ?? i];
            return {
              label: s.name, data: s.values, borderColor: color, backgroundColor: color, borderWidth: 2,
              pointRadius: 5, pointHoverRadius: 7, pointBorderColor: "#fff", pointBorderWidth: 2, spanGaps: true,
            };
          }),
        }}
        options={options({ ...opts, legend: series.length > 1 })}
      />
    </div>
  );
}

export function BarChart({ labels, name, values, label, height = 260, ...opts }) {
  return (
    <div style={{ height }}>
      <Bar
        role="img"
        aria-label={label}
        data={{ labels, datasets: [{ label: name, data: values, backgroundColor: SERIES_COLORS[0], borderRadius: 4, maxBarThickness: 24 }] }}
        options={options(opts)}
      />
    </div>
  );
}
