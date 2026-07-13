import { Ionicons } from '@expo/vector-icons';
import {
  router,
  Stack,
  useFocusEffect,
  useLocalSearchParams,
} from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { supabase } from '../utils/supabase';

type SubmittedInspection = {
  inspection_id: string;
  site_name: string | null;
  operator_name: string | null;
  district: string | null;
  town: string | null;
  inspection_type: string | null;
  status: string | null;
  approval_status: string | null;
  inspection_code: string | null;
  updated_at: string | null;
  created_at: string;
};

export default function SubmittedInspectionsScreen() {
  const { inspectionTypeId, inspectionTypeName } = useLocalSearchParams<{
    inspectionTypeId?: string;
    inspectionTypeName?: string;
  }>();

  const [submittedInspections, setSubmittedInspections] = useState<
    SubmittedInspection[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadSubmittedInspections();
    }, [inspectionTypeId])
  );

  async function loadSubmittedInspections() {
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

      let query = supabase
        .from('inspections')
        .select(`
          inspection_id,
          site_name,
          operator_name,
          district,
          town,
          inspection_type,
          status,
          approval_status,
          inspection_code,
          updated_at,
          created_at
        `)
        .in('status', [
          'pending_review',
          'approved',
          'returned',
          'correction_required',
        ])
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (inspectionTypeId) {
        query = query.eq('inspection_type_id', inspectionTypeId);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      setSubmittedInspections(
        (data ?? []) as SubmittedInspection[]
      );
    } catch (error) {
      console.error('Error loading submitted inspections:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load submitted inspections.'
      );
    } finally {
      setLoading(false);
    }
  }

  function getStatusLabel(inspection: SubmittedInspection) {
    const status =
      inspection.approval_status ||
      inspection.status ||
      'pending_review';

    if (status === 'approved') {
      return 'APPROVED';
    }

    if (
      status === 'returned' ||
      status === 'correction_required'
    ) {
      return 'RETURNED';
    }

    return 'PENDING REVIEW';
  }

  function getStatusColor(inspection: SubmittedInspection) {
    const status =
      inspection.approval_status ||
      inspection.status ||
      'pending_review';

    if (status === 'approved') {
      return '#34d399';
    }

    if (
      status === 'returned' ||
      status === 'correction_required'
    ) {
      return '#fbbf24';
    }

    return '#60a5fa';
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

          <Text style={styles.kicker}>SUBMITTED RECORDS</Text>

          <Text style={styles.title}>
            {inspectionTypeName ?? 'Submitted Inspections'}
          </Text>

          {loading && (
            <View style={styles.stateCard}>
              <ActivityIndicator
                size="large"
                color="#60a5fa"
              />
              <Text style={styles.stateText}>
                Loading submitted records...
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

              <Text style={styles.emptyTitle}>
                Could not load records
              </Text>

              <Text style={styles.emptyText}>
                {errorMessage}
              </Text>

              <Pressable
                style={styles.retryButton}
                onPress={loadSubmittedInspections}
              >
                <Text style={styles.retryText}>
                  TRY AGAIN
                </Text>
              </Pressable>
            </View>
          )}

          {!loading &&
            !errorMessage &&
            submittedInspections.length === 0 && (
              <View style={styles.stateCard}>
                <Ionicons
                  name="archive-outline"
                  size={42}
                  color="#60a5fa"
                />

                <Text style={styles.emptyTitle}>
                  No submitted records
                </Text>

                <Text style={styles.emptyText}>
                  Inspections submitted for review will appear here.
                </Text>
              </View>
            )}

          {!loading &&
            !errorMessage &&
            submittedInspections.map((inspection) => {
              const statusColor =
                getStatusColor(inspection);

              return (
 <Pressable
  key={inspection.inspection_id}
  style={({ pressed }) => [
    styles.recordCard,
    pressed && { opacity: 0.72 },
  ]}
  onPress={() => {
    (router.push as any)(
      `/inspection-details?inspectionId=${inspection.inspection_id}`
    );
  }}
>
                  <View style={styles.cardTopRow}>
                    <View style={styles.cardIcon}>
                      <Ionicons
                        name="archive-outline"
                        size={24}
                        color="#60a5fa"
                      />
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: `${statusColor}1A`,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          { backgroundColor: statusColor },
                        ]}
                      />

                      <Text
                        style={[
                          styles.statusText,
                          { color: statusColor },
                        ]}
                      >
                        {getStatusLabel(inspection)}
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
                      {[inspection.town, inspection.district]
                        .filter(Boolean)
                        .join(', ') ||
                        'Location not entered'}
                    </Text>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.updatedText}>
                      Updated{' '}
                      {new Date(
                        inspection.updated_at ??
                          inspection.created_at
                      ).toLocaleDateString()}
                    </Text>

                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#60a5fa"
                    />
                  </View>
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
    color: '#60a5fa',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 37,
    marginTop: 10,
    marginBottom: 26,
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
  stateText: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 14,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 16,
  },
  emptyText: {
    color: '#7f8da3',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  retryButton: {
    marginTop: 20,
    borderRadius: 14,
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  retryText: {
    color: '#60a5fa',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  recordCard: {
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
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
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
    color: '#60a5fa',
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
  updatedText: {
    color: '#64748b',
    fontSize: 11,
  },
});