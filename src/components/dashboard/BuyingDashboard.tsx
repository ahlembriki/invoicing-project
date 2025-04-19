import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import React, { useState, useMemo } from 'react';
import useCabinet from '@/hooks/content/useCabinet';
import { BuyingStats, GlobalStats } from '@/types/stats';
import { ChartData } from 'chart.js';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api';
import { KPICard } from './ui/kpi-card';
import { TopList } from './ui/toplist';
import { LineChart, Series } from './ui/line-chart';
import { CircleDollarSign, Cog, Clock, Activity } from 'lucide-react';
import { HorizontalBarChart } from './ui/horizantal-bar-chart';

interface BuyingDashboardProps {
  className?: string;
}

export const BuyingDashboard: React.FC<BuyingDashboardProps> = ({ className }) => {
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tInvoicing } = useTranslation('invoicing');
  const { setRoutes } = useBreadcrumb();
  
  React.useEffect(() => {
    setRoutes([
      { title: tCommon('menu.dashboard'), href: '/dashboard' },
      { title: tCommon('submenu.buying_dashboard') }
    ]);
  }, [router.locale]);

  const { cabinet, isFetchCabinetPending } = useCabinet();
  const [period, setPeriod] = useState<string>('30days');

  const { data: statsResp, isLoading } = useQuery<BuyingStats>({
    queryKey: ['buying-stats', period],
    queryFn: () =>
      api.stats.getBuyingStats(
        period,
        cabinet?.currency?.code || "TND"
      ),
    
  });

  const stats = React.useMemo(() => {
    return statsResp || api.stats.buyingFactory();
  }, [statsResp]);

  const periodButtons = [
    { value: '7days', label: tInvoicing('dashboard.filters.7_days') },
    { value: '30days', label: tInvoicing('dashboard.filters.30_days') },
    { value: '3months', label: tInvoicing('dashboard.filters.3_months') },
    { value: 'all', label: tInvoicing('dashboard.filters.history') },
  ];

  // Données factices pour les activités récentes
  const recentActivities = [
    { id: 1, action: 'Invoice paid', amount: 1200, vendor: 'Vendor A', date: '2 hours ago' },
    { id: 2, action: 'New quotation', amount: 850, vendor: 'Vendor B', date: '5 hours ago' },
    { id: 3, action: 'Order confirmed', amount: 3200, vendor: 'Vendor C', date: '1 day ago' },
    { id: 4, action: 'Payment scheduled', amount: 1500, vendor: 'Vendor D', date: '2 days ago' },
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
        label: tInvoicing('dashboard.statistic.quotations'),
        data: safeTrends.quotations.map(x => ({
          date: x.date || new Date().toISOString(),
          value: x.count  || 0
        })),
        borderColor: 'rgb(75,192,192)',
        backgroundColor: 'rgb(75,192,192)',
      },
      {
        label: tInvoicing('dashboard.statistic.invoices'),
        data: safeTrends.invoices.map(x => ({
          date: x.date || new Date().toISOString(),
          value: x.count || 0
        })),
      borderColor: 'rgb(255,99,132)',
      backgroundColor: 'rgb(255,99,132)'
      },
      {
        label: tInvoicing('dashboard.statistic.payments'),
        data: safeTrends.payments.map(x => ({
          date: x.date || new Date().toISOString(),
          value: x.count || 0
        })),
       borderColor: 'rgb(0, 150, 255)',
      backgroundColor: 'rgb(0, 150, 255)'
      }
    ];
  }, [stats.countTrends, tInvoicing]);

  const [statusFilter, setStatusFilter] = useState<'quotations' | 'invoices'>('quotations');
  const statusData = useMemo(() => {
    if (!stats.statusStatistics || !stats.statusStatistics[statusFilter]) return null;
  
    const statusList = stats.statusStatistics[statusFilter];
  
    const labels = statusList.map(item => tInvoicing(item.status));
    const data = statusList.map(item => Number(item.count));
  
    return {
      labels,
      datasets: [
        {
          label: tInvoicing('dashboard.status_statistics'),
          data,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 1,
        },
      ],
    };
  }, [stats.statusStatistics, statusFilter, tInvoicing]);
  
  
  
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

      {/* Grille principale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Colonne gauche - Cartes de métriques */}
        <div className="lg:col-span-2 space-y-4">

           {/* Count Trends  Chart */}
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
              {isLoading ? (
                <Skeleton className="h-full w-full" />
              ) : countSeries.some(s => s.data.length > 0) ? (
                <LineChart 
                  series={countSeries.filter(s => s.data.length > 0)} 
                  period={period} 
                  currency={cabinet?.currency} 
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p>Aucune donnée disponible pour cette période</p>
                </div>
              )}
            </CardContent>
          </Card>


          {/* Carte Financial Metrics */}
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-3 text-xl font-semibold">
                <CircleDollarSign className="w-6 h-6" />
                {"Financial Metrics"/*tInvoicing('dashboard.financial_metrics')*/}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <KPICard
                title={"Total Expense"/*tInvoicing('dashboard.total_expense')*/}
                value={stats.financialMetrics.totalExpenses}
                isLoading={isLoading}
                format="currency"
                currency={cabinet?.currency}
              />
              <KPICard
                title={"Total Discount"/*tInvoicing('dashboard.total_discount')*/}
                value={stats.financialMetrics.totalDiscount}
                isLoading={isLoading}
                format="currency"
                currency={cabinet?.currency}
              />
              <KPICard
                title={"Total Tax"/*tInvoicing('dashboard.total_tax')*/}
                value={stats.financialMetrics.totalTax}
                isLoading={isLoading}
                format="currency"
                currency={cabinet?.currency}
              /> 
              <KPICard
                title={"Total Withholding"/*tInvoicing('dashboard.total_withholding')*/}
                value={stats.financialMetrics.totalWithholding}
                isLoading={isLoading}
                format="currency"
                currency={cabinet?.currency}
              /> 
              <KPICard
                title={"Average Order Value"/*tInvoicing('dashboard.average_order_value')*/}
                value={stats.financialMetrics.averageOrderValue}
                isLoading={isLoading}
                format="currency"
                currency={cabinet?.currency}
              /> 
            </CardContent>
          </Card>
          {/* Carte Process Metrics */}
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-3 text-xl font-semibold">
                <Cog className="w-6 h-6" />
                {"Process Metrics"/*tInvoicing('dashboard.process_metrics')*/}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {stats.financialMetrics.overduePayments !== 0 && (
                <KPICard
                  title={"OverDue Payments"/*tInvoicing('dashboard.overdue_payments')*/}
                  value={stats.financialMetrics.overduePayments}
                  isLoading={isLoading}
                  format="currency"
                  currency={cabinet?.currency}
                  className="bg-red-400/50 dark:bg-red-400/50"
                />
              )}
              <KPICard
                title={"Quotation To Invoice Rate"/*tInvoicing('dashboard.quotation_to_invoice_rate')*/}
                value={stats.processMetrics.quotationToInvoice}
                isLoading={isLoading}
                format="percentage"
              />
              <KPICard
                title={"Quotation To Invoice Time "/*tInvoicing('dashboard.quotation_to_invoice_time')*/}
                value={stats.processMetrics.quotationToInvoiceTime}
                isLoading={isLoading}
                format="days"
                icon={<Clock className="w-4 h-4" />}
              /> 
              <KPICard
                title={"Invoice To Payment Time"/*tInvoicing('dashboard.invoice_to_payment_time')*/}
                value={stats.processMetrics.invoiceToPaymentTime}
                isLoading={isLoading}
                format="days"
                icon={<Clock className="w-4 h-4" />}
              /> 
            </CardContent>
          </Card>

          {/** Status Stats */}
          <Card>
            <CardHeader>
              <CardTitle>
                {tInvoicing(`dashboard.status_statistics_${statusFilter}`)}
              </CardTitle>
              <CardDescription>
              <div className="flex gap-2">
  <Button
    variant={statusFilter === 'quotations' ? 'default' : 'outline'}
    onClick={() => setStatusFilter('quotations')}
  >
    {tInvoicing('dashboard.statistic.quotations')}
  </Button>
  <Button
    variant={statusFilter === 'invoices' ? 'default' : 'outline'}
    onClick={() => setStatusFilter('invoices')}
  >
    {tInvoicing('dashboard.statistic.invoices')}
  </Button>
</div>

              </CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              {statusData ? (
                <HorizontalBarChart data={statusData} />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p>{tCommon('no_data_available')}</p>
                </div>
              )}
            </CardContent>
          </Card>


         
        </div>

        {/* Colonne droite - Recent Activities */}
        <div className="space-y-4">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                {tInvoicing('dashboard.recent_activities')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 pb-3 border-b">
                    <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-full">
                      <Activity className="w-4 h-4 text-blue-600 dark:text-blue-300" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{activity.action}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {activity.vendor} • {activity.date}
                      </div>
                    </div>
                    <div className="font-semibold">
                      {cabinet?.currency?.symbol || ''}{activity.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
  
};