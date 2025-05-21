import { LoggerMain } from '@/components/administrative-tools/Logger/LoggerMain';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { PERMISSIONS } from '@/types/enums/permissions';

export default function Page() {
  return (
    <ProtectedRoute requiredPermissions={[PERMISSIONS.LOGGS_READ]}>
      <LoggerMain />
    </ProtectedRoute>
  );
}
