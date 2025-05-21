import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { CircleUser, LogOut, Settings, User, UserCog } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/router';
import { api } from '@/api';
import { useTranslation } from 'react-i18next';

interface UserDropdownProps {
  className?: string;
}

export const UserDropdown = ({ className }: UserDropdownProps) => {
  const router = useRouter();
  const { t } = useTranslation('common');
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" className={cn('rounded-full', className)}>
          <CircleUser className="h-7 w-7" />
          <span className="sr-only">Toggle user menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center">
      <DropdownMenuItem 
      className="flex items-center gap-2"
      onClick={() => {
        router.push('/settings/account/profile');
      }
      }>
          <User className="h-5 w-5" />
          {t('settings.account.my_profile')}
        </DropdownMenuItem>
       {/*
       <DropdownMenuSeparator />
        <DropdownMenuItem 
        className="flex items-center gap-2"
        >
          <Settings className="h-5 w-5" />
          {t('menu.settings')}
        </DropdownMenuItem>
       */} 
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="flex items-center gap-2"
          onClick={() => {
            api.auth.logout();
            router.reload();
          }}>
          <LogOut className="h-5 w-5" />
          {t('commands.logout')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
