import React from 'react';
import { useRouter } from 'next/router';
import { FirmDetails } from '@/components/contacts/firm/FirmDetails';
import { PaymentEmbeddedMain as SellingPaymentEmbeddedMain} from '@/components/selling/payment/PaymentEmbeddedMain';
import { PaymentEmbeddedMain as BuyingPaymentEmbeddedMain} from '@/components/buying/payment/PaymentEmbeddedMain';
import { cn } from '@/lib/utils';

import { useTranslation } from 'react-i18next';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Label } from '@/components/ui/label';
import { Package, ShoppingCart } from 'lucide-react';

export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;
  const [openSections, setOpenSections] = React.useState<string[]>([]);

  const { t: tCommon, ready: commonReady } = useTranslation('common');
  const { t: tContact, ready: contactReady } = useTranslation('contacts');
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
      { title: tCommon('submenu.payments') }
    ]);
  }, [router.locale,id]);
    
  const handleAccordionChange = (value: string[]) => {
    // Bloquer l'ouverture si une section est déjà ouverte
    if (value.length > 1) {
      const lastOpened = value.find(v => !openSections.includes(v));
      setOpenSections(lastOpened ? [lastOpened] : []);
    } else {
      setOpenSections(value);
    }
  };

  return (
   <FirmDetails firmId={id} active={openSections[0]}>
     {(active) => (
       <>
         <div className="flex-none">
           <h3 className="text-2xl font-bold text-muted-foreground">{tInvoicing('payment.singular')}</h3>
           <p className="text-lg">{tInvoicing('payment.card_description')}</p>
         </div>
         <Separator className="my-4 flex-none" />
         {active === 'client' && (
           <SellingPaymentEmbeddedMain firmId={parseInt(id)} routes={routes} />
         )}
         {active === 'supplier' && (
           <BuyingPaymentEmbeddedMain firmId={parseInt(id)} routes={routes} />
         )}
       </>
     )}
   </FirmDetails>
  );
}