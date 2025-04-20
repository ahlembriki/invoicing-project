import React from 'react';
import { api } from '@/api';
import { useQuery } from '@tanstack/react-query';

const useBuyingPayment = (id: number, enabled: boolean = true) => {
  const { isPending: isFetchPaymentPending, data: paymentResp } = useQuery({
    queryKey: [`payment-${id}`],
    queryFn: () => api.buyingPayment.findOne(id),
    enabled: !!id && enabled
  });

  const payment = React.useMemo(() => {
    if (!paymentResp) return null;
    return paymentResp;
  }, [paymentResp]);

  return {
    payment,
    isFetchPaymentPending
  };
};

export default useBuyingPayment;
