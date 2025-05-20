'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/hooks/content/useCurrentUser';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { User } from '@/types/user';
import { ProfileEditForm } from './ProfileEditForm';
import { Mail,LucideUser2, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProfileChangePassword } from './ProfileChangePassword';

interface RelatedElements {
  quotations?: number;
  invoices?: number;
  payments?: number;
}

interface ProfileGeneralInformationProps {
  className?: string;
  currentUser:User;
  profilePicture:File|null;
  isFetchCurrentUserPending:boolean;
  isFetchProfilePicturePending:boolean;

  refetchCurrentUser: () => void;
  refetchProfilePicture: () => void;
  relatedElements?:RelatedElements;
  edit?:boolean
}
export const ProfileGeneralInformation = ({
  className,
  currentUser,
  profilePicture,
  isFetchCurrentUserPending,
  isFetchProfilePicturePending,
  refetchCurrentUser,
  refetchProfilePicture,
  relatedElements,
  edit

}: ProfileGeneralInformationProps) => {
  
    const { t: tInvoicing } = useTranslation('invoicing');
        const { t: tSettings } = useTranslation('settings');
  
  const dateOfBirth =currentUser.dateOfBirth &&  new Date(currentUser.dateOfBirth)

  return (
    <Card className={cn(className,"flex flex-col  gap-5 w-full")}>   
    <CardHeader className="flex flex-row items-center justify-between p-0">
      {
        !edit && 
        <div className={currentUser.isActive ? "bg-green-500 w-fit rounded-md px-2 py-1 text-sm" : "bg-red-500 w-fit rounded-md px-2 py-1 text-sm"}>
          {currentUser.isActive ? "Active" : "Inactive"}
        </div>
      }


{
  edit && 

<Accordion type="multiple" className={cn(className )}>
      <AccordionItem value="item-1">
      <Button variant="outline">
        <AccordionTrigger>
          <div className="flex  justify-center items-center">
          {tSettings('profile.buttons.settings')}
          </div>
        </AccordionTrigger>
        </Button>
        <AccordionContent className="flex flex-col w-fit p-2">
          
<Dialog>
  <DialogTrigger asChild >
    <Button variant="outline" className='my-1'>{tSettings('profile.buttons.edit')}</Button>
  </DialogTrigger>
  <DialogContent >
    <DialogHeader>
      <DialogTitle>
        {tSettings('profile.buttons.edit')}
      </DialogTitle>
    </DialogHeader>
    <ProfileEditForm 
      currentUser={currentUser} 
      profilePicture={profilePicture}
      refetchCurrentUser={refetchCurrentUser}
      refetchProfilePicture={refetchProfilePicture}
    />
  </DialogContent>
</Dialog>
<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline" className='my-1'>{tSettings('profile.buttons.change_password')}</Button>
  </DialogTrigger>
  <DialogContent >
    <DialogHeader>
      <DialogTitle>{tSettings('profile.buttons.change_password')}</DialogTitle>
    </DialogHeader>
<ProfileChangePassword 
userId={currentUser.id}
/>
  </DialogContent>
</Dialog>
        </AccordionContent>
      </AccordionItem>
      </Accordion>


}



</CardHeader>
      <CardContent className="flex flex-col items-center gap-4 w-full">
      {isFetchProfilePicturePending ? (
          <Skeleton className="h-20 w-20 rounded-full" />
        ) : (
          <Avatar className="w-20 h-20">

          {profilePicture instanceof File ? (
            <AvatarImage
              src={URL.createObjectURL(profilePicture)}
              alt={tSettings('profile.buttons.profileAlt')}
            />
          ) : (
            <AvatarImage
              src={typeof profilePicture === 'string' ? profilePicture : `/default-user.png`}
              alt={tSettings('profile.buttons.profileAlt')}
            />
          )}
          <AvatarFallback>
            {currentUser.username}
          </AvatarFallback>
        </Avatar>
        )}
        <div className="text-center w-full">
          <h2 className="text-xl font-semibold">
            {currentUser.username}
          </h2>
          <p className="text-gray-500 text-sm">{currentUser.role?.label}</p>

          {relatedElements && (
 <div className="my-10 mx-auto flex flex-wrap justify-center border w-full rounded-lg overflow-hidden divide-y sm:divide-y-0 sm:divide-x">
 <div className="px-7 py-4 text-center flex-1 min-w-[120px]">
   <div className="font-semibold text-xl">{relatedElements.quotations}</div>
   <div className="text-sm text-muted-foreground">{tInvoicing('quotation.plural')}</div>
 </div>
 <div className="px-7 py-4 text-center flex-1 min-w-[120px]">
   <div className="font-semibold text-xl">{relatedElements.invoices}</div>
   <div className="text-sm text-muted-foreground">{tInvoicing('invoice.plural')}</div>
 </div>
 <div className="px-7 py-4 text-center flex-1 min-w-[120px]">
   <div className="font-semibold text-xl">{relatedElements.payments}</div>
   <div className="text-sm text-muted-foreground">{tInvoicing('payment.plural')}</div>
 </div>
</div>


)}

          {/* Contact Information */}
          <div className="space-y-2 text-left mt-4">

            <div className="flex w-fit items-center gap-2 justify-between ">
              <LucideUser2 size={15} className='flex-shrink-0'/>
              {currentUser.firstName} {currentUser.lastName}
            </div>

            <div className="flex w-fit items-center gap-2 justify-between ">
            <Calendar size={15} className='flex-shrink-0'/>

                {dateOfBirth?.toLocaleString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>


            <div className="flex w-fit items-center gap-2 justify-between ">
                <Mail size={15} className='flex-shrink-0'/>
                {currentUser.email || `${tSettings('profile.email_placeholder')}`               }
            </div>

 
          

          </div>
        </div>
      </CardContent>
    </Card>
  );
};
