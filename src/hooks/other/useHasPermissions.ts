import { useAuthStore } from '@/stores/authStore';

export function useHasPermissions(requiredPermissions: string[]): boolean {
  const { permissions } = useAuthStore();
  return requiredPermissions.every(p => permissions.includes(p));
}
