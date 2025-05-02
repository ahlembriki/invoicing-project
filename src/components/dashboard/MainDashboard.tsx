// MainDashboard.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import useCabinet from '@/hooks/content/useCabinet';
import { GlobalStats } from '@/types/stats';
import { api } from '@/api';
import { KPICard } from './ui/kpi-card';
import { TopList } from './ui/toplist';
import { LineChart, Series } from './ui/line-chart';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';

interface MainDashboardProps {
  className?: string;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({ className }) => {
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const { setRoutes } = useBreadcrumb();
  const { cabinet, isFetchCabinetPending } = useCabinet();
  const [period, setPeriod] = useState<string>('30days');

  useEffect(() => {
    setRoutes([
      { title: tCommon('menu.dashboard'), href: '/dashboard' },
      { title: tCommon('submenu.main_dashboard') },
    ]);
  }, [router.locale]);

  const { data: statsResp, isLoading } = useQuery<GlobalStats>({
    queryKey: ['main-stats', period],
    queryFn: () =>
      api.stats.getGlobalStats(
        5,
        5,
        period,
        cabinet?.currency?.code || 'TND'
      ),
  });

  const stats = useMemo(() => statsResp || api.stats.globalFactory(), [statsResp]);

  const periodButtons = [
    { value: '7days', label: tInvoicing('dashboard.filters.7_days') },
    { value: '30days', label: tInvoicing('dashboard.filters.30_days') },
    { value: '3months', label: tInvoicing('dashboard.filters.3_months') },
    { value: 'all', label: tInvoicing('dashboard.filters.history') },
  ];

  const fluxSeries: Series[] = useMemo(() => [
    {
      label: tInvoicing('dashboard.statistic.sales'),
      data: stats.salesMonthlyFlux.map(m => ({ date: m.month, value: m.amount })),
      borderColor: 'rgb(75,192,192)',
      backgroundColor: 'rgba(75,192,192,0.5)',
    },
    {
      label: tInvoicing('dashboard.statistic.purchases'),
      data: stats.purchasesMonthlyFlux.map(m => ({ date: m.month, value: m.amount })),
      borderColor: 'rgb(255,99,132)',
      backgroundColor: 'rgba(255,99,132,0.5)',
    },
  ], [stats, tInvoicing]);


  return (
    <div className={`flex flex-col h-fit gap-2 lg:overflow-hidden overflow-auto no-scrollbar ${className}`}>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex gap-2 flex-wrap">
          {periodButtons.map(btn => (
            <Button
              key={btn.value}
              variant={period === btn.value ? 'default' : 'outline'}
              onClick={() => setPeriod(btn.value)}
              className="min-w-[100px]"
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
        <KPICard 
          title={tInvoicing('dashboard.statistic.total_income')} 
          value={stats.totalIncome} 
          isLoading={isLoading} 
          format="currency" 
          currency={cabinet?.currency} 
        />
        <KPICard 
          title={tInvoicing('dashboard.statistic.total_expenses')} 
          value={stats.totalExpenses} 
          isLoading={isLoading} 
          format="currency" 
          currency={cabinet?.currency} 
        />
        <KPICard 
          title={tInvoicing('dashboard.statistic.net_profit')} 
          value={stats.netProfit} 
          isLoading={isLoading} 
          format="currency" 
          currency={cabinet?.currency} 
          className={stats.netProfit < 0 ? "border-2 border-red-500" : ''}
          icon={stats.netProfit < 0 && <ExclamationTriangleIcon className="text-red-500 size-7"  />}

          />
        <KPICard 
          title={tInvoicing('dashboard.statistic.net_margin')} 
          value={stats.netMargin} 
          isLoading={isLoading} 
          format="percentage" 
          className={stats.netMargin < 0 ?  "border-2 border-red-500" : ''}
          icon={stats.netMargin < 0 && <ExclamationTriangleIcon className="text-red-500 size-7"  />}

        />
        <KPICard 
          title={tInvoicing('dashboard.statistic.roi')} 
          value={stats.roi} 
          isLoading={isLoading} 
          format="percentage" 
          className={stats.roi < 0 ?  "border-2 border-red-500" : ''}
          icon={stats.roi < 0 && <ExclamationTriangleIcon className="text-red-500 size-7"  />}
          />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {{
                '7days': tInvoicing('dashboard.charts.weekly_flow'),
                '30days': tInvoicing('dashboard.charts.monthly_flow'),
                '3months': tInvoicing('dashboard.charts.quarterly_flow'),
                'all': tInvoicing('dashboard.charts.historical_flow'),
              }[period]}
            </CardTitle>
          </CardHeader>
          <CardContent className="h-80 w-full">
            {isLoading ? <Skeleton className="h-full w-full" /> : <LineChart series={fluxSeries} period={period} currency={cabinet?.currency} />}
          </CardContent>
        </Card>
        <div className="flex flex-col gap-6">
          <TopList title={tInvoicing('dashboard.statistic.top_clients')} items={stats.topClients} isLoading={isLoading} currency={cabinet?.currency} use='firm'/>
          <TopList title={tInvoicing('dashboard.statistic.top_suppliers')} items={stats.topSuppliers} isLoading={isLoading} currency={cabinet?.currency} use='firm'/>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <KPICard title={tInvoicing('dashboard.statistic.total_payable')} value={stats.payableAmount} isLoading={isLoading} format="currency" currency={cabinet?.currency} />
        <KPICard title={tInvoicing('dashboard.statistic.total_receivable')} value={stats.receivableAmount} isLoading={isLoading} format="currency" currency={cabinet?.currency} />
        <KPICard title={tInvoicing('dashboard.statistic.dpo')} value={stats.dpo} isLoading={isLoading} format="days" />
        <KPICard title={tInvoicing('dashboard.statistic.dso')} value={stats.dso} isLoading={isLoading} format="days" />
      </div>
    </div>
  );
};
