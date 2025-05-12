import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Info, Hourglass, File, FileText, Wallet, Users, Landmark, Building } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Separator } from '@/components/ui/separator';
import SidebarNav from '@/components/sidebar-nav';
import { Spinner } from '@/components/common';
import useInterlocutor from '@/hooks/content/useInterlocutor';
import { FirmTypeSwitcher as InterlocutorTypeSwitcher } from '../firm/form/firmType-switcher';

interface InterlocutorDetailsProps {
  className?: string;
  interlocutorId: string;
  active?: string;
  children?: React.ReactNode | ((active: string) => React.ReactNode);
}

export const InterlocutorDetails: React.FC<InterlocutorDetailsProps> = ({ className, interlocutorId, children }) => {
  //translations
  const { t: tContacts } = useTranslation('contacts');

  const { interlocutor, isFetchInterlocutorPending } = useInterlocutor(parseInt(interlocutorId));
    const [active, setActive] = useState("client")

  //menu items
  const sidebarNavItems = [
    {
      title: tContacts('interlocutor.detailmenu.overview'),
      icon: <Info size={18} />,
      href: `/contacts/interlocutor/${interlocutorId}/overview`
    },
    {
      title: tContacts('interlocutor.detailmenu.firms'),
      icon: <Building className="h-5 w-5" />,
      href: `/contacts/interlocutor/${interlocutorId}/firms`
    },
    {
      title: tContacts('interlocutor.detailmenu.quotations'),
      icon: <File size={18} />,
      href: `/contacts/interlocutor/${interlocutorId}/quotations`
    },
    {
      title: tContacts('interlocutor.detailmenu.invoices'),
      icon: <FileText size={18} />,
      href: `/contacts/interlocutor/${interlocutorId}/invoices`
    },
    {
      title: tContacts('interlocutor.detailmenu.chronological'),
      icon: <Hourglass size={18} />,
      href: `/contacts/interlocutor/${interlocutorId}/chronological`
    }
  ];

  return (
    <div className={cn('flex flex-col flex-1 overflow-hidden m-5 lg:mx-10', className)}>
            <div className='flex text-center justify-between'>

      <div className="space-y-0.5 py-5 sm:py-0">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          {tContacts('interlocutor.detailmenu.title', { interlocutorName: interlocutor?.name })}
        </h1>
        <p className="text-muted-foreground">
          {tContacts('interlocutor.detailmenu.description', { interlocutorName: interlocutor?.name })}
        </p>
         </div>
        <InterlocutorTypeSwitcher onChange={setActive} />
      </div>
          <Separator className="my-4 lg:my-6" />
          <div className="flex-1 flex flex-col overflow-hidden md:space-y-2 lg:flex-row lg:space-x-12 ">
            <aside className="flex-1 mb-2">
              <SidebarNav items={sidebarNavItems} />
            </aside>
            <div className="flex flex-col flex-[7] overflow-hidden">
          {!isFetchInterlocutorPending ? (
            typeof children === 'function' ? children(active ?? '') : children
          ) : (
            <Spinner className="h-screen" show={isFetchInterlocutorPending} />
          )}
        </div>
    
          </div>
    </div>
  );
};

