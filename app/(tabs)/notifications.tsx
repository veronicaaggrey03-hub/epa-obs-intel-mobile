import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  loadPortalNotifications,
  markAllPortalNotificationsRead,
  markPortalNotificationRead,
  PortalNotification,
} from '../../utils/notifications';

const TYPE_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  inspection_invitation: 'people-outline',
  inspection_signature_added: 'create-outline',
  inspection_signatures_complete: 'checkmark-done-outline',
  inspection_submitted: 'send-outline',
  review_submission: 'document-text-outline',
  inspection_returned: 'return-down-back-outline',
  inspection_approved: 'shield-checkmark-outline',
  qa_assignment: 'ribbon-outline',
};

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<PortalNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  const load = useCallback(async () => {
    try {
      setErrorMessage('');
      const data = await loadPortalNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Notification load failed:', error);
      setErrorMessage('Unable to load notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );


  async function openNotification(notification: PortalNotification) {
    try {
      if (!notification.read_at) {
        await markPortalNotificationRead(notification.id);
      }

      if (notification.inspection_id) {
        const target =
          notification.notification_type === 'inspection_invitation'
            ? '/shared-inspections'
            : '/inspection-details';

        router.push({
          pathname: target,
          params: { inspectionId: notification.inspection_id },
        });
        return;
      }

      await load();
    } catch (error) {
      console.error('Notification open failed:', error);
      await load();
    }
  }

  async function markAllRead() {
    try {
      await markAllPortalNotificationsRead();
      await load();
    } catch (error) {
      console.error('Mark all notifications read failed:', error);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>EPA ALERTS</Text>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>
            Shared mobile and desktop workflow updates.
          </Text>
        </View>

        <View style={styles.unreadPill}>
          <Text style={styles.unreadNumber}>{unreadCount}</Text>
          <Text style={styles.unreadLabel}>unread</Text>
        </View>
      </View>

      {unreadCount > 0 && (
        <Pressable style={styles.markAllButton} onPress={markAllRead}>
          <Ionicons name="checkmark-done-outline" size={18} color="#34d399" />
          <Text style={styles.markAllText}>Mark all read</Text>
        </Pressable>
      )}

      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#34d399" />
          <Text style={styles.stateText}>Loading notifications...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
              tintColor="#34d399"
            />
          }
        >
          {errorMessage ? (
            <View style={styles.emptyCard}>
              <Ionicons name="warning-outline" size={24} color="#fbbf24" />
              <Text style={styles.emptyText}>{errorMessage}</Text>
            </View>
          ) : notifications.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="notifications-outline" size={26} color="#64748b" />
              <Text style={styles.emptyText}>No notifications yet.</Text>
            </View>
          ) : (
            notifications.map((notification) => {
              const unread = !notification.read_at;
              const icon =
                TYPE_ICON[notification.notification_type] ||
                'notifications-outline';

              return (
                <Pressable
                  key={notification.id}
                  style={[styles.card, unread && styles.unreadCard]}
                  onPress={() => openNotification(notification)}
                >
                  <View style={styles.icon}>
                    <Ionicons name={icon} size={20} color="#34d399" />
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.cardTitleRow}>
                      <Text style={styles.cardTitle}>{notification.title}</Text>
                      {unread && <View style={styles.dot} />}
                    </View>

                    <Text style={styles.message}>{notification.message}</Text>

                    <Text style={styles.time}>
                      {new Date(notification.created_at).toLocaleString()}
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={18} color="#64748b" />
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
    paddingTop: 68,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  kicker: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 8,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
    maxWidth: 260,
  },
  unreadPill: {
    alignSelf: 'flex-start',
    minWidth: 76,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.28)',
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'center',
  },
  unreadNumber: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  unreadLabel: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '800',
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.28)',
    backgroundColor: 'rgba(52, 211, 153, 0.08)',
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginBottom: 12,
  },
  markAllText: {
    color: '#bbf7d0',
    fontSize: 12,
    fontWeight: '900',
  },
  stateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stateText: {
    color: '#94a3b8',
  },
  list: {
    paddingBottom: 130,
    gap: 12,
  },
  card: {
    minHeight: 92,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    backgroundColor: '#071321',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  unreadCard: {
    borderColor: 'rgba(52, 211, 153, 0.32)',
    backgroundColor: '#072018',
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34d399',
  },
  message: {
    color: '#cbd5e1',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  time: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 7,
  },
  emptyCard: {
    minHeight: 160,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    backgroundColor: '#071321',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 20,
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
  },
});
