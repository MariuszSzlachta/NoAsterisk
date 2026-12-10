import { useEffect, useMemo, useState } from 'react';

import { clearHydratedFinancialStores } from '#app/providers/hydrate-financial-stores';
import { createAutoLockConfig } from '#app/providers/PersistenceProvider/usePersistenceLifecycle/auto-lock-config';
import { encryptedPersistence } from '#shared/adapters/persistence';

export const usePersistenceLifecycle = (): void => {
  const [activityVersion, setActivityVersion] = useState(0);
  const configuredValue =
    typeof import.meta.env.VITE_AUTO_LOCK_ENABLED === 'string'
      ? import.meta.env.VITE_AUTO_LOCK_ENABLED
      : undefined;
  const autoLockConfig = useMemo(
    () => createAutoLockConfig(import.meta.env.DEV, configuredValue),
    [configuredValue],
  );

  useEffect(() => {
    void encryptedPersistence.requestPersistentStorage();
  }, []);

  useEffect(() => {
    if (encryptedPersistence.getSnapshot().status !== 'unlocked') {
      clearHydratedFinancialStores();
    }
  }, []);

  useEffect(() => {
    const handleActivity = (): void => {
      if (document.visibilityState === 'visible') {
        setActivityVersion((version) => version + 1);
      }
    };
    const handleVisibilityChange = (): void => {
      if (document.visibilityState === 'visible') {
        setActivityVersion((version) => version + 1);
      }
    };
    const handlePageHide = (): void => {
      if (!autoLockConfig.enabled) {
        return;
      }

      encryptedPersistence.lock();
    };

    autoLockConfig.activityEvents.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    const unsubscribe = encryptedPersistence.subscribe(() => {
      if (encryptedPersistence.getSnapshot().status !== 'unlocked') {
        clearHydratedFinancialStores();
      }

      setActivityVersion((version) => version + 1);
    });

    return () => {
      autoLockConfig.activityEvents.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      unsubscribe();
    };
  }, [autoLockConfig]);

  useEffect(() => {
    if (!autoLockConfig.enabled || !encryptedPersistence.isUnlocked()) {
      return;
    }

    const timer = setTimeout(() => {
      if (encryptedPersistence.isUnlocked()) {
        encryptedPersistence.lock();
      }
    }, autoLockConfig.afterMs);

    return () => {
      clearTimeout(timer);
    };
  }, [activityVersion, autoLockConfig]);
};
