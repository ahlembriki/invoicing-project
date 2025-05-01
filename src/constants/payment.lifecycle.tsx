import { Archive, Copy, FilePlus, Printer, Save, Send, Settings2, Trash, X } from 'lucide-react';

export interface PaymentLifecycle {
  label: string;
  variant: 'default' | 'outline';
  icon: React.ReactNode;
  when: { membership: 'IN' | 'OUT' };
}

export const PAYMENT_LIFECYCLE_ACTIONS: Record<string, PaymentLifecycle> = {
  save: {
    label: 'commands.save',
    variant: 'default',
    icon: <Save className="h-5 w-5" />,
    when: {
      membership: 'OUT',
    }
  },
  download: {
    label: 'commands.download',
    variant: 'default',
    icon: <Printer className="h-5 w-5" />,
    when: {
      membership: 'OUT',
    }
  },
  delete: {
    label: 'commands.delete',
    variant: 'default',
    icon: <Trash className="h-5 w-5" />,
    when: {
      membership: 'OUT',
    }
  },
  archive: {
    label: 'commands.archive',
    variant: 'outline',
    icon: <Archive className="h-5 w-5" />,
    when: {  membership: 'OUT' }
  },
  reset: {
    label: 'commands.initialize',
    variant: 'outline',
    icon: <X className="h-5 w-5" />,
    when: {
      membership: 'OUT',
    }
  },
  modify: {
    label: 'commands.modify',
    variant: 'default',
    icon: <Settings2 className="h-5 w-5 " />,
    when: {
      membership: 'IN',
    }
  },
};
