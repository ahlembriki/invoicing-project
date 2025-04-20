// LineChart.tsx
import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { useTranslation } from 'react-i18next';
import { format, parseISO } from 'date-fns';
import { Currency } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export interface TimeSeriesPoint {
  date: string;
  value: number;
}

export interface Series {
  label: string;
  data: TimeSeriesPoint[];
  borderColor?: string;
  backgroundColor?: string;
}

interface LineChartProps {
  series: Series[];
  period?: string;
  currency?: Currency;
  use?:"amount"|"count"
  options?: Partial<ChartOptions<'line'>>;
  dateFormat?: string;
}

export const LineChart: React.FC<LineChartProps> = ({
  series,
  period,
  currency,
  use="amount",
  options,
  dateFormat = 'dd/MM/yyyy',
}) => {
  const { t: tInvoicing } = useTranslation('invoicing');
  
  let yTitle:string;
  switch(use){
    case 'count':
      yTitle=tInvoicing('dashboard.summary_charts.document_count');
      break;
  default: 
    yTitle=` ${tInvoicing('dashboard.charts.amount')} (${currency?.symbol || ''})`;
    break;
   
  }




  const chartData = useMemo(() => {
    const allDates = series
      .flatMap(s => s.data.map(d => d.date))
      .sort()
      .filter((d, i, arr) => d !== arr[i - 1]);

    const labels = allDates.map(d => format(parseISO(d), dateFormat));

    const datasets = series.map(s => ({
      label: s.label,
      data: labels.map(l => {
        const match = s.data.find(pt => format(parseISO(pt.date), dateFormat) === l);
        return match ? match.value : 0;
      }),
      tension: 0.1,
      borderColor: s.borderColor,
      backgroundColor: s.backgroundColor,
    }));

    return { labels, datasets };
  }, [series, dateFormat]);

  const defaultOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => {
            const value = ctx.parsed.y;
            return `${ctx.dataset.label}: ${
              value != null ? `${value.toFixed(currency?.digitAfterComma)} ${currency ? currency?.symbol : ""}` : ''
            }`;
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text:
            period === '7days' || period === '30days' || period === 'all'
              ? tInvoicing('dashboard.charts.day')
              : tInvoicing('dashboard.charts.month'),
        },
      },
      y: {
        title: {
          display: true,
          text: yTitle,
        },
        beginAtZero: true,
      },
    },
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    plugins: { ...defaultOptions.plugins, ...(options?.plugins || {}) },
    scales: { ...defaultOptions.scales, ...(options?.scales || {}) },
  };

  return <Line data={chartData} options={mergedOptions} />;
};
