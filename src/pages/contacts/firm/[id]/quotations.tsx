import React from 'react';
import { FirmDetails } from '@/components/contacts/firm/FirmDetails';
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

export default function Page() {
  const router = useRouter();
  const id = router.query.id as string;
  const [openSections, setOpenSections] = React.useState<string[]>([]);

  const { t: tCommon } = useTranslation('common');
  const { t: tContact } = useTranslation('contacts');
  const { t: tInvoicing } = useTranslation('invoicing');

  const routes = [
    { title: tCommon('menu.contacts'), href: '/contacts' },
    { title: tContact('firm.plural'), href: '/contacts/firms' },
    { title: `${tContact('firm.singular')} N°${id}`, href: `/contacts/firm?id=${id}` }
  ];

  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([
      ...routes,
      { title: tCommon('submenu.quotations') }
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
        <h3 className="text-2xl font-bold text-muted-foreground">{tInvoicing('quotation.singular')}</h3>
        <p className="text-lg">{tInvoicing('quotation.card_description')}</p>
      </div>
      <Separator className="my-4 flex-none" />
      {active === 'client' && (
        <SellingQuotationEmbeddedMain firmId={parseInt(id)} routes={routes} />
      )}
      {active === 'supplier' && (
        <BuyingQuotationEmbeddedMain firmId={parseInt(id)} routes={routes} />
      )}
    </>
  )}
</FirmDetails>

  );
}