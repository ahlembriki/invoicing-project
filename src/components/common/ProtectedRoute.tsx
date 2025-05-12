import { useAuthStore } from '@/stores/authStore';
import { useEffect, useState } from 'react';
import { Page403 } from './Page403';
import { Spinner } from './Spinner';

export default function ProtectedRoute({
  children,
  requiredPermissions,
}: {
  children: React.ReactNode;
  requiredPermissions: string[];
}) {
  const { permissions } = useAuthStore();
  const [access, setAccess] = useState<boolean | null>(null); // null = en attente

  useEffect(() => {
    if (!permissions || permissions.length === 0) return;
    const hasAccess = requiredPermissions.every(p => permissions.includes(p));
    setAccess(hasAccess);
  }, [permissions,requiredPermissions]);

  if (access === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!access) {
    return <Page403 />;
  }

  return <>{children}</>;
}
