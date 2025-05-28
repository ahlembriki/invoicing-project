import React from 'react';
import DisconnectComponent from '@/components/auth/DisconnectComponent';
import ChangePasswordComponenet from '@/components/auth/ChangePasswordComponent';
import { useAuthStore } from '@/stores/authStore';
import { Page404 } from '@/components/common/Page404';

export default function page() {
  const { requirePasswordChange } = useAuthStore();


  return (
    requirePasswordChange ? <ChangePasswordComponenet /> : <Page404 />
  );
}
