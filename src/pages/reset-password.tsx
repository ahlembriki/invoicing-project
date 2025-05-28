import ResetPasswordComponent from '@/components/auth/ResetPassword';
import { Page404 } from '@/components/common';
import { useRouter } from 'next/router';
import React from 'react';
import { Toaster } from 'sonner';
import onboarding from 'src/assets/on-boarding.jpg';

export default function Page() {
  const router = useRouter();
  const { token } = router.query;

  const tokenStr = Array.isArray(token) ? token[0] : token || '';

  if (!tokenStr) {
    return <Page404 />;
  }

  return (
    <div className="relative min-h-screen w-full">
      {/* Background image en position absolue */}
      <div className="absolute inset-0 -z-10">
        <img
          src={onboarding.src}
          alt="Cover image"
          className="h-full w-full object-cover brightness-50 grayscale"
        />
      </div>

      {/* Contenu au-dessus */}
      <div className="relative z-10 flex items-center justify-center min-h-screen bg-transparent">
        <ResetPasswordComponent token={tokenStr} className='bg-transparent' />
        <Toaster theme={'light'} />

      </div>
    </div>
  );
}
