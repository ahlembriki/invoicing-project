import ProtectedRoute from '@/components/common/ProtectedRoute';
import { BuyingDashboard } from '@/components/dashboard/BuyingDashboard';
import { MainDashboard } from '@/components/dashboard/MainDashboard';
import { SellingDashboard } from '@/components/dashboard/SellingDashboard';
import { DashboardSwitcher } from '@/components/dashboard/ui/dashboard-switcher';
import { PERMISSIONS } from '@/types/enums/permissions';
import React, { useState } from 'react';

export default function page() {
  const [active, setActive] = useState("main")

  return(   
    <div className="flex-1 flex flex-col overflow-auto p-5">
     <ProtectedRoute requiredPermissions={[PERMISSIONS.STATS_READ]}>

<div className="flex flex-col gap-4 overflow-hidden">
      <DashboardSwitcher onChange={setActive} />

      {active === "selling" && <SellingDashboard key="selling" className="p-1 " />}
      {active === "main" && <MainDashboard key="main" className="p-1 " />}
      {active === "buying" && <BuyingDashboard key="buying" className="p-1 " />}
    </div>
    </ProtectedRoute>
    </div>
  )
}
