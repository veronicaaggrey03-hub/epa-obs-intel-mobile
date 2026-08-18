import { AppState } from 'react-native';
import { supabase } from '../supabase';
import { syncOfflineQueue } from '../offlineSync';

type StopHandle = {
  stop: () => void;
};

let activeUserId: string | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let appStateSubscription: { remove: () => void } | null = null;
let coordinatorInFlight = false;

async function runSync(reason: string) {
  if (!activeUserId || coordinatorInFlight) return;
  coordinatorInFlight = true;
  try {
    console.log('[OFFLINE SYNC COORDINATOR]', reason);
    await syncOfflineQueue(activeUserId);
  } catch (error) {
    console.warn('[OFFLINE SYNC COORDINATOR] sync skipped:', error);
  } finally {
    coordinatorInFlight = false;
  }
}

export function startOfflineSyncCoordinator(userId: string): StopHandle {
  activeUserId = userId;

  if (!timer) {
    timer = setInterval(() => {
      runSync('interval');
    }, 60_000);
  }

  if (!appStateSubscription) {
    appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        runSync('app_active');
      }
    });
  }

  runSync('startup');

  return {
    stop: () => {
      activeUserId = null;
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      appStateSubscription?.remove();
      appStateSubscription = null;
    },
  };
}

export async function syncCurrentUserOfflineQueue(reason = 'manual') {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { started: false, message: 'No signed-in officer' };
  }

  console.log('[OFFLINE SYNC COORDINATOR]', reason);
  return syncOfflineQueue(user.id);
}
