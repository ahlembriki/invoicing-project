import React from 'react';
import { useRouter } from 'next/router';
import { FirmDetails } from '@/components/contacts/firm/FirmDetails';
import { ComingSoon } from '@/components/common';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { Separator } from '@/components/ui/separator';
import { SupplierDashboard } from '@/components/dashboard/SupplierDashboard';
import { ClientDashboard } from '@/components/dashboard/ClientDashboard';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;


    const [openSections, setOpenSections] = React.useState<string[]>([]);
    
  
    const { t: tCommon } = useTranslation('common');
    const { t: tContact } = useTranslation('contacts');
  
    const { t: tInvoicing } = useTranslation('invoicing');
    
    const routes = [
      { title: tCommon('menu.contacts'), href: '/contacts' },
      { title: tContact('firm.plural'), href: '/contacts/firms' },
      {
        title: `${tContact('firm.singular')} N°${id}`,
        href: '/contacts/firm?id=' + id
      }
    ];
  
      const { setRoutes } = useBreadcrumb();
      React.useEffect(() => {
        setRoutes([
          ...routes,
          { title: tContact('firm.detailmenu.overview') }
        ]);
      }, [router.locale,id]);
        
  
  

  return (
    <FirmDetails firmId={id} active={openSections[0]}>
      {(active) => (
        <>
          {active === 'client' && (
                 <ProtectedRoute requiredPermissions={[PERMISSIONS.STATS_READ, PERMISSIONS.FIRM_READ]}>
            
            <ClientDashboard firmId={parseInt(id)} />
            </ProtectedRoute>
          )}
          {active === 'supplier' && (
         <ProtectedRoute requiredPermissions={[PERMISSIONS.STATS_READ, PERMISSIONS.FIRM_READ]}>
    
            <SupplierDashboard firmId={parseInt(id)} />
            </ProtectedRoute>
          )}
        </>
      )}
    </FirmDetails>
   );
  
}
