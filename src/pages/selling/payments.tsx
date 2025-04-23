import { PaymentMain } from '@/components/selling/payment/PaymentMain';
import React from 'react';

export default function InvoicesPage() {
  return (
    <div className="flex-1 flex flex-col overflow-auto  no-scrollbar p-8">
      <PaymentMain className="p-5 my-10" />
    </div>
  );
}
