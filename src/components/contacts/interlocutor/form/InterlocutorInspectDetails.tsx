import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User } from 'lucide-react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectShimmer,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SOCIAL_TITLE } from '@/api';
import { Input } from '@/components/ui/input';
import { useTranslation } from 'react-i18next';
import { PhoneInput } from '@/components/ui/phone-input';
import { useInterlocutorManager } from '../hooks/useInterlocutorManager';
import { cn } from '@/lib/utils';
import { UneditableInput } from '@/components/ui/uneditable/uneditable-input';
import useInterlocutor from '@/hooks/content/useInterlocutor';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { useRouter } from 'next/router';

interface InterlocutorInspectDetailsProps {
  className?: string;
  loading?: boolean;
  interlocutorId: number;
}

export const InterlocutorInspectDetails: React.FC<InterlocutorInspectDetailsProps> = ({
  className,
  loading,
  interlocutorId,
}) => {
  const { t: tContact } = useTranslation('contacts');
    const { t: tCommon } = useTranslation('common');
  
  const router = useRouter();

  const {interlocutor,isFetchInterlocutorPending} = useInterlocutor(interlocutorId) ;

  //set page title in the breadcrumb
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    if (interlocutorId)
      setRoutes(
 [
          { title: tCommon('menu.contacts') },
          { title: tContact('interlocutor.plural'), href: '/contacts/interlocutors' },
          {
            title: `${tContact('interlocutor.singular')} N°${interlocutorId}`,
          },
          { title: tContact('firm.detailmenu.general-details') }

        ]
      );
  }, [router.locale, interlocutorId]);
    return (
    <Card className='p-5 mt-10 mr-10'>
      <CardContent className={cn('flex flex-col gap-2', className)}>
      <div>
      {/* title */}
      <div>
        <Label>{tContact('interlocutor.attributes.title')}</Label>
          
            <UneditableInput value={interlocutor?.title} />

      </div>
      {/* name */}
      <div>
        <Label>{tContact('interlocutor.attributes.name')}</Label>
          <UneditableInput value={interlocutor?.name} />
      </div>
      {/* surname */}
      <div>
        <Label>{tContact('interlocutor.attributes.surname')}</Label>
        
          <UneditableInput value={interlocutor?.surname} />
      </div>
      {/* email */}
      <div>
        <div className="mx-1 w-full">
          <Label>{tContact('interlocutor.attributes.email')}</Label>
        
            <UneditableInput value={interlocutor?.email} />
        </div>
      </div>
      {/* phone */}
      <div>
        <div className="mx-1 w-full">
          <Label>{tContact('interlocutor.attributes.phone')}</Label>
          <PhoneInput
            disabled={true}
            isPending={loading || false}
            type="tel"
            defaultCountry="TN"
            className="mt-1"
            placeholder="Ex. +216 72 398 389"
            value={interlocutor?.phone}
          />
        </div>
      </div>
    </div>
      </CardContent>
    </Card>

  );
};
