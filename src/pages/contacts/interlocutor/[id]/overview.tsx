import React from 'react';
import { useRouter } from 'next/router';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { ComingSoon } from '@/components/common';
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
          { title: tContact('interlocutor.detailmenu.overview'),}
        ]);
      }, [router.locale,id]);
  
      

  return (
    <InterlocutorDetails interlocutorId={id}>
<ComingSoon />
      </InterlocutorDetails>
  );
}
