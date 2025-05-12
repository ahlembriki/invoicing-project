import React from 'react';
import { InvoiceMain } from '@/components/selling/invoice/InvoiceMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function InvoicesPage() {
  return (
    <div className="flex-1 flex flex-col overflow-auto no-scrollbar p-8">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_INVOICE_READ]}>
        <InvoiceMain className="p-5 my-10" />
      </ProtectedRoute>    
    </div>
  );
}
