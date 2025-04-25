import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../ui/card';
import { Currency } from '@/types';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

interface KPICardProps {
    title: string;
    value?: number;
    isLoading: boolean;
    format?: 'number' | 'currency' | 'percentage'|'days';
    isPositive?: boolean;
    className?:string;
    currency?: Currency;
    icon?: React.ReactNode;
    
  }
  
  export const KPICard: React.FC<KPICardProps> = ({ 
    title, 
    value, 
    isLoading, 
    format = 'number',
    isPositive,
    className,
    currency ,
    icon
  }) => {
    
    const { t: tInvoicing } = useTranslation('invoicing');
    
    
    const formattedValue = () => {
      if (value===undefined || value===null) return '-';
      
      switch (format) {
        case 'currency':
          return `${value.toFixed(currency?.digitAfterComma)} ${currency?.symbol}`;
        case 'percentage':
          return `${value.toFixed(2)}%`;
          case 'days':
            return `${value.toFixed(2)} ${value<2?tInvoicing("dashboard.charts.day"):tInvoicing("dashboard.charts.days")}`;
        default:
          return value.toLocaleString();
      }
    };
  
    return (
<Card className={cn('rounded-lg', className)}>
<CardHeader className="pb-2">
        <CardTitle className={`flex justify-between items-center gap-3 rounded-lg text-sm py-2 ${className?.includes('border-red') ? 'text-red-600' : ''}`}>
  {title}
  {icon && <span className="flex-shrink-0">{icon}</span>}
</CardTitle>

        </CardHeader>
        <CardContent >
          {isLoading ? (
            <Skeleton className="h-8 w-3/4" />
          ) : (
            <div className="flex items-center gap-2 ">
              <span className=" text-2xl font-bold">{formattedValue()}</span>
              {isPositive !== undefined && (
                <span className={`text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                  {isPositive ? '↑' : '↓'}
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
      

    );
  };