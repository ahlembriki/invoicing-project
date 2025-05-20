import { api } from "@/api";
import { Spinner } from "@/components/common";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { UpdateUserDto, User } from "@/types/user";
import { Checkbox, CheckedState } from "@radix-ui/react-checkbox";

import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/router";
import React from "react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface ProfileEditFormProps {
  currentUser: User;
  profilePicture: File | null;
  refetchCurrentUser: () => void;
  refetchProfilePicture: () => void;

}

interface FormData {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;

}

export const ProfileEditForm = ({
  currentUser,
  profilePicture,
  refetchCurrentUser,
  refetchProfilePicture,

}: ProfileEditFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      username: currentUser.username || "",
      firstName: currentUser.firstName || "",
      lastName: currentUser.lastName || "",
      email: currentUser.email || "",
      dateOfBirth: currentUser.dateOfBirth || "",
    },
  });

  const router = useRouter();
  const { t: tSettings } = useTranslation("settings");
  const { t: tCommon } = useTranslation("common");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { mutate: updateUser, isPending: isUpdatePending } = useMutation({
    mutationFn: async (data: { id: number; user: UpdateUserDto; file?: File }) => {
      let pictureId = currentUser.pictureId;

      if (data.file) {
        const uploadResponse = await api.upload.uploadFile(data.file);
        pictureId = uploadResponse.id;
      }

      const updateData: UpdateUserDto = {
        ...data.user,
        pictureId,
        dateOfBirth: data.user.dateOfBirth
          ? new Date(data.user.dateOfBirth).toISOString()
          : undefined,
      };
      if(api.auth.getCurrentUserId()===currentUser.id){
        return api.user.updateMyProfile(updateData);

      }
      else{
        return api.user.update(data.id, updateData);

      }

    },
    onSuccess: () => {
      toast.success("Profil mis à jour avec succès");
      setSelectedFile(null);
      router.reload();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Une erreur est survenue");
    },
  });

  const onSubmit = (data: FormData) => {
    if (!currentUser.id) {
      toast.error("Utilisateur non identifié");
      return;
    }

    updateUser({
      id: currentUser.id,
      user: {
        username: data.username,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        dateOfBirth: data.dateOfBirth,

      },
      file: selectedFile || undefined,
    });
    
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };



  

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="min-w-[300px] max-h-[500px] my-auto overflow-auto no-scrollbar w-30vw flex flex-col gap-6 p-4">
      <div className="flex flex-col items-center gap-6">
        <Avatar className="w-28 h-28">
        {selectedFile ? (
            <AvatarImage src={URL.createObjectURL(selectedFile)} />
          ) : profilePicture ? (
            <AvatarImage src={URL.createObjectURL(profilePicture)} />
          ) : (
            <AvatarFallback>
              {currentUser.username?.charAt(0).toUpperCase()}
            </AvatarFallback>
          )}        </Avatar>

        <Label 
          htmlFor="picture"
          className="text-sm text-blue-600 cursor-pointer hover:underline"
        >
                  {tSettings('profile.buttons.change_profile_picture')}

        </Label>

        <Input 
          id="picture" 
          type="file" 
          className="hidden"
          onChange={handleFileChange}
          accept="image/*"
        />
      </div>

      <div className="flex gap-4 w-full">
        <div className="w-1/2 flex flex-col gap-2">
          <Label htmlFor="firstName">{tSettings('users.attributes.first_name')}</Label>
          <Input 
            id="firstName" 
            {...register('firstName', { required: 'required firstname' })} 
          />
          {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName.message}</p>}
        </div>

        <div className="w-1/2 flex flex-col gap-2">
          <Label htmlFor="lastName">{tSettings('users.attributes.last_name')}</Label>
          <Input 
            id="lastName" 
            {...register('lastName', { required: 'required lastName' })} 
          />
          {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>{tSettings('users.attributes.date_of_birth')}</Label>
        <Controller
          name="dateOfBirth"
          control={control}
          render={({ field }) => (
            <DatePicker
              className="w-full"
              value={field.value ? new Date(field.value) : undefined}
              onChange={(date) => {
                if (date) {
                  const formattedDate = format(date, 'yyyy-MM-dd');
                  setValue('dateOfBirth', formattedDate, { shouldValidate: true });
                }
              }}
              placeholder="Choisir une date"
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="username">{tSettings('users.attributes.username')}</Label>
        <Input 
          id="username" 
          {...register('username', { required: 'required username ' })} 
        />
        {errors.username && <p className="text-red-500 text-sm">{errors.username.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">{tSettings('users.attributes.email')}</Label>
        <Input 
          id="email" 
          type="email" 
          {...register('email', { 
            required: 'L\'email est requis',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Email invalide'
            }
          })} 
        />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
      </div>


              


      <Button type="submit" disabled={isUpdatePending} className="mt-4">
        {isUpdatePending ?         
        (<>
          {tCommon('commands.save')} <Spinner show={isUpdatePending} />
        </>)
         :(<>{tCommon('commands.save')}</>)
         }
      </Button>
    </form>
  );
};