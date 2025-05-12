import React from 'react';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { QuotationEmbeddedMain as SellingQuotationEmbeddedMain} from '@/components/selling/quotation/QuotationEmbeddedMain';
import { QuotationEmbeddedMain as BuyingQuotationEmbeddedMain} from '@/components/buying/quotation/QuotationEmbeddedMain';
import { useTranslation } from 'react-i18next';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/router';
import { Package, ShoppingCart } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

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
    { title: `${tContact('interlocutor.singular')} N°${id}`, href: `/contacts/interlocutor?id=${id}` }
  ];

  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([
      ...routes,
      { title: tCommon('submenu.quotations') }
    ]);
  }, [router.locale,id]);
    
  const handleAccordionChange = (value: string[]) => {
    // Bloquer l'ouverture si une section est déjà ouvertecd
    if (value.length > 1) {
      const lastOpened = value.find(v => !openSections.includes(v));
      setOpenSections(lastOpened ? [lastOpened] : []);
    } else {
      setOpenSections(value);
    }
  };

  return (    
     <InterlocutorDetails interlocutorId={id} active={openSections[0]}>
            {(active) => (
              <>
                {active === 'client' && (
                  <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_QUOTATION_READ, PERMISSIONS.INTERLOCUTOR_READ]}>
                    <SellingQuotationEmbeddedMain interlocutorId={parseInt(id)} routes={routes} />
                  </ProtectedRoute>
                )}
                {active === 'supplier' && (
                  <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_QUOTATION_READ, PERMISSIONS.INTERLOCUTOR_READ]}>
                    <BuyingQuotationEmbeddedMain interlocutorId={parseInt(id)} routes={routes} />
                  </ProtectedRoute>
                )}
              </>
            )}
          </InterlocutorDetails>
   
  );
}