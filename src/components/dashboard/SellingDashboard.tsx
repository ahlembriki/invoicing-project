import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import React, { useState, useMemo } from 'react';
import useCabinet from '@/hooks/content/useCabinet';
import { BuyingStats, GlobalStats, SellingStats } from '@/types/stats';
import { ChartData } from 'chart.js';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api';
import { KPICard } from './ui/kpi-card';
import { TopList } from './ui/toplist';
import { LineChart } from './ui/line-chart';
import { json } from 'stream/consumers';

interface SellingDashboardProps {
  className?: string;
}

export const SellingDashboard: React.FC<SellingDashboardProps> = ({ className }) => {
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const { setRoutes } = useBreadcrumb();
  
  React.useEffect(() => {
    setRoutes([
      { title: tCommon('menu.dashboard'), href: '/dashboard' },
      { title: tCommon('submenu.selling_dashboard') }
    ]);
  }, [router.locale]);

  const { cabinet, isFetchCabinetPending } = useCabinet();
  const [period, setPeriod] = useState<string>('30days');

  // Récupération des statistiques
  const {
    data: statsResp,
    isLoading,
    error,
    refetch,
  } = useQuery<SellingStats>({
    queryKey: ['selling-stats', period],
    queryFn: () =>
      api.stats.getSellingStats(
        period, // period
        cabinet?.currency?.code || "TND" // cabinet
      ),
      
  });

    const stats = React.useMemo(() => {
      return statsResp || api.stats.sellingFactory();
    }, [statsResp]);

 

  const periodButtons = [
    { value: '7days', label: tInvoicing('dashboard.filters.7_days') },
    { value: '30days', label: tInvoicing('dashboard.filters.30_days') },
    { value: '3months', label: tInvoicing('dashboard.filters.3_months') },
    { value: 'all', label: tInvoicing('dashboard.filters.history') },
  ];

  return (
    <div className={`flex flex-col h-fit row-span-5 gap-2 ${className}`}>
    {/* Filtres */}
         <div className="flex flex-col md:flex-row gap-4">
           <div className="flex gap-2 flex-wrap">
             {periodButtons.map((button) => (
               <Button
                 key={button.value}
                 variant={period === button.value ? 'default' : 'outline'}
                 onClick={() => setPeriod(button.value)}
                 className="min-w-[100px]"
               >
                 {button.label}
               </Button>
             ))}
           </div>
         </div>
    </div>
  );
};