import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

export const useWarnOnLeave = (
  isDirty: boolean,
  onConfirmLeave?: () => Promise<void> | void
) => {
  const router = useRouter();
  const [showDialog, setShowDialog] = useState(false);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const isBlockingRef = useRef(isDirty); // pour éviter problèmes de dépendances

  useEffect(() => {
    isBlockingRef.current = isDirty;
  }, [isDirty]);

  const handleRouteChangeStart = useCallback((url: string) => {
    if (isBlockingRef.current && url !== router.asPath) {
      setShowDialog(true);
      setNextUrl(url);
      throw 'Abort route change';
    }
  }, [router.asPath]);

  const confirmLeave = useCallback(async () => {
    router.events.off('routeChangeStart', handleRouteChangeStart);

    if (onConfirmLeave) {
      await onConfirmLeave();
    }
    if (!router.isReady || router.isPreview) return;

    setShowDialog(false);
    if (nextUrl) {
      router.push(nextUrl);
    }
  }, [nextUrl, router, onConfirmLeave, handleRouteChangeStart]);

  const cancelLeave = useCallback(() => {
    setNextUrl(null);
    setShowDialog(false);
  }, []);

  useEffect(() => {
    router.events.on('routeChangeStart', handleRouteChangeStart);
    return () => router.events.off('routeChangeStart', handleRouteChangeStart);
  }, [handleRouteChangeStart, router]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isBlockingRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  return { showDialog, confirmLeave, cancelLeave };
};
