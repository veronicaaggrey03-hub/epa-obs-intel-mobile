import { AppState } from 'react-native';
import { supabase } from './supabase';

export type PortalNotification = {
  id: string;
  user_id: string;
  notification_type: string;
  title: string;
  message: string;
  inspection_id: string | null;
  approval_package_id: string | null;
  actor_user_id: string | null;
  priority: string;
  read_at: string | null;
  created_at: string;
  metadata: Record<string, unknown>;
  dedupe_key: string | null;
};

export async function loadPortalNotifications(limit = 40) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) return [];

  const { data, error } = await supabase
    .from('portal_notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('read_at', { ascending: true, nullsFirst: true })
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data || []) as PortalNotification[];
}

export async function markPortalNotificationRead(notificationId: string) {
  const { data, error } = await supabase.rpc(
    'mark_portal_notification_read',
    { p_notification_id: notificationId }
  );

  if (error) throw error;
  return data as PortalNotification;
}

export async function markAllPortalNotificationsRead() {
  const { data, error } = await supabase.rpc(
    'mark_all_portal_notifications_read'
  );

  if (error) throw error;
  return Number(data || 0);
}

export async function getUnreadPortalNotificationCount() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) return 0;

  const { count, error } = await supabase
    .from('portal_notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .is('read_at', null);

  if (error) throw error;
  return count || 0;
}

export async function subscribeToPortalNotifications(
  onChange: () => void
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return () => undefined;

  const topic = `portal-notifications:${user.id}`;

  // Remove any existing channel with the same topic first.
  const existingChannels = supabase.getChannels();

  for (const existingChannel of existingChannels) {
    if (existingChannel.topic === `realtime:${topic}`) {
      await supabase.removeChannel(existingChannel);
    }
  }

  const channel = supabase
    .channel(topic)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'portal_notifications',
        filter: `user_id=eq.${user.id}`,
      },
      () => {
        onChange();
      }
    )
    .subscribe();

  const appStateSubscription = AppState.addEventListener(
    'change',
    (state) => {
      if (state === 'active') {
        onChange();
      }
    }
  );

  let cleanedUp = false;

  return () => {
    if (cleanedUp) return;

    cleanedUp = true;

    appStateSubscription.remove();
    void supabase.removeChannel(channel);
  };
}
