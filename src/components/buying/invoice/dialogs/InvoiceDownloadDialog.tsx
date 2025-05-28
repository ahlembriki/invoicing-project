import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Spinner } from '@/components/common';
import { Label } from '@/components/ui/label';
import { File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle
} from '@/components/ui/drawer';

interface InvoiceDownloadDialogProps {
  className?: string;
  id: number;
  open: boolean;
  downloadInvoice: (template: string) => void;
  isDownloadPending: boolean;
  onClose: () => void;
}

export const InvoiceDownloadDialog: React.FC<InvoiceDownloadDialogProps> = ({
  className,
  id,
  open,
  downloadInvoice,
  isDownloadPending,
  onClose
}) => {
  const { t: tCommon } = useTranslation('common');
  const isDesktop = useMediaQuery('(min-width: 1500px)');
  const { t: tInvoicing } = useTranslation('invoicing');

  const body = (
    <div className={cn(className, 'grid grid-cols-2 gap-4')}>
      <div
        className="flex gap-2 items-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-500 rounded-lg p-4"
        onClick={() => downloadInvoice('template1')}>
        <File />
        <Label>{tInvoicing('invoice.dialogs.download_dialog.template', { number: 1 })}</Label>
        <Spinner className="ml-2" size={'small'} show={isDownloadPending} />
      </div>

      <div
        className="flex gap-2 items-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-500 rounded-lg p-4"
        onClick={() => downloadInvoice('template2')}>
        <File />
        <Label>{tInvoicing('invoice.dialogs.download_dialog.template', { number: 2 })}</Label>
        <Spinner className="ml-2" size={'small'} show={isDownloadPending} />
      </div>

      <div
        className="flex gap-2 items-center cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-500 rounded-lg p-4"
        onClick={() => downloadInvoice('template3')}>
        <File />
        <Label>{tInvoicing('invoice.dialogs.download_dialog.template', { number: 3 })}</Label>
        <Spinner className="ml-2" size={'small'} show={isDownloadPending} />
      </div>
    </div>
  );

  if (isDesktop)
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className={cn('max-w-[30vw] p-8', className)}>
          <DialogHeader>
            <DialogTitle>{tInvoicing('invoice.dialogs.download_dialog.title')}</DialogTitle>
            <DialogDescription>{tInvoicing('invoice.dialogs.download_dialog.description')}</DialogDescription>
          </DialogHeader>
          <div>{body}</div>
        </DialogContent>
      </Dialog>
    );

  return (
    <Drawer open={open} onClose={onClose}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>{tInvoicing('invoice.dialogs.download_dialog.title')}</DrawerTitle>
          <DrawerDescription>{tInvoicing('invoice.dialogs.download_dialog.description')}</DrawerDescription>
        </DrawerHeader>
        <div>{body}</div>
        <DrawerFooter className="pt-2">
          <Button variant="outline" onClick={onClose}>
            {tCommon('commands.cancel')}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};
