import { cn } from '@/lib/utils';

import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { api } from '@/api';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useMutation } from '@tanstack/react-query';
import { ChangePasswordDto } from '@/types/user';
import { Button } from '../ui/button';
import { LanguageSwitcher, Spinner } from "@/components/common";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


import { Eye, EyeOff } from "lucide-react";
import React from "react";

import { useTranslation } from "react-i18next";
import { useRouter } from 'next/router';
import { useAuthStore } from '@/stores/authStore';
import { useBreadcrumb } from '../layout/BreadcrumbContext';
import { AxiosError } from 'axios';
import { getErrorMessage } from '@/utils/errors';
import { chagePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from '@/types/validations/user.validation';
import { ResetPasswordDto } from '@/types';
interface ForgotPasswordComponentProps {
  className?: string;
}

interface FormData {
  email: string;

}

export default function ForgotPasswordComponent({ className }: ForgotPasswordComponentProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      email: "",
    },
  });

  const router = useRouter();
  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([]);
  }, [router.locale]);


  const { mutate: forgotPassword, isPending: isForgotPasswordPending } = useMutation({
    mutationFn: async (data: { email: string }) => {

      await api.auth.forgotpassword(data.email)
      toast(tCommon('auth.forgot_password.success'));
      router.push('/dashboard');
    }
  });


  const onSubmit = (data: FormData) => {
    const result = forgotPasswordSchema.safeParse({
      email: data.email,
    });
    if (!result.success) {
      const errorMessage = Object.values(result.error.flatten().fieldErrors).flat()[0];
      toast.error(tCommon(errorMessage))

    }
    else {
      forgotPassword(
        {
          email: data.email

        }
      );
    }
  };

  const { t: tSettings } = useTranslation("settings");
  const { t: tCommon } = useTranslation("common");






  return (
    <div className={cn(className)}>
      <div className="grid gap-2 text-center">
        <h1 className="text-3xl font-bold">{tCommon('auth.forgot_password.title')}</h1>
        <p className="text-balance text-muted-foreground">
          {tCommon('auth.forgot_password.subtitle')}
        </p>
      </div>
      <div className="grid gap-4 mt-4">
        <form onSubmit={handleSubmit(onSubmit)} >

          <div className="grid gap-2 text-left">
            <Label>{tSettings('users.attributes.email')}</Label>
            <div className="mt-1 relative">
              <Input
                type={'email'}
                placeholder="john@example.com"

                {...register("email")}
              />
            </div>

          </div>
          <Button type="submit" disabled={isForgotPasswordPending} className="mt-4">
            {isForgotPasswordPending ? (<>
              {tCommon('commands.send_link')} <Spinner show={isForgotPasswordPending} />
            </>)
              : (<>{tCommon('commands.send_link')}</>)}
          </Button>
        </form>
      </div>
    </div>




  );
}
