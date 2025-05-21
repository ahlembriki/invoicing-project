import React from 'react';
import { InvoiceMain } from '@/components/buying/invoice/InvoiceMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function BuyingInvoicesPage() {
  return (
    <div className="flex-1 flex flex-col overflow-auto  no-scrollbar p-8">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_INVOICE_READ]}>
        <InvoiceMain className="p-5 my-10" />
      </ProtectedRoute>
    </div>
  );
}