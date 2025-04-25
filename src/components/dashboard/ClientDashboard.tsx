import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import React, { useState, useMemo } from 'react';
import useCabinet from '@/hooks/content/useCabinet';
import { ClientStats, GlobalStats } from '@/types/stats';
import { ChartData } from 'chart.js';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api';
import { KPICard } from './ui/kpi-card';
import { TopList } from './ui/toplist';
import { LineChart, Series } from './ui/line-chart';
import { CircleDollarSign, Cog, Clock, Activity } from 'lucide-react';
import { HorizontalBarChart } from './ui/horizantal-bar-chart';
import { Badge } from '../ui/badge';
import { RecentActivitiesList } from './ui/recentActivity-list';
import { ExclamationTriangleIcon } from '@radix-ui/react-icons';

interface ClientDashboardProps {
  className?: string;
  firmId:number
}


export const ClientDashboard: React.FC<ClientDashboardProps> = ({ className,firmId }) => {
  const { t: tInvoicing } = useTranslation('invoicing');
 

  const { cabinet, isFetchCabinetPending } = useCabinet();
  const [period, setPeriod] = useState<string>('30days');

  const { data: statsResp, isLoading } = useQuery<ClientStats>({
    queryKey: ['client-stats', period],
    queryFn: () =>
      api.stats.getClientStats(
        period,
        cabinet?.currency?.code || "TND",
        firmId
      ),
    
  });

  const stats = React.useMemo(() => {
    return statsResp || api.stats.clientFactory();
  }, [statsResp]);

  const periodButtons = [
    { value: '7days', label: tInvoicing('dashboard.filters.7_days') },
    { value: '30days', label: tInvoicing('dashboard.filters.30_days') },
    { value: '3months', label: tInvoicing('dashboard.filters.3_months') },
    { value: 'all', label: tInvoicing('dashboard.filters.history') },
  ];

  const countSeries: Series[] = useMemo(() => {
    // Données par défaut si non définies
    const safeTrends = {
      quotations: stats.countTrends?.quotations || [],
      invoices: stats.countTrends?.invoices || [],
      payments: stats.countTrends?.payments || []
    };
  
    return [
      {
        label: tInvoicing('quotation.plural'),
        data: safeTrends.quotations.map(x => ({
          date: x.date || new Date().toISOString(),
          value: x.count  || 0
        })),
        borderColor: 'rgb(75,192,192)',
        backgroundColor: 'rgb(75,192,192)',
      },
      {
        label: tInvoicing('invoice.plural'),
        data: safeTrends.invoices.map(x => ({
          date: x.date || new Date().toISOString(),
          value: x.count || 0
        })),
            borderColor: 'rgb(0, 150, 255)',
      backgroundColor: 'rgb(0, 150, 255)'
      },
      {
        label: tInvoicing('payment.plural'),
        data: safeTrends.payments.map(x => ({
          date: x.date || new Date().toISOString(),
          value: x.count || 0
        })),

       borderColor: 'rgb(255,99,132)',
      backgroundColor: 'rgb(255,99,132)'
      }
    ];
  }, [stats.countTrends,firmId, tInvoicing]);

  const [statusFilter, setStatusFilter] = useState<'quotations' | 'invoices'>('quotations');
  const statusData = useMemo(() => {
    if (!stats.statusStatistics || !stats.statusStatistics[statusFilter]) return null;
  
    const statusList = stats.statusStatistics[statusFilter];
  
    const labels = statusList.map(item => tInvoicing(item.status));
    const data = statusList.map(item => Number(item.count));
    const bgColor= statusFilter==='invoices'?'rgb(96 165 250)': 'rgb(75,192,192)'
  
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor:bgColor,
          borderWidth: 1,
        },
      ],
    };
  }, [stats.statusStatistics, firmId,statusFilter, tInvoicing]);
  
  
  
  const [recentActivitiesFilter, setRecentActivitiesFilter] = useState<'quotations' | 'invoices' | 'payments'>('quotations');
  const recentActivities = useMemo(() => {
    if (!stats.recentActivities || !stats.recentActivities[recentActivitiesFilter]) return null;

    return stats.recentActivities[recentActivitiesFilter];
  
  }, [stats.recentActivities,firmId, recentActivitiesFilter, tInvoicing]);
  
    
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
        ], [stats, firmId,tInvoicing]);
      

      return (
    <div className={`flex  flex-col h-full gap-4  overflow-auto no-scrollbar`}>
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
    
      {/* Carte Financial Metrics */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-3 text-xl font-semibold">
            <CircleDollarSign className="w-6 h-6" />
            {tInvoicing('dashboard.statistic.financial_metrics')}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <KPICard
            title={tInvoicing('dashboard.statistic.total_income')}
            value={stats.financialMetrics.totalIncome}
            isLoading={isLoading}
            format="currency"
            currency={cabinet?.currency}
          />
          <KPICard 
            title={tInvoicing('dashboard.statistic.total_receivable')}
            value={stats.financialMetrics.receivableAmount} 
            isLoading={isLoading} 
            format="currency" 
            currency={cabinet?.currency} 
          />

          <KPICard
            title={tInvoicing('dashboard.statistic.total_discount')}
            value={stats.financialMetrics.totalDiscount}
            isLoading={isLoading}
            format="currency"
            currency={cabinet?.currency}
          />
          <KPICard
            title={tInvoicing('dashboard.statistic.total_tax')}
            value={stats.financialMetrics.totalTax}
            isLoading={isLoading}
            format="currency"
            currency={cabinet?.currency}
          /> 
          <KPICard
            title={tInvoicing('dashboard.statistic.total_withholding')}
            value={stats.financialMetrics.totalWithholding}
            isLoading={isLoading}
            format="currency"
            currency={cabinet?.currency}
          /> 
          <KPICard
            title={tInvoicing('dashboard.statistic.average_basket')}
            value={stats.financialMetrics.averageBasket}
            isLoading={isLoading}
            format="currency"
            currency={cabinet?.currency}
          /> 
        </CardContent>
      </Card>

      {/* Flux */}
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

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        {/* Carte Process Metrics */}
        <Card >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3 text-xl font-semibold">
              <Cog className="w-6 h-6" />
              {tInvoicing('dashboard.statistic.process_metrics')}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2  lg:grid-cols-3 gap-4">
             {stats.financialMetrics.overduePayments !== 0 && (
                <KPICard
                title={tInvoicing('dashboard.statistic.overdue_payments')}
                value={stats.financialMetrics.overduePayments}
                isLoading={isLoading}
                format="number"
                className="border-2 border-red-500 "
                icon={<ExclamationTriangleIcon className="text-red-500 size-7"  />}
              />
                          
            )}
            <KPICard
              title={tInvoicing('dashboard.statistic.quotation_to_invoice_rate')}
              value={stats.processMetrics.quotationToInvoice}
              isLoading={isLoading}
              format="percentage"
            />
            <KPICard
              title={tInvoicing('dashboard.statistic.quotation_acceptance_rate')}
              value={stats.processMetrics.quotationAcceptance}
              isLoading={isLoading}
              format="percentage"
            />
            <KPICard
              title={tInvoicing('dashboard.statistic.quotation_rejection_rate')}
              value={stats.processMetrics.quotationRejection}
              isLoading={isLoading}
              format="percentage"
            />


            <KPICard
              title={tInvoicing('dashboard.statistic.quotation_to_invoice_time')}
              value={stats.processMetrics.quotationToInvoiceTime}
              isLoading={isLoading}
              format="days"
              icon={<Clock className="size-7" />}
            /> 
            <KPICard
              title={tInvoicing('dashboard.statistic.invoice_to_payment_time')}
              value={stats.processMetrics.invoiceToPaymentTime}
              isLoading={isLoading}
              format="days"
              icon={<Clock className="size-7" />}
            /> 
          </CardContent>
        </Card>
           
        {/** Status Stats */}
        <Card>
          <CardHeader>
            <CardTitle>
            {{
              '7days': tInvoicing('dashboard.status_charts.weekly_status'),
              '30days': tInvoicing('dashboard.status_charts.monthly_status'),
              '3months': tInvoicing('dashboard.status_charts.quarterly_status'),
              'all': tInvoicing('dashboard.status_charts.historical_status'),
            }[period]}              
            </CardTitle>
            <CardDescription>
            <div className="flex gap-2 flex-wrap m-5">
                <Button
                  key="quotations"
                  variant={statusFilter === 'quotations' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('quotations')}
                  className={statusFilter === 'quotations' ?  `border border-teal-400 bg-teal-400 hover:bg-teal-300
                    hover:text-slate-900 dark:border-teal-400 dark:bg-teal-400 dark:hover:bg-teal-300
                      dark:hover:text-teal-50 min-w-[100px]`:"min-w-[100px]"}             
                >
                  {tInvoicing('quotation.plural')}
                </Button>
                <Button
                  key="invoices"
                  variant={statusFilter === 'invoices' ? 'default' : 'outline'}
                  onClick={() => setStatusFilter('invoices')}
                  className={statusFilter === 'invoices' ? `border border-blue-400 bg-blue-400 hover:bg-blue-300
                    hover:text-slate-900 dark:border-blue-400 dark:bg-blue-400 dark:hover:bg-blue-300
                      dark:hover:text-blue-50 min-w-[100px]`:"min-w-[100px]"}                  >
                  {tInvoicing('invoice.plural')}
                </Button>
              </div>

            </CardDescription>
          </CardHeader>
          <CardContent className="h-96">
              <HorizontalBarChart data={statusData} />
          </CardContent>
        </Card>
      </div>
      
      {/* Count Trends  Chart */}
      <Card >
        <CardHeader>
          <CardTitle>
          {{
            '7days': tInvoicing('dashboard.summary_charts.weekly_summary'),
            '30days': tInvoicing('dashboard.summary_charts.monthly_summary'),
            '3months': tInvoicing('dashboard.summary_charts.quarterly_summary'),
            'all': tInvoicing('dashboard.summary_charts.historical_summary'),
          }[period]}
          </CardTitle>
        </CardHeader>
        <CardContent className="h-80 w-full">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : (
            <LineChart 
              series={countSeries.filter(s => s.data.length > 0)} 
              period={period} 
              use='count'
            />
          )}
        </CardContent>
      </Card>

      {/* Colonne droite - Recent Activities */}
      <RecentActivitiesList
      recentActivities={recentActivities}
      recentActivitiesFilter={recentActivitiesFilter}
      setRecentActivitiesFilter={setRecentActivitiesFilter}
      use="selling"
      />
    </div>

  );
  
};