import React from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { FirmEmbeddedMain } from '@/components/contacts/firm/FirmEmbeddedMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';
export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;

  const { t: tCommon } = useTranslation('common');
  const { t: tContact } = useTranslation('contacts');

  const routes = [
    { title: tCommon('menu.contacts'), href: '/contacts' },
    { title: tContact('interlocutor.plural'), href: '/contacts/interlocutor' },
    {
      title: `${tContact('interlocutor.singular')} N°${id}`,
      href: '/contacts/interlocutor?id=' + id
    }
  ];

  return ( 
      <InterlocutorDetails interlocutorId={id}>
             <ProtectedRoute requiredPermissions={[PERMISSIONS.INTERLOCUTOR_READ, PERMISSIONS.FIRM_READ]}>
        
      <FirmEmbeddedMain interlocutorId={parseInt(id)} routes={routes} />
      </ProtectedRoute>
      </InterlocutorDetails>
    );
}
