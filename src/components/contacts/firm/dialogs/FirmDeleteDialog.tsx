import React from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogHeader } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/common';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useMediaQuery } from '@/hooks/other/useMediaQuery';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader
} from '@/components/ui/drawer';
import { getErrorMessage } from '@/utils/errors';
import { toast } from 'sonner';

interface FirmDeleteDialogProps {
  className?: string;
  label?: string;
  open: boolean;
  password: string;
  setPassword: (password: string) => void;
  deleteFirm: (password: string) => Promise<void>;
  isDeletionPending?: boolean;
  onClose: () => void;
}

export const FirmDeleteDialog: React.FC<FirmDeleteDialogProps> = ({
  className,
  label,
  open,
  password,
  setPassword,
  deleteFirm,
  isDeletionPending,
  onClose
}) => {
  const { t: tCommon } = useTranslation('common');
  const [error, setError] = React.useState('');
  const isDesktop = useMediaQuery('(min-width: 1500px)');

  const handleDelete = async () => {
    if (!password) {
      setError(tCommon('delete.error.password_required'));
      return;
    }
    
    try {
      await deleteFirm(password);
      setPassword('');
      setError('');
    } catch (err) {
      if (err instanceof Error) {
        toast.error(getErrorMessage('auth', err, tCommon('delete.error.invalid_password')));
      } else {
        toast.error(tCommon('delete.error.unknown'));
      }
    }
    
  };

  const header = (
    <div className="space-y-4">
      <Label className="leading-5">
        {tCommon('delete.confirm_delete')} <span className="font-semibold">{label}</span> ?
        <div className="mt-2 text-red-500 text-sm">
          {tCommon('delete.irreversible_action_warning')}
        </div>
      </Label>
      <div className="space-y-2">
        <Input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
          placeholder={tCommon('delete.delete.password')}
          className={error ? 'border-red-500' : ''}
          autoComplete="current-password"
        />
        {error && <div className="text-red-500 text-sm">{error}</div>}
      </div>
    </div>
  );

  const footer = (
    <div className="flex gap-2 mt-2 items-center justify-center">
      <Button
        className="w-1/2 flex gap-2"
        onClick={handleDelete}
        disabled={!password || isDeletionPending}
      >
        <Check />
        {tCommon('commands.delete')}
        <Spinner show={isDeletionPending} />
      </Button>
      <Button
        className="w-1/2 flex gap-2"
        variant="secondary"
        onClick={() => {
          setPassword('');
          setError('');
          onClose();
        }}
      >
        <X />
        {tCommon('delete.cancel')}
      </Button>
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className={cn('max-w-[25vw] p-8', className)}>
          <DialogHeader>
            <DialogDescription className="flex gap-2 pt-4 items-center px-2">
              {header}
            </DialogDescription>
          </DialogHeader>
          {footer}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onClose={onClose}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerDescription className="flex gap-2 pt-4 items-center px-2">
            {header}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter className="border-t pt-2">{footer}</DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};