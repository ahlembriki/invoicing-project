import React from 'react';
import { useRouter } from 'next/router';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { ComingSoon } from '@/components/common';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { Separator } from '@/components/ui/separator';
import { SupplierDashboard } from '@/components/dashboard/SupplierDashboard';
import { ClientDashboard } from '@/components/dashboard/ClientDashboard';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';
import { InterlocutorContactInformation } from '@/components/contacts/interlocutor/form/InterlocutorContactInformation';
import { InterlocutorInspectDetails } from '@/components/contacts/interlocutor/form/InterlocutorInspectDetails';

export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;


    const [openSections, setOpenSections] = React.useState<string[]>([]);
    
  
    const { t: tCommon } = useTranslation('common');
    const { t: tContact } = useTranslation('contacts');
  
    const { t: tInvoicing } = useTranslation('invoicing');
    
    const routes = [
      { title: tCommon('menu.contacts'), href: '/contacts' },
      { title: tContact('interlocutor.plural'), href: '/contacts/interlocutors' },
      {
        title: `${tContact('interlocutor.singular')} N°${id}`,
        href: '/contacts/interlocutor?id=' + id
      }
    ];
  
      const { setRoutes } = useBreadcrumb();
      React.useEffect(() => {
        setRoutes([
          ...routes,
          { title: tContact('firm.detailmenu.general-details') }
        ]);
      }, [router.locale,id]);
        
  
  

  return (
    <InterlocutorDetails interlocutorId={id} active={openSections[0]}>
    <ProtectedRoute requiredPermissions={[PERMISSIONS.FIRM_BANK_ACCOUNT_READ, PERMISSIONS.FIRM_READ]}>
    <InterlocutorInspectDetails interlocutorId={+id}/>
        </ProtectedRoute>
    </InterlocutorDetails>
   );
  
}
