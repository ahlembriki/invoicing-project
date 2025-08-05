import { cn } from '@/lib/utils';

import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { api } from '@/api';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { Button } from '../ui/button';
import { LanguageSwitcher, Spinner } from '@/components/common';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Eye, EyeOff } from 'lucide-react';
import React from 'react';

import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import { AxiosError } from 'axios';
import { getErrorMessage } from '@/utils/errors';
import { chagePasswordSchema, resetPasswordSchema } from '@/types/validations/user.validation';
import { ResetPasswordDto } from '@/types';
import { useTheme } from 'next-themes';
interface ResetPasswordComponentProps {
  className?: string;
  token: string;
}

interface FormData {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export default function ResetPasswordComponent({ className, token }: ResetPasswordComponentProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors }
  } = useForm<FormData>({
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  });

  const router = useRouter();
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([]);
  }, [router.locale]);

  const { mutate: resetPassword, isPending: isResetPasswordPending } = useMutation({
    mutationFn: async (data: { resetPasswordDto: ResetPasswordDto }) =>
      api.auth.resetpassword(data.resetPasswordDto),
    onSuccess: () => {
      toast.success(tSettings('auth.reset_password.success'));
      router.push('/dashboard');
    },
    onError: (error: AxiosError<any>) => {
      toast.error(
        getErrorMessage({
          error,
          namespace: 'settings',
          fallbackKey: 'auth.reset_password_.failure',
          t: tSettings
        })
      );
    }
  });

  const onSubmit = (data: FormData) => {
    const result = resetPasswordSchema.safeParse({
      newPassword: data.password,
      confirmPassword: data.confirmPassword
    });
    if (!result.success) {
      const errorMessage = Object.values(result.error.flatten().fieldErrors).flat()[0];
      toast.error(tCommon(errorMessage));
    } else {
      resetPassword({
        resetPasswordDto: {
          token,
          password: data.password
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
      className={cn(
        'min-h-screen flex items-center justify-center bg-transparent px-4',
        className
      )}>
      <Card
        className="w-full xl:min-w-[540px] max-w-xl shadow-2xl border rounded-2xl p-6
       bg-white/20 dark:bg-white/30 backdrop-blur-md text-slate-50
       border-slate-200 dark:text-slate-50 dark:border-slate-200">
        <div className=" w-fit my-5">
          <LanguageSwitcher size="min" />
        </div>{' '}
        <CardHeader className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            {tCommon('auth.reset_password.title')}
          </h1>
          <p className="text-sm text-muted-foreground">
            {tCommon('auth.reset_password.description')}
          </p>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="min-w-[300px] max-h-[500px] my-auto overflow-auto no-scrollbar w-30vw flex flex-col gap-6 p-4">
            <Label>{tSettings('users.attributes.password')}</Label>
            <div className="mt-1 relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                className="pr-10  bg-white/0 dark:bg-white/0 backdrop-blur-md"
                {...register('password')}
              />
              <Button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                variant={'link'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-50 dark:text-slate-50">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>

            <Label>{tSettings('users.attributes.confirm_password')}</Label>
            <div className="mt-1 relative">
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                className="pr-10  bg-white/0 dark:bg-white/0 backdrop-blur-md"
                {...register('confirmPassword')}
              />
              <Button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                variant={'link'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-50 dark:text-slate-50">
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>

            <Button
              type="submit"
              disabled={isResetPasswordPending}
              className="mt-4 
            dark:bg-gray-50 dark:text-slate-900 dark:hover:bg-slate-50/90
            bg-gray-50 text-slate-900 hover:bg-slate-50/90
            ">
              {isResetPasswordPending ? (
                <>
                  {tCommon('commands.save')} <Spinner show={isResetPasswordPending} />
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
