import { Ionicons } from '@expo/vector-icons';
import {
  router,
  useFocusEffect,
} from 'expo-router';
import {
  useCallback,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { supabase } from '../../utils/supabase';

type OfficerProfile = {
  id: string;
  full_name: string;
  email: string;
  staff_id: string | null;
  role: string | null;
  office: string | null;
  active: boolean;
};

export default function ProfileScreen() {
  const [profile, setProfile] =
    useState<OfficerProfile | null>(null);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] =
    useState('');

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  async function loadProfile() {
    try {
      setLoading(true);
      setErrorMessage('');

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        throw new Error(
          'No signed-in officer was found.'
        );
      }

      const { data, error } = await supabase
        .from('officer_profiles')
        .select(`
          id,
          full_name,
          email,
          staff_id,
          role,
          office,
          active
        `)
        .eq('id', user.id)
        .single();

      if (error) {
        throw error;
      }

      setProfile(data as OfficerProfile);
    } catch (error) {
      console.error(
        'Error loading officer profile:',
        error
      );

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load the officer profile.'
      );
    } finally {
      setLoading(false);
    }
  }

  function getInitials(name: string) {
    const parts = name
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 0) {
      return 'EP';
    }

    if (parts.length === 1) {
      return parts[0]
        .substring(0, 2)
        .toUpperCase();
    }

    return `${parts[0][0]}${
      parts[parts.length - 1][0]
    }`.toUpperCase();
  }

  function handleLogout() {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            const { error } =
              await supabase.auth.signOut();

            if (error) {
              Alert.alert(
                'Logout failed',
                error.message
              );
              return;
            }

            router.replace('/login');
          },
        },
      ]
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>
          EPA OFFICER PROFILE
        </Text>

        {loading && (
          <View style={styles.stateCard}>
            <ActivityIndicator
              size="large"
              color="#34d399"
            />

            <Text style={styles.stateText}>
              Loading officer profile...
            </Text>
          </View>
        )}

        {!loading && errorMessage !== '' && (
          <View style={styles.stateCard}>
            <Ionicons
              name="warning-outline"
              size={40}
              color="#fbbf24"
            />

            <Text style={styles.errorTitle}>
              Could not load profile
            </Text>

            <Text style={styles.stateText}>
              {errorMessage}
            </Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={loadProfile}
            >
              <Text style={styles.retryText}>
                TRY AGAIN
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && profile && (
          <>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(profile.full_name)}
              </Text>
            </View>

            <Text style={styles.name}>
              {profile.full_name}
            </Text>

            <Text style={styles.role}>
              {profile.role ||
                'EPA Officer'}
            </Text>

            <View style={styles.card}>
              <InfoRow
                icon="id-card-outline"
                value={
                  profile.staff_id
                    ? `Staff ID: ${profile.staff_id}`
                    : 'Staff ID not entered'
                }
              />

              <InfoRow
                icon="business-outline"
                value={
                  profile.office ||
                  'Office not entered'
                }
              />

              <InfoRow
                icon="mail-outline"
                value={profile.email}
              />

              <InfoRow
                icon={
                  profile.active
                    ? 'checkmark-circle-outline'
                    : 'alert-circle-outline'
                }
                value={
                  profile.active
                    ? 'Active officer account'
                    : 'Inactive officer account'
                }
              />
            </View>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={22}
                color="#ff4d57"
              />

              <Text style={styles.logoutText}>
                Logout
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function InfoRow({
  icon,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons
        name={icon}
        size={21}
        color="#34d399"
      />

      <Text style={styles.infoText}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    flexGrow: 1,
    paddingTop: 80,
    paddingHorizontal: 24,
    paddingBottom: 130,
  },
  kicker: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 30,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor:
      'rgba(16,185,129,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor:
      'rgba(52,211,153,0.4)',
  },
  avatarText: {
    color: '#d1fae5',
    fontSize: 34,
    fontWeight: '900',
  },
  name: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 24,
  },
  role: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: 15,
    marginTop: 8,
    marginBottom: 30,
  },
  card: {
    backgroundColor:
      'rgba(15,23,42,0.8)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor:
      'rgba(148,163,184,0.12)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
  },
  infoText: {
    flex: 1,
    color: '#e2e8f0',
    fontSize: 15,
    marginLeft: 14,
  },
  logoutButton: {
    marginTop: 40,
    height: 58,
    borderRadius: 20,
    backgroundColor:
      'rgba(239,68,68,0.15)',
    borderWidth: 1,
    borderColor:
      'rgba(239,68,68,0.4)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutText: {
    color: '#ff4d57',
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 10,
  },
  stateCard: {
    minHeight: 250,
    borderRadius: 24,
    backgroundColor: '#07111f',
    borderWidth: 1,
    borderColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateText: {
    color: '#94a3b8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 12,
  },
  errorTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 15,
  },
  retryButton: {
    marginTop: 20,
    borderRadius: 14,
    backgroundColor:
      'rgba(52,211,153,0.12)',
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  retryText: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
});