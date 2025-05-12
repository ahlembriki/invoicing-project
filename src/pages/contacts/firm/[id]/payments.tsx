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
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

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

          {active === 'client' && (
            <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_PAYMENT_READ, PERMISSIONS.FIRM_READ]}>
              <SellingPaymentEmbeddedMain firmId={parseInt(id)} routes={routes} />
            </ProtectedRoute>
          )}
          {active === 'supplier' && (
            <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_PAYMENT_READ, PERMISSIONS.FIRM_READ]}>
              <BuyingPaymentEmbeddedMain firmId={parseInt(id)} routes={routes} />
            </ProtectedRoute>
          )}
       </>
     )}
   </FirmDetails>
  );
}