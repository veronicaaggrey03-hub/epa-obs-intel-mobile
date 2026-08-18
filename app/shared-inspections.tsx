import { Ionicons } from '@expo/vector-icons';
import {
  router,
  Stack,
  useFocusEffect,
} from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { supabase } from '../utils/supabase';

type SharedInspectionDetails = {
  inspection_id: string;
  inspection_code: string | null;
  site_name: string | null;
  operator_name: string | null;
  district: string | null;
  town: string | null;
  inspection_type: string | null;
  status: string | null;
  created_at: string;
  updated_at: string | null;
};

type SharedInspection = {
  id: string;
  inspection_id: string;
  participation_status: string;
  role: string;
  invited_at: string;
  inspections: SharedInspectionDetails | null;
};

export default function SharedInspectionsScreen() {
  const [sharedInspections, setSharedInspections] =
    useState<SharedInspection[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadSharedInspections();
    }, [])
  );

  async function loadSharedInspections() {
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
        throw new Error('No signed-in officer was found.');
      }

      const { data, error } = await supabase
        .from('inspection_collaborators')
        .select(`
          id,
          inspection_id,
          participation_status,
          role,
          invited_at,
          inspections!inspection_collaborators_inspection_id_fkey (
            inspection_id,
            inspection_code,
            site_name,
            operator_name,
            district,
            town,
            inspection_type,
            status,
            created_at,
            updated_at
          )
        `)
        .eq('officer_id', user.id)
        .order('invited_at', {
          ascending: false,
        });

      if (error) {
        throw error;
      }

      const normalized = (data ?? []).map((item) => ({
        ...item,
        inspections: Array.isArray(item.inspections)
          ? item.inspections[0] ?? null
          : item.inspections ?? null,
      }));

      setSharedInspections(
        normalized as SharedInspection[]
      );
    } catch (error) {
      console.error(
        'Error loading shared inspections:',
        error
      );

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load shared inspections.'
      );
    } finally {
      setLoading(false);
    }
  }

  function getStatusLabel(status: string) {
    return status
      .replaceAll('_', ' ')
      .toUpperCase();
  }

  async function acceptInvitation(collaboratorId: string) {
  const { error } = await supabase
    .from('inspection_collaborators')
    .update({
      participation_status: 'accepted',
      accepted_at: new Date().toISOString(),
    })
    .eq('id', collaboratorId);

  if (error) {
    Alert.alert('Could not accept invitation', error.message);
    return;
  }

  await loadSharedInspections();
}

