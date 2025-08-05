import { cn } from '@/lib/utils';

import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { api } from '@/api';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { ChangePasswordDto } from '@/types/user';
import { Button } from '../ui/button';
import { Spinner } from '@/components/common';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Eye, EyeOff } from 'lucide-react';
import React from 'react';

import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { useAuthStore } from '@/stores/authStore';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import { AxiosError } from 'axios';
import { getErrorMessage } from '@/utils/errors';
import { chagePasswordSchema } from '@/types/validations/user.validation';
interface ChangePasswordComponentProps {
  className?: string;
}

interface FormData {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export default function ChangePasswordComponent({ className }: ChangePasswordComponentProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors }
  } = useForm<FormData>({
    defaultValues: {
      currentPassword: '',
      password: '',
      confirmPassword: ''
    }
  });

  const router = useRouter();
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([]);
  }, [router.locale]);
  const { setRequirePasswordChange } = useAuthStore();

  const { mutate: changePassword, isPending: isChangePasswordPending } = useMutation({
    mutationFn: async (data: { changePassword: ChangePasswordDto }) =>
      api.user.changePassword(data.changePassword),
    onSuccess: () => {
      toast.success(tSettings('users.actions.action_change_password_success'));
      setRequirePasswordChange(false);
      router.push('/dashboard');
    },
    onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'settings',
          fallbackKey: 'users.actions.action_change_password_failure',
          t: tSettings
        })
      );
    }
  });

  const onSubmit = (data: FormData) => {
    const result = chagePasswordSchema.safeParse({
      currentPassword: data.currentPassword,
      newPassword: data.password,
      confirmPassword: data.confirmPassword
    });
    if (!result.success) {
      const errorMessage = Object.values(result.error.flatten().fieldErrors).flat()[0];
      toast.error(tCommon(errorMessage));
    } else {
      changePassword({
        changePassword: {
          currentPassword: data.currentPassword,
          newPassword: data.password
        }
      });
    }
  };

  const { t: tSettings } = useTranslation('settings');
  const { t: tCommon } = useTranslation('common');

  const [showPassword, setShowPassword] = React.useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  return (
    <div
      className={cn('min-h-screen flex items-center justify-center bg-background px-4', className)}>
      <Card className="w-full max-w-xl shadow-2xl border rounded-2xl p-6">
        <CardHeader className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            {tCommon('change_password.title')}
          </h1>
          <p className="text-sm text-muted-foreground">{tCommon('change_password.description')}</p>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="min-w-[300px] max-h-[500px] my-auto overflow-auto no-scrollbar w-30vw flex flex-col gap-6 p-4">
            <Label>{tSettings('users.attributes.current_password')}</Label>
            <div className="mt-1 relative">
              <Input
                type={showCurrentPassword ? 'text' : 'password'}
                className="pr-10"
                {...register('currentPassword')}
              />
              <Button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                variant={'link'}
                className="absolute inset-y-0 right-0 flex items-center pr-3">
                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>

            <Label>{tSettings('users.attributes.password')}</Label>
            <div className="mt-1 relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                className="pr-10"
                {...register('password')}
              />
              <Button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                variant={'link'}
                className="absolute inset-y-0 right-0 flex items-center pr-3">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>

            <Label>{tSettings('users.attributes.confirm_password')}</Label>
            <div className="mt-1 relative">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                className="pr-10"
                {...register('confirmPassword')}
              />
              <Button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                variant={'link'}
                className="absolute inset-y-0 right-0 flex items-center pr-3">
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>

            <Button type="submit" disabled={isChangePasswordPending} className="mt-4">
              {isChangePasswordPending ? (
                <>
                  {tCommon('commands.save')} <Spinner show={isChangePasswordPending} />
                </>
              ) : (
                <>{tCommon('commands.save')}</>
              )}
            </Button>
          </form>{' '}
        </CardContent>
      </Card>
    </div>
  );
}
