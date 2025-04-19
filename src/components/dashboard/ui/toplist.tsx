import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Skeleton } from '../../ui/skeleton';
import { Currency } from '@/types';
interface TopListProps {
  title: string;
  items?: Array<{ name: string; amount: number }>;
  isLoading: boolean;
  maxItems?: number;
  currency?:Currency
}

export const TopList: React.FC<TopListProps> = ({ 
  title, 
  items, 
  isLoading,
  maxItems = 5 ,
  currency,
}) => {
  // Fonction de formatage réutilisable
  const formatCurrency = (value: number) => {
    return `${value.toFixed(currency?.digitAfterComma)} ${currency?.symbol}`;

  };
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
          <div className="space-y-3">
            {items?.slice(0, maxItems).map((item, index) => (
              <div 
                key={`${title}-${index}`} 
                className="flex justify-between items-center py-2"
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
                Aucune donnée disponible
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};