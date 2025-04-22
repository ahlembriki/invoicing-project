import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";
import router from "next/router";
import { useTranslation } from "react-i18next";


interface RecentActivitiesListProps {
    recentActivities:any;
    recentActivitiesFilter: "quotations" | "invoices" | "payments";
    setRecentActivitiesFilter: React.Dispatch<React.SetStateAction<"quotations" | "invoices" | "payments">>;
    use:"buying"|"selling"
    


    
  }
  
export const RecentActivitiesList: React.FC<RecentActivitiesListProps> = ({ 
    recentActivities,
    recentActivitiesFilter,
    setRecentActivitiesFilter,
    use
  }) => {
    
    const { t: tInvoicing } = useTranslation('invoicing');


    
    const renderTableHeader = () => {
        switch (recentActivitiesFilter) {
        case 'quotations':
        case 'invoices':
            return (
            <div className="flex items-center  p-2 border-b font-medium text-sm bg-muted/50 rounded-t-md">
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.sequential')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.date')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.total')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.status')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.firm')}</span>
            </div>
            );
        case 'payments':
            return (
            <div className="flex items-center p-2 border-b font-medium text-sm bg-muted/50 rounded-t-md">
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.sequential')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.date')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.amount')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.mode')}</span>
                <span className="w-1/5 m-2 ">{tInvoicing('dashboard.recente_activities.firm')}</span>

            </div>
            );
        default:
            return null;
        }
    };

    const renderRecentActivityRow = (item: any, index: number) => {
        const rowBaseStyle = `flex items-center h-fit p-2 border-b text-sm transition rounded-md
        transition-colors  dark:bg-slate-950 hover:bg-slate-200 dark:hover:bg-slate-700 
        `;

        const handleActivityClick=(index:number)=>{
            recentActivitiesFilter==='quotations' &&  router.push(`/${use}/quotation/`+ index.toString());
            recentActivitiesFilter==='invoices' &&  router.push(`/${use}/invoice/` + index.toString());
            recentActivitiesFilter==='payments' &&  router.push(`/${use}/payment/`+ index.toString());
        }
    
        switch (recentActivitiesFilter) {
        case 'quotations':
        case 'invoices':
            return (
            <div key={index} className={rowBaseStyle} onClick={()=>handleActivityClick(index)}>
                <span className="w-1/5 m-1">{item.sequential}</span>
                <span className="w-1/5 m-1">{new Date(item.date).toLocaleDateString()}</span>
                <span className="w-1/5 m-1">{item.total?.toFixed(2)} {item?.currency?.symbol}</span>
                <span className="w-1/5 m-1">
                <Badge>{tInvoicing(item.status)}</Badge>
                </span>
                <span className="w-1/5 m-1">{item.firm?.name}</span>
            </div>
            );
        case 'payments':
            return (
            <div key={index} className={rowBaseStyle} onClick={()=>handleActivityClick(index)}>
                <span className="w-1/5 m-1">PAY-{item.id}</span>
                <span className="w-1/5 m-1">{new Date(item.date).toLocaleDateString()}</span>
                <span className="w-1/5 m-1">{item.amount?.toFixed(2)} {item?.currency?.symbol}</span>
                <span className="w-1/5 m-1">
                <Badge>{tInvoicing(item.mode)}</Badge>
                </span>
                <span className="w-1/5 m-1">{item.firm?.name}</span>

                
            </div>
            );
        default:
            return null;
        }
    }
    return(
        <div className="space-y-4 lg:col-span-3">
          <Card className="h-full p-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                {tInvoicing('dashboard.recente_activities.title')}
              </CardTitle>
              <CardDescription>
              <div className="flex gap-2 flex-wrap mx-auto max-w-fit my-5">
                  <Button
                    key="quotations"
                    variant={recentActivitiesFilter === 'quotations' ? 'default' : 'outline'}
                    onClick={() => setRecentActivitiesFilter('quotations')}
                    className={recentActivitiesFilter === 'quotations' ?  `border border-teal-400 bg-teal-400 hover:bg-teal-300
                      hover:text-slate-900 dark:border-teal-400 dark:bg-teal-400 dark:hover:bg-teal-300
                       dark:hover:text-teal-50 min-w-[100px]`:"min-w-[100px]"}             
                  >
                    {tInvoicing('quotation.plural')}
                  </Button>
                  <Button
                    key="invoices"
                    variant={recentActivitiesFilter === 'invoices' ? 'default' : 'outline'}
                    onClick={() => setRecentActivitiesFilter('invoices')}
                    className={recentActivitiesFilter === 'invoices' ? `border border-blue-400 bg-blue-400 hover:bg-blue-300
                      hover:text-slate-900 dark:border-blue-400 dark:bg-blue-400 dark:hover:bg-blue-300
                       dark:hover:text-blue-50 min-w-[100px]`:"min-w-[100px]"}                  >
                    {tInvoicing('invoice.plural')}
                  </Button>
                  <Button
                    key="payments"
                    variant={recentActivitiesFilter === 'payments' ? 'default' : 'outline'}
                    onClick={() => setRecentActivitiesFilter('payments')}
                    className={recentActivitiesFilter === 'payments' ? `border border-rose-500 bg-rose-500 hover:bg-rose-400
                      hover:text-slate-900 dark:border-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400
                       dark:hover:text-rose-50 min-w-[100px]`:"min-w-[100px]"}                  >
                    {tInvoicing('payment.plural')}
                  </Button>
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
    {renderTableHeader()}
    <div>
      {recentActivities && recentActivities.length > 0 ? (
        recentActivities.map((item: any) => renderRecentActivityRow(item, item.id))
      ) : (
        <div className="text-center text-sm text-muted-foreground py-4">
        {tInvoicing('no_data_found')}
      </div>
      )}
    </div>
  </CardContent>
          </Card>
          </div>

    );
  }