import React from 'react';
import { ComingSoon } from '@/components/common';
import { InformationalSettings } from '@/components/settings/InformationalSettings';
import { ProfilePage } from '@/components/administrative-tools/UserManagement/user/ProfilePage';

export default function Page() {
  return (
    <InformationalSettings>
      <ProfilePage />
    </InformationalSettings>
  );
}
