import { api } from "@/api";
import { Spinner } from "@/components/common";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { ChangePasswordDto, UpdateUserDto, User } from "@/types/user";
import { chagePasswordSchema, chageProfileSchema } from "@/types/validations/user.validation";
import { getErrorMessage } from "@/utils/errors";
import { Checkbox, CheckedState } from "@radix-ui/react-checkbox";

import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { format } from "date-fns";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/router";
import React from "react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface ProfileChangePasswordProps {
  userId?: number

}

interface FormData {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

export const ProfileChangePassword = ({
  userId,

}: ProfileChangePasswordProps) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      currentPassword: "",
      password: "",
      confirmPassword: "",
    },
  });

  const router = useRouter();
  const { t: tSettings } = useTranslation("settings");
  const { t: tCommon } = useTranslation("common");


  const { mutate: changePassword, isPending: isChangePasswordPending } = useMutation({
    mutationFn: async (data: { changePassword: ChangePasswordDto }) => api.user.changePassword(data.changePassword),
    onSuccess: () => {
      toast.success(tSettings('users.actions.action_change_password_success'));
      router.reload();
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
      confirmPassword:data.confirmPassword
    });
    if (!result.success) {
      const errorMessage = Object.values(result.error.flatten().fieldErrors).flat()[0];
      toast.error(tCommon(errorMessage))

    }
    else {
      changePassword({
        changePassword: {
          currentPassword: data.currentPassword,
          newPassword: data.password,
        }
      });
    }

  };



  const [showPassword, setShowPassword] = React.useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);




  return (
    <form onSubmit={handleSubmit(onSubmit)} className="min-w-[300px] max-h-[500px] my-auto overflow-auto no-scrollbar w-30vw flex flex-col gap-6 p-4">


      <Label>{tSettings('users.attributes.current_password')}</Label>
      <div className="mt-1 relative">
        <Input
          type={showCurrentPassword ? 'text' : 'password'}
          className="pr-10"
          {...register("currentPassword")}
        />
        <Button
          type="button"
          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
          variant={'link'}
          className="absolute inset-y-0 right-0 flex items-center pr-3"
        >
          {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </Button>
      </div>



      <Label>{tSettings('users.attributes.password')}</Label>
      <div className="mt-1 relative">
        <Input
          type={showPassword ? 'text' : 'password'}
          className="pr-10"
          {...register("password")}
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
          {...register("confirmPassword")}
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
        {isChangePasswordPending ? (<>
          {tCommon('commands.save')} <Spinner show={isChangePasswordPending} />
        </>)
          : (<>{tCommon('commands.save')}</>)}
      </Button>
    </form>
  );
};