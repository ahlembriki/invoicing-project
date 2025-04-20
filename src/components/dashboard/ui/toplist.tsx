import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Skeleton } from '../../ui/skeleton';
import { Currency } from '@/types';
import { useTranslation } from 'react-i18next';
import router from "next/router";

interface TopListProps {
  title: string;
  items?: Array<{id:number; name: string; amount: number }>;
  isLoading: boolean;
  maxItems?: number;
  currency?:Currency
  use:'firm'| 'interlocutor'
}

export const TopList: React.FC<TopListProps> = ({ 
  title, 
  items, 
  isLoading,
  maxItems = 5 ,
  currency,
  use
}) => {
  // Fonction de formatage réutilisable
  const formatCurrency = (value: number) => {
    return `${value.toFixed(currency?.digitAfterComma)} ${currency?.symbol}`;

  };
      const { t: tInvoicing } = useTranslation('invoicing');

      const handleClick=(index:number)=>{
        router.push(`contacts/${use}/${index}/overview/`);

    }
  
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: maxItems }).map((_, i) => (
              <Skeleton key={`skeleton-${i}`} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div 
          className="space-y-3 p-2  text-sm  rounded-md transition-colors  dark:bg-slate-950 hover:bg-slate-200 dark:hover:bg-slate-700 "          >
            {items?.slice(0, maxItems).map((item) => (
              <div 
                key={`${title}-${item.id}`} 
                className="flex justify-between items-center py-2"
                onClick={()=>handleClick(item.id)}
              >
                <span className="font-medium text-sm truncate max-w-[180px]">
                  {item.name}
                </span>
                <span className="font-semibold text-sm">
                  {formatCurrency(item.amount)}
                </span>

              </div>
            ))}
            
            {items?.length === 0 && (
              <div className="text-center text-sm text-muted-foreground py-4">
                {tInvoicing('no_data_found')}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};