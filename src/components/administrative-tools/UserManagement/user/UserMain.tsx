import { api } from '@/api';
import ContentSection from '@/components/common/ContentSection';
import { useMutation, useQuery } from '@tanstack/react-query';
import React from 'react';
import { toast } from 'sonner';
import { UserActionsContext } from './data-table/action-context';
import { getUserColumns } from './data-table/columns';
import { DataTable } from './data-table/data-table';
import { useUserManager } from './hooks/useUserManager';
import { useUserCreateSheet } from './modals/UserCreateSheet';
import { useActivateUserDialog } from './modals/UserActivateDialog';
import { useDeactivateUserDialog } from './modals/UserDeactivateDialog';
import { useBreadcrumb } from '@/components/layout/BreadcrumbContext';
import { useDebounce } from '@/hooks/other/useDebounce';
import { CreateUserDto, UpdateUserDto } from '@/types';
import { updateUserSchema } from '@/types/validations/user.validation';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import { getErrorMessage } from '@/utils/errors';
import { useDeleteUserDialog } from './modals/UserDeleteDialog';
import { useUserInspectSheet } from './modals/UserInspectSheet';
import { useUserUpdateSheet } from './modals/UserUpdateSheet';
import { UserProfileDialog } from './modals/UserProfileDialog';

interface UserMainProps {
  className?: string;
}

