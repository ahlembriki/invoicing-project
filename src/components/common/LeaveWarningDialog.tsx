import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';
import { Spinner } from './Spinner';

interface LeaveWarningDialogProps {
  className?: string;
  open: boolean;
  onConfirmLeave: () => void;
  onCancelLeave: () => void;
  updateType?: 'simple' | 'duplicate' | 'toInvoice'
}

export const LeaveWarningDialog: React.FC<LeaveWarningDialogProps> = ({
  className,
  open,
  onConfirmLeave,
  onCancelLeave,
  updateType = 'simple'
}) => {
  const { t: tCommon } = useTranslation('common');
  const isDesktop = useMediaQuery('(min-width: 1500px)');

  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleConfirm = async () => {
    setIsRedirecting(true);
    try {
      await onConfirmLeave?.();
    } finally {
      setIsRedirecting(false);
    }
  };
  let dialogMessage = ''
  switch (updateType) {
    case 'simple': dialogMessage = tCommon('leave_warning_dialog.leave_confirmation_simple'); break;
    case 'duplicate': dialogMessage = tCommon('leave_warning_dialog.leave_confirmation_duplicate'); break;
    case 'toInvoice': dialogMessage = tCommon('leave_warning_dialog.leave_confirmation_toInvoice'); break;
  }
  const header = (
    <Label className="leading-5">
      {
        dialogMessage
      }
    </Label>
  );
  const footer = (
    <div className="flex gap-2 mt-2 items-center justify-center">
      <Button
        onClick={handleConfirm}
        disabled={isRedirecting}
      >
        {tCommon('leave_warning_dialog.leave')}
        <Spinner show={isRedirecting} />
      </Button>
      <Button className="w-1/2 flex gap-2" variant="secondary" onClick={onCancelLeave}>
        <X />
        {tCommon('leave_warning_dialog.stay')}
      </Button>
    </div>
  );

  if (isDesktop)
    return (
      <Dialog open={open} onOpenChange={onCancelLeave}>
        <DialogContent className={cn('max-w-[30vw] p-8', className)}>
          <DialogHeader>
            <DialogTitle />
            <DialogDescription className="flex gap-2 pt-4 items-center px-2">
              {header}
            </DialogDescription>
          </DialogHeader>
          {footer}
        </DialogContent>
      </Dialog>
    );

  return (
    <Drawer open={open} onClose={onCancelLeave}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle />
          <DrawerDescription className="flex gap-2 pt-4 items-center px-2">
            {header}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="border-t pt-2">{footer}</DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
