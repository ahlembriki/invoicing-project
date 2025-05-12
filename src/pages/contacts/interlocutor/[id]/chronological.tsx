import React from 'react';
import { ComingSoon, Page404 } from '@/components/common';
import { useRouter } from 'next/router';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { LoggerMain } from '@/components/administrative-tools/Logger/LoggerMain';
import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';

export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;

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
        { title: tContact('interlocutor.detailmenu.chronological'),}
      ]);
    }, [router.locale,id]);

    
  return (
    <InterlocutorDetails interlocutorId={id}>
    {/** 
     
         <ProtectedRoute requiredPermissions={[PERMISSIONS.LOGGS_READ, PERMISSIONS.INTERLOCUTOR_READ]}>
     <LoggerMain interlocutorId={id} /> 
          </ProtectedRoute>
      
     
     */}  
<ComingSoon />
    </InterlocutorDetails>
  );
}
