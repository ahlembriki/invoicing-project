import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PaymentMain } from '@/components/selling/payment/PaymentMain';
import { PERMISSIONS } from '@/types/enums/permissions';
import React from 'react';

export default function InvoicesPage() {
  return (
    <div className="flex-1 flex flex-col overflow-auto  no-scrollbar p-8">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_PAYMENT_READ]}>
        <PaymentMain className="p-5 my-10" />
      </ProtectedRoute>    </div>
  );
}
