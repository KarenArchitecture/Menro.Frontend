import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
} from "chart.js";

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip
);

export default function LineChart({ labels, datasetLabel, data, colorConfig }) {
  const canvasRef = useRef(null);
  const { isLight } = useTheme();

  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const tickColor = isLight ? "#505d6e" : "#888";

    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, colorConfig.gradientStart);
    gradient.addColorStop(1, colorConfig.gradientEnd);

    const chart = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data,
            backgroundColor: gradient,
            borderColor: colorConfig.borderColor,
            borderWidth: 3,
            fill: true,
            pointBackgroundColor: "#FFFFFF",
            pointBorderColor: colorConfig.borderColor,
            pointHoverRadius: 7,
            pointRadius: 5,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: tickColor },
            grid: { color: isLight ? "#d9dfe6" : "#2f2f2f" },
          },
          x: { ticks: { color: tickColor }, grid: { display: false } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isLight ? "#fff" : "#1e1e1e",
            titleColor: isLight ? "#171e29" : "#fff",
            bodyColor: isLight ? "#171e29" : "#fff",
            borderColor: isLight ? "#cbd2db" : "transparent",
            borderWidth: 1,
            padding: 10,
            cornerRadius: 8,
          },
        },
      },
    });

    return () => chart.destroy();
  }, [labels, datasetLabel, data, colorConfig, isLight]);

  return <canvas ref={canvasRef} className="chart-canvas" />;
}