async function declineInvitation(collaboratorId: string) {
  const { error } = await supabase
    .from('inspection_collaborators')
    .update({
      participation_status: 'declined',
    })
    .eq('id', collaboratorId);

  if (error) {
    Alert.alert('Could not decline invitation', error.message);
    return;
  }

  await loadSharedInspections();
}

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.screen}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color="#ffffff"
            />
          </Pressable>

          <Text style={styles.kicker}>
            COLLABORATION
          </Text>

          <Text style={styles.title}>
            Shared With Me
          </Text>

          <Text style={styles.subtitle}>
            Inspections where you have been added as a
            collaborating officer.
          </Text>

          {loading && (
            <View style={styles.stateCard}>
              <ActivityIndicator
                size="large"
                color="#34d399"
              />

              <Text style={styles.stateText}>
                Loading shared inspections...
              </Text>
            </View>
          )}

          {!loading && errorMessage !== '' && (
            <View style={styles.stateCard}>
              <Ionicons
                name="warning-outline"
                size={38}
                color="#fbbf24"
              />

              <Text style={styles.stateTitle}>
                Could not load inspections
              </Text>

              <Text style={styles.stateText}>
                {errorMessage}
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={loadSharedInspections}
              >
                <Text style={styles.retryText}>
                  TRY AGAIN
                </Text>
              </Pressable>
            </View>
          )}

          {!loading &&
            !errorMessage &&
            sharedInspections.length === 0 && (
              <View style={styles.stateCard}>
                <Ionicons
                  name="people-outline"
                  size={42}
                  color="#34d399"
                />

                <Text style={styles.stateTitle}>
                  No shared inspections
                </Text>

                <Text style={styles.stateText}>
                  Inspections shared with you will appear
                  here.
                </Text>
              </View>
            )}

          {!loading &&
            !errorMessage &&
            sharedInspections.map((item) => {
              const inspection = item.inspections;

              if (!inspection) {
                return null;
              }

              return (
                <Pressable
                  key={item.id}
                  style={({ pressed }) => [
                    styles.inspectionCard,
                    pressed && { opacity: 0.72 },
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: '/new-inspection',
                      params: {
                        draftId:
                          inspection.inspection_id,
                        inspectionTypeName:
                          inspection.inspection_type ??
                          'Inspection',
                        collaborator: 'true',
                        collaborationId: item.id,
                      },
                    } as any)
                  }
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.cardIcon}>
                      <Ionicons
                        name="people-outline"
                        size={23}
                        color="#22d3ee"
                      />
                    </View>

                    <View style={styles.statusBadge}>
                      <View style={styles.statusDot} />

                      <Text style={styles.statusText}>
                        {getStatusLabel(
                          item.participation_status
                        )}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.siteName}>
                    {inspection.site_name ||
                      'Unnamed facility'}
                  </Text>

                  <Text style={styles.operatorName}>
                    {inspection.operator_name ||
                      'Operator not entered'}
                  </Text>

                  {inspection.inspection_code && (
                    <Text style={styles.inspectionCode}>
                      {inspection.inspection_code}
                    </Text>
                  )}

                  <View style={styles.metaRow}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color="#64748b"
                    />

                    <Text style={styles.metaText}>
                      {[
                        inspection.town,
                        inspection.district,
                      ]
                        .filter(Boolean)
                        .join(', ') ||
                        'Location not entered'}
                    </Text>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.roleText}>
                      {getStatusLabel(item.role)}
                    </Text>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#34d399"
                    />
                  </View>
                  {item.participation_status === 'invited' && (
  <View style={styles.invitationActions}>
    <Pressable
      style={styles.acceptButton}
      onPress={(event) => {
        event.stopPropagation();
        acceptInvitation(item.id);
      }}
    >
      <Text style={styles.acceptButtonText}>
        Accept
      </Text>
    </Pressable>

    <Pressable
      style={styles.declineButton}
      onPress={(event) => {
        event.stopPropagation();
        declineInvitation(item.id);
      }}
    >
      <Text style={styles.declineButtonText}>
        Decline
      </Text>
    </Pressable>
  </View>
)}
                </Pressable>
              );
            })}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    paddingTop: 62,
    paddingHorizontal: 22,
    paddingBottom: 60,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#0b1728',
    borderWidth: 1,
    borderColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
  },
  kicker: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 31,
    fontWeight: '900',
    marginTop: 10,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 28,
  },
  stateCard: {
    minHeight: 220,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  stateTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 16,
  },
  stateText: {
    color: '#7f8da3',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  retryButton: {
    marginTop: 18,
    borderRadius: 14,
    backgroundColor:
      'rgba(52, 211, 153, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  retryText: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  inspectionCard: {
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    padding: 18,
    marginBottom: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor:
      'rgba(34, 211, 238, 0.1)',
    borderWidth: 1,
    borderColor:
      'rgba(34, 211, 238, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor:
      'rgba(52, 211, 153, 0.1)',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34d399',
    marginRight: 6,
  },
  statusText: {
    color: '#34d399',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  siteName: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
    marginTop: 16,
  },
  operatorName: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 5,
  },
  inspectionCode: {
    color: '#22d3ee',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
  },
  metaText: {
    color: '#64748b',
    fontSize: 12,
    marginLeft: 6,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#172033',
    marginTop: 16,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roleText: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

invitationActions: {
  flexDirection: 'row',
  gap: 12,
  marginTop: 16,
},

acceptButton: {
  flex: 1,
  paddingVertical: 12,
  borderRadius: 14,
  alignItems: 'center',
  backgroundColor: '#34d399',
},

acceptButtonText: {
  fontWeight: '700',
  color: '#02131f',
},

declineButton: {
  flex: 1,
  paddingVertical: 12,
  borderRadius: 14,
  alignItems: 'center',
  borderWidth: 1,
  borderColor: '#f87171',
},

declineButtonText: {
  fontWeight: '700',
  color: '#f87171',
},

});