export default function UserMain({ className }: UserMainProps) {
  //next-router
  const router = useRouter();
  const { t: tCommon } = useTranslation('common');
  const { t: tSettings } = useTranslation('settings');

  const { setRoutes } = useBreadcrumb();
  React.useEffect(() => {
    setRoutes([
      { title: tCommon('menu.administrative_tools') },
      { title: tCommon('submenu.user_management') },
      { title: tCommon('settings.user_management.users') }
    ]);
  }, [router.locale]);

  const userManager = useUserManager();

  const [page, setPage] = React.useState(1);
  const { value: debouncedPage, loading: paging } = useDebounce<number>(page, 500);

  const [size, setSize] = React.useState(5);
  const { value: debouncedSize, loading: resizing } = useDebounce<number>(size, 500);

  const [sortDetails, setSortDetails] = React.useState({
    order: true,
    sortKey: 'id'
  });
  const { value: debouncedSortDetails, loading: sorting } = useDebounce<typeof sortDetails>(
    sortDetails,
    500
  );
  const [deleteDialog, setDeleteDialog] = React.useState(false);

  const [searchTerm, setSearchTerm] = React.useState('');
  const { value: debouncedSearchTerm, loading: searching } = useDebounce<string>(searchTerm, 500);

  const {
    data: usersResponse,
    isFetching: isUsersPending,
    refetch: refetchUsers
  } = useQuery({
    queryKey: [
      'users',
      debouncedPage,
      debouncedSize,
      debouncedSortDetails.order,
      debouncedSortDetails.sortKey,
      debouncedSearchTerm
    ],
    queryFn: () =>
      api.user.findPaginated(
        debouncedPage,
        debouncedSize,
        debouncedSortDetails.order ? 'ASC' : 'DESC',
        debouncedSortDetails.sortKey,
        debouncedSearchTerm
      )
  });

  const users = React.useMemo(() => {
    if (!usersResponse) return [];
    return usersResponse.data;
  }, [usersResponse]);

  const { mutate: createUser, isPending: isCreationPending } = useMutation({
    mutationFn: (user: CreateUserDto) => api.user.create(user),
    onSuccess: () => {
      toast('User Created Successfully');
      refetchUsers();
      userManager.reset();
      closeCreateUserSheet();
    },
    onError: (error) => {
      toast(error.message);
    }
  });

  

  const { mutate: updateUser, isPending: isUpdatePending } = useMutation({
    mutationFn: (data: { id?: number; user: UpdateUserDto }) => api.user.update(data.id, data.user),
    onSuccess: () => {
      toast('User Updated Successfully');
      refetchUsers();
      userManager.reset();
      closeUpdateUserSheet();
    },
    onError: (error) => {
      toast(error.message);
    }
  });

  const { mutate: activateUser, isPending: isActivationPending } = useMutation({
    mutationFn: (id?: number) => api.user.activate(id),
    onSuccess: () => {
      refetchUsers();
      toast('User Activated Successfully');
    },
    onError: (error) => toast(error.message)
  });

  const { mutate: deactivateUser, isPending: isDeactivationPending } = useMutation({
    mutationFn: (id?: number) => api.user.deactivate(id),
    onSuccess: () => {
      refetchUsers();
      toast('User Deactivated Successfully');
    },
    onError: (error) => toast(error.message)
  });

    //Remove User
    const { mutate: removeUser, isPending: isDeletePending } = useMutation({
      mutationFn: (id: number) => api.user.remove(id),
      onSuccess: () => {
        toast.success(/*tInvoicing('invoice.action_remove_success')*/"User Removed Succefully");
        refetchUsers();
        setDeleteDialog(false);
      },
      onError: (error) => {
        toast.error(getErrorMessage('invoicing', error,/* tInvoicing('invoice.action_remove_failure')*/"User Remove Failed"));
      }
    });
  const handleValidation = (result: any) => {
    const errorMessage = Object.values(result.error.flatten().fieldErrors)
      .flat()
      .map((error) => `<li> . ${error}</li>`)
      .join('');
    toast('⛔ Validation Errors', {
      description: <ul dangerouslySetInnerHTML={{ __html: errorMessage }} />,
      position: 'top-center'
    });
  };

  const handleCreateSubmit = () => {
    const data = userManager.getUser();
    const result = updateUserSchema.safeParse({
      ...data,
      dateOfBirth: userManager.dateOfBirth?.toString(),
      confirmPassword: userManager.confirmPassword
    });
    if (!result.success) {
      handleValidation(result);
    } else {
      createUser(data);
    }
  };

  const handleUpdateSubmit = () => {
    const { id, ...user } = userManager.getUser();
    const result = updateUserSchema.safeParse({
      ...user,
      dateOfBirth: userManager.dateOfBirth?.toString(),
      confirmPassword: userManager.confirmPassword,
      requirePasswordChange:userManager.requirePasswordChange
    });
    if (!result.success) {
      handleValidation(result);
    } else {
      updateUser({ id, user });
    }
  };

  const { createUserSheet, openCreateUserSheet, closeCreateUserSheet } = useUserCreateSheet({
    createUser: handleCreateSubmit,
    isCreatePending: isCreationPending,
    resetUser: () => userManager.reset()
  });

  const { updateUserSheet, openUpdateUserSheet, closeUpdateUserSheet } = useUserUpdateSheet({
    updateUser: handleUpdateSubmit,
    isUpdatePending: isUpdatePending,
    resetUser: () => userManager.reset()
  });

  const { inspectUserSheet, openInspectUserSheet, closeInspectUserSheet } = useUserInspectSheet();
  const { activateUserDialog, openActivateUserDialog } = useActivateUserDialog({
    userFullname: `${userManager.firstName} - ${userManager.lastName}`,
    activateUser: () => activateUser(userManager.id),
    isActivationPending,
    resetUser: () => userManager.reset()
  });

  const { deactivateUserDialog, openDeactivateUserDialog } = useDeactivateUserDialog({
    userFullname: `${userManager.firstName} - ${userManager.lastName}`,
    deactivateUser: () => deactivateUser(userManager.id),
    isDeactivationPending,
    resetUser: () => userManager.reset()
  });
  const { deleteUserDialog, openDeleteUserDialog } = useDeleteUserDialog({
    userFullname: `${userManager.firstName} - ${userManager.lastName}`,
    deleteUser: () => userManager.id && removeUser(userManager.id),
    isDeactivationPending,
    resetUser: () => userManager.reset()
  });

  const { userProfileDialog,openUserProfileDialog,closeUserProfileDialog } = UserProfileDialog({
    userId:userManager.id
  });
  const context = {
    openCreateUserSheet,
    openUpdateUserSheet,
    openInspectUserSheet,
    openActivateUserDialog,
    openDeactivateUserDialog,
    openDeleteUserDialog,
    openUserProfileDialog,

    // openDuplicateUserDialog,
    //search, filtering, sorting & paging
    searchTerm,
    setSearchTerm,
    page,
    totalPageCount: usersResponse?.meta.pageCount || 0,
    setPage,
    size,
    setSize,
    order: sortDetails.order,
    sortKey: sortDetails.sortKey,
    setSortDetails: (order: boolean, sortKey: string) => setSortDetails({ order, sortKey })
  };

  const isPending = isUsersPending || paging || resizing || searching || sorting;

  return (

            <ContentSection
      title={tSettings('users.singular')}
      desc={tSettings('users.description')}
      className="w-full">
      <UserActionsContext.Provider value={context}>
        {createUserSheet}
        {updateUserSheet}
        {inspectUserSheet}
        {activateUserDialog}
        {deactivateUserDialog}
        {deleteUserDialog}
        {userProfileDialog}
        {/*
        {duplicateUserDialog} */}
        <DataTable
          className="flex flex-col flex-1 overflow-hidden p-1"
          containerClassName="overflow-auto"
          columns={getUserColumns(tSettings, tCommon)}
          data={users}
          isPending={isPending}
        />
      </UserActionsContext.Provider>
    </ContentSection>
  
  );
}
