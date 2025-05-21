import React from 'react';
import { useRouter } from 'next/router';
import { InterlocutorDetails } from '@/components/contacts/interlocutor/InterlocutorDetails';
import { InvoiceEmbeddedMain } from '@/components/selling/invoice/InvoiceEmbeddedMain';
import { useTranslation } from 'react-i18next';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Package, ShoppingCart } from 'lucide-react';


import { InvoiceEmbeddedMain as SellingInvoiceEmbeddedMain} from '@/components/selling/invoice/InvoiceEmbeddedMain';
import { InvoiceEmbeddedMain as BuyingInvoiceEmbeddedMain} from '@/components/buying/invoice/InvoiceEmbeddedMain';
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
    {
      title: `${tContact('interlocutor.singular')} N°${id}`,
      href: '/contacts/interlocutor?id=' + id
    }
  ];

    const { setRoutes } = useBreadcrumb();
    React.useEffect(() => {
      setRoutes([
        ...routes,
        { title: tCommon('submenu.invoices') }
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
     <InterlocutorDetails interlocutorId={id} active={openSections[0]}>
          {(active) => (
            <>

              {active === 'client' && (
                <ProtectedRoute requiredPermissions={[PERMISSIONS.SELLING_INVOICE_READ, PERMISSIONS.INTERLOCUTOR_READ]}>
                  <SellingInvoiceEmbeddedMain interlocutorId={parseInt(id)} routes={routes} />
                </ProtectedRoute>
              )}
              {active === 'supplier' && (
                <ProtectedRoute requiredPermissions={[PERMISSIONS.BUYING_INVOICE_READ, PERMISSIONS.INTERLOCUTOR_READ]}>
                  <BuyingInvoiceEmbeddedMain interlocutorId={parseInt(id)} routes={routes} />
                </ProtectedRoute>
              )}
            </>
          )}
        </InterlocutorDetails>
 

  );
}
