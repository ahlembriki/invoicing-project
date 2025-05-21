import { BUYING_INVOICE_STATUS } from '@/types/invoices/buying-invoice';
import { Archive, Copy, FilePlus, LogOut, Printer, Save, Send, Settings2, Trash, X } from 'lucide-react';

export interface InvoiceLifecycle {
  label: string;
  variant: 'default' | 'outline';
  icon: React.ReactNode;
  when: { set: (BUYING_INVOICE_STATUS | undefined)[]; membership: 'IN' | 'OUT' };
}

export const BUYING_INVOICE_LIFECYCLE_ACTIONS: Record<string, InvoiceLifecycle> = {
  save: {
    label: 'commands.save',
    variant: 'default',
    icon: <Save className="h-5 w-5" />,
    when: {
      membership: 'OUT',
      set: [undefined]
    }
  },
  draft: {
    label: 'commands.draft',
    variant: 'default',

    icon: <Save className="h-5 w-5" />,
    when: { membership: 'IN', set: [undefined] }
  },
  validated: {
    label: 'commands.validate',
    variant: 'default',

    icon: <FilePlus className="h-5 w-5" />,
    when: {
      membership: 'IN',
      set: [undefined, BUYING_INVOICE_STATUS.Draft]
    }
  },
  
  duplicate: {
    label: 'commands.duplicate',
    variant: 'default',
    icon: <Copy className="h-5 w-5" />,
    when: {
      membership: 'OUT',
      set: [undefined]
    }
  },
  download: {
    label: 'commands.download',
    variant: 'default',
    icon: <Printer className="h-5 w-5" />,
    when: {
      membership: 'OUT',
      set: [undefined]
    }
  },
  delete: {
    label: 'commands.delete',
    variant: 'default',
    icon: <Trash className="h-5 w-5" />,
    when: {
      membership: 'IN',
      set: [BUYING_INVOICE_STATUS.Draft,BUYING_INVOICE_STATUS.Validated,BUYING_INVOICE_STATUS.Unpaid,BUYING_INVOICE_STATUS.Expired]
    }
  },
  
  

  archive: {
    label: 'commands.archive',
    variant: 'outline',
    icon: <Archive className="h-5 w-5" />,
    when: { set: [], membership: 'OUT' }
  },
  reset: {
    label: 'commands.initialize',
    variant: 'outline',
    icon: <X className="h-5 w-5" />,
    when: {
      membership: 'OUT',
      set: [undefined]
    }
  },
  exit: {
    label: 'commands.exit',
    variant: 'default',
    icon: <LogOut className="h-5 w-5"/>,
    when: {
      membership: 'OUT',
      set: [undefined]
    }
  },
  modify: {
    label: 'commands.modify',
    variant: 'default',
    icon: <Settings2 className="h-5 w-5 " />,
    when: {
      membership: 'IN',
      set: [BUYING_INVOICE_STATUS.Draft,BUYING_INVOICE_STATUS.Validated]
    }
  },
};
