import React from 'react';
import { useRouter } from 'next/router';
import { FirmDetails } from '@/components/contacts/firm/FirmDetails';
import { InterlocutorEmbeddedMain } from '@/components/contacts/interlocutor/InterlocutorEmbeddedMain';
import { useTranslation } from 'react-i18next';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { ComingSoon } from '@/components/common';
import { FirmEmbeddedMain } from '@/components/contacts/firm/FirmEmbeddedMain';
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
      <FirmEmbeddedMain interlocutorId={parseInt(id)} routes={routes} />
      </InterlocutorDetails>
    );
}
