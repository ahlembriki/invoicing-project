import React from 'react';
import {InvoiceMain} from '@/components/buying/TaxWithholding/TaxWithholdingMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <div className="flex-1 flex flex-col overflow-auto  no-scrollbar p-8">
      <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_INVOICE_READ,PERMISSIONS.TAX_WITHHOLDING_READ]}>
        <InvoiceMain className="p-5 my-10" />
      </ProtectedRoute>
    </div>
  );
}
