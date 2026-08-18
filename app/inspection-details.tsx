import { Ionicons } from '@expo/vector-icons';
import {
  router,
  Stack,
  useLocalSearchParams,
} from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  normalizePhotoRecords,
  normalizeSignatureRecord,
} from '../utils/inspectionRepository';
import { supabase } from '../utils/supabase';

type StoredPhoto = {
  path: string;
  fileName: string;
  mimeType: string;
};

type InspectionRecord = {
  inspection_id: string;
  inspection_code: string | null;
  inspection_type: string | null;
  site_name: string | null;
  operator_name: string | null;
  contact_number: string | null;
  district: string | null;
  town: string | null;
  gps_latitude: number | null;
  gps_longitude: number | null;
  notes: string | null;
  recommendations: string | null;
  status: string | null;
  approval_status: string | null;
  supervisor_remark: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string | null;
  workflow_data: Record<string, any> | null;
  photos: string | null;
};

type DisplayPhoto = {
  id: string;
  uri: string;
  fileName: string;
};

type DisplaySignature = {
  label: string;
  uri: string;
  fileName: string;
};

type InspectionCollaborator = {
  id: string;
  inspection_id: string;
  officer_id: string;
  role: string | null;
  can_sign: boolean | null;
  participation_status: string | null;
  accepted_at: string | null;
  signed_at: string | null;
  signature_data: any;
  full_name?: string | null;
};

export default function InspectionDetailsScreen() {
  const { inspectionId } = useLocalSearchParams<{
    inspectionId?: string;
  }>();

  const [inspection, setInspection] =
    useState<InspectionRecord | null>(null);

  const [photos, setPhotos] = useState<DisplayPhoto[]>([]);
  const [signatures, setSignatures] = useState<DisplaySignature[]>([]);
const [collaborators, setCollaborators] =
  useState<InspectionCollaborator[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (inspectionId) {
      loadInspection();
    } else {
      setErrorMessage('Inspection ID was not provided.');
      setLoading(false);
    }
  }, [inspectionId]);

  async function loadInspection() {
    try {
      setLoading(true);
      setErrorMessage('');

      const { data, error } = await supabase
        .from('inspections')
        .select(`
          inspection_id,
          inspection_code,
          inspection_type,
          site_name,
          operator_name,
          contact_number,
          district,
          town,
          gps_latitude,
          gps_longitude,
          notes,
          recommendations,
          status,
          approval_status,
          supervisor_remark,
          reviewed_by,
          reviewed_at,
          created_at,
          updated_at,
          workflow_data,
          photos
        `)
        .eq('inspection_id', inspectionId)
        .single();

      if (error) {
        throw error;
      }

      const loadedInspection = data as InspectionRecord;

  setInspection(loadedInspection);
restorePhotos(loadedInspection.photos);
await restoreSignatures(
  loadedInspection.workflow_data,
  loadedInspection.inspection_id
);
    } catch (error) {
      console.error('Error loading inspection details:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load this inspection.'
      );
    } finally {
      setLoading(false);
    }
  }

  function restorePhotos(photoValue: string | null) {
    const storedPhotos = normalizePhotoRecords(photoValue) as StoredPhoto[];

    if (storedPhotos.length === 0) {
      setPhotos([]);
      return;
    }

    try {
      const restoredPhotos = storedPhotos.map((photo) => {
        const { data } = supabase.storage
          .from('inspection_photos')
          .getPublicUrl((photo as any).path || (photo as any).storagePath);

        return {
          id: (photo as any).path || (photo as any).storagePath,
          uri: data.publicUrl,
          fileName: (photo as any).fileName || (photo as any).file_name,
        };
      });

      setPhotos(restoredPhotos);
    } catch (error) {
      console.error('Could not restore inspection photos:', error);
      setPhotos([]);
    }
  }

  async function restoreSignatures(
  workflowData: Record<string, any> | null,
  inspectionIdValue: string
) {
  const workflow = workflowData || {};

  const restoredSignatures: DisplaySignature[] = [];

  // Lead officer signature
  const leadSignature = normalizeSignatureRecord(
    workflow.lead_officer_signature_asset ||
      workflow.officer1Signature
  );

  if (leadSignature?.path) {
    const { data } = supabase.storage
      .from(leadSignature.bucket)
      .getPublicUrl(leadSignature.path);

    restoredSignatures.push({
      label: 'Lead officer signature',
      uri: data.publicUrl,
      fileName: leadSignature.fileName,
    });
  }

  // Load actual collaborators
  const { data: collaboratorRows, error: collaboratorError } =
    await supabase
      .from('inspection_collaborators')
      .select(`
        id,
        inspection_id,
        officer_id,
        role,
        can_sign,
        participation_status,
        accepted_at,
        signed_at,
        signature_data
      `)
      .eq('inspection_id', inspectionIdValue)
      .is('archived_at', null);

  if (collaboratorError) {
    console.error(
      'Could not load inspection collaborators:',
      collaboratorError
    );

    setCollaborators([]);
    setSignatures(restoredSignatures);
    return;
  }

  const rows = collaboratorRows || [];

  // Resolve officer names
  const officerIds = rows
    .map((row) => row.officer_id)
    .filter(Boolean);

  let profileMap: Record<string, string> = {};

  if (officerIds.length > 0) {
    const { data: profiles, error: profileError } =
      await supabase
        .from('officer_profiles')
        .select('id, full_name')
        .in('id', officerIds);

    if (profileError) {
      console.error(
        'Could not load collaborator profiles:',
        profileError
      );
    } else {
      profileMap = Object.fromEntries(
        (profiles || []).map((profile) => [
          profile.id,
          profile.full_name,
        ])
      );
    }
  }

  const normalizedCollaborators: InspectionCollaborator[] =
    rows.map((row) => ({
      ...row,
      full_name:
        profileMap[row.officer_id] || 'EPA Officer',
    }));

  setCollaborators(normalizedCollaborators);

  // Restore collaborator signatures
  for (const collaborator of normalizedCollaborators) {
  if (!collaborator.signature_data) continue;

  // Some collaborator signatures are already stored as a full URL.
  if (
    typeof collaborator.signature_data === 'string' &&
    collaborator.signature_data.startsWith('http')
  ) {
    restoredSignatures.push({
      label: `${
        collaborator.full_name || 'Supporting officer'
      } signature`,
      uri: collaborator.signature_data,
      fileName: 'signature.png',
    });

    continue;
  }

  // Structured signature asset
  const normalized = normalizeSignatureRecord(
    collaborator.signature_data
  );

  if (!normalized?.path) continue;

  const { data } = supabase.storage
    .from(normalized.bucket)
    .getPublicUrl(normalized.path);

  restoredSignatures.push({
    label: `${
      collaborator.full_name || 'Supporting officer'
    } signature`,
    uri: data.publicUrl,
    fileName: normalized.fileName,
  });
}

  setSignatures(restoredSignatures);
}

  function getStatus() {
    const value =
      inspection?.approval_status ||
      inspection?.status ||
      'pending_review';

    if (value === 'approved') {
      return {
        label: 'APPROVED',
        color: '#34d399',
      };
    }

    if (
      value === 'returned' ||
      value === 'correction_required'
    ) {
      return {
        label: 'RETURNED',
        color: '#fbbf24',
      };
    }

    return {
      label: 'PENDING REVIEW',
      color: '#60a5fa',
    };
  }

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />

        <View style={styles.loadingScreen}>
          <ActivityIndicator size="large" color="#60a5fa" />
          <Text style={styles.loadingText}>
            Loading inspection...
          </Text>
        </View>
      </>
    );
  }

  if (!inspection || errorMessage) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />

        <View style={styles.errorScreen}>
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

          <View style={styles.errorCard}>
            <Ionicons
              name="warning-outline"
              size={40}
              color="#fbbf24"
            />

            <Text style={styles.errorTitle}>
              Could not load inspection
            </Text>

            <Text style={styles.errorText}>
              {errorMessage}
            </Text>
          </View>
        </View>
      </>
    );
  }

  const workflowData = inspection.workflow_data ?? {};
  const status = getStatus();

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
            INSPECTION RECORD
          </Text>

          <Text style={styles.title}>
            {inspection.site_name || 'Unnamed facility'}
          </Text>

          <Text style={styles.subtitle}>
            {inspection.inspection_type ||
              'Environmental inspection'}
          </Text>

          <View style={styles.summaryCard}>
            <View style={styles.summaryTopRow}>
              <View style={styles.summaryIcon}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={27}
                  color={status.color}
                />
              </View>

              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: `${status.color}1A`,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: status.color },
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,
                    { color: status.color },
                  ]}
                >
                  {status.label}
                </Text>
              </View>
            </View>

            <DetailItem
              label="Inspection code"
              value={
                inspection.inspection_code ||
                'Not generated'
              }
            />

            <DetailItem
              label="Facility"
              value={inspection.site_name}
            />

            <DetailItem
              label="Company"
              value={workflowData.companyName}
            />

            <DetailItem
              label="Proponent or contact person"
              value={inspection.operator_name}
            />

            <DetailItem
              label="Contact number"
              value={inspection.contact_number}
            />
          </View>

          <SectionTitle
            number="01"
            title="Undertaking details"
          />

          <View style={styles.detailsCard}>
            <DetailItem
              label="Registration or file number"
              value={workflowData.registrationFileNo}
            />

            <DetailItem
              label="EA1 receipt date"
              value={workflowData.receiptDate}
            />

            <DetailItem
              label="Inspection date"
              value={workflowData.inspectionDate}
            />

            <DetailItem
              label="Type of undertaking"
              value={workflowData.undertakingType}
            />

            <DetailItem
  label="Component 1"
  value={workflowData.component1}
/>

<DetailItem
  label="Component 2"
  value={workflowData.component2}
/>

<DetailItem
  label="Component 3"
  value={workflowData.component3}
/>

<DetailItem
  label="Component 4"
  value={workflowData.component4}
/>

<DetailItem
  label="Component 5"
  value={workflowData.component5}
/>

            <DetailItem
              label="Capacity"
              value={workflowData.capacity}
            />

            <DetailItem
              label="Land take"
              value={workflowData.landTake}
            />

<DetailItem
  label="Liquid waste"
  value={workflowData.liquidWaste}
/>

<DetailItem
  label="Solid waste"
  value={workflowData.solidWaste}
/>

<DetailItem
  label="Gaseous waste"
  value={workflowData.gaseousWaste}
/>

            <DetailItem
              label="Comments"
              value={workflowData.undertakingComments}
            />
          </View>

          <SectionTitle number="02" title="Site information" />

          <DetailItem
  label="Plot number"
  value={workflowData.plotNo}
/>

<DetailItem
  label="Street or area"
  value={workflowData.streetArea}
/>

          <View style={styles.detailsCard}>
            <DetailItem
              label="Town or community"
              value={inspection.town}
            />

            <DetailItem
              label="District"
              value={inspection.district}
            />

            <DetailItem
              label="Region"
              value={workflowData.region}
            />

            <DetailItem
              label="Major landmark"
              value={workflowData.majorLandmark}
            />

            <DetailItem
              label="Current zoning"
              value={workflowData.currentZoning}
            />

            <DetailItem
              label="Adjacent land use"
              value={workflowData.adjacentLandUse}
            />

            <DetailItem
  label="North"
  value={workflowData.north}
/>

<DetailItem
  label="South"
  value={workflowData.south}
/>

<DetailItem
  label="East"
  value={workflowData.east}
/>

<DetailItem
  label="West"
  value={workflowData.west}
/>

<DetailItem
  label="Existing infrastructure and facilities"
  value={workflowData.existingInfrastructure}
/>

            <DetailItem
              label="Site suitability comments"
              value={workflowData.siteInfoComments}
            />
          </View>

          <View style={styles.gpsCard}>
            <View style={styles.gpsIcon}>
              <Ionicons
                name="location-outline"
                size={25}
                color="#34d399"
              />
            </View>

            <View style={styles.gpsTextContainer}>
              <Text style={styles.gpsTitle}>
                GPS coordinates
              </Text>

              <Text style={styles.gpsText}>
                {inspection.gps_latitude !== null &&
                inspection.gps_longitude !== null
                  ? `${inspection.gps_latitude.toFixed(
                      6
                    )}, ${inspection.gps_longitude.toFixed(6)}`
                  : 'No coordinates captured'}
              </Text>
            </View>
          </View>

          <SectionTitle
            number="03"
            title="Environmental assessment"
          />

          <View style={styles.detailsCard}>
            <DetailItem
              label="Construction phase impacts"
              value={workflowData.constructionImpacts}
            />

            <DetailItem
              label="Operational phase impacts"
              value={workflowData.operationalImpacts}
            />

            <DetailItem
              label="Impacts addressed in EA1"
              value={workflowData.impactsAddressed}
            />

            <DetailItem
              label="Mitigation measures"
              value={workflowData.mitigationMeasures}
            />
          </View>

          <SectionTitle number="04" title="Consultations" />

<View style={styles.detailsCard}>
  <DetailItem
    label="Person consulted 1"
    value={workflowData.consultName1}
  />

  <DetailItem
    label="Contact 1"
    value={workflowData.consultContact1}
  />

  <DetailItem
    label="Location 1"
    value={workflowData.consultLocation1}
  />

  <DetailItem
    label="Comments 1"
    value={workflowData.consultComment1}
  />

  <DetailItem
    label="Person consulted 2"
    value={workflowData.consultName2}
  />

  <DetailItem
    label="Contact 2"
    value={workflowData.consultContact2}
  />

  <DetailItem
    label="Location 2"
    value={workflowData.consultLocation2}
  />

  <DetailItem
    label="Comments 2"
    value={workflowData.consultComment2}
  />

  <DetailItem
    label="Person consulted 3"
    value={workflowData.consultName3}
  />

  <DetailItem
    label="Contact 3"
    value={workflowData.consultContact3}
  />

  <DetailItem
    label="Location 3"
    value={workflowData.consultLocation3}
  />

  <DetailItem
    label="Comments 3"
    value={workflowData.consultComment3}
  />
</View>

          <SectionTitle
  number="05"
  title="Findings and recommendation"
/>

<View style={styles.detailsCard}>
  <DetailItem
    label="Observations"
    value={inspection.notes}
  />

  <DetailItem
    label="Officer comments"
    value={workflowData.officerComments}
  />

  <DetailItem
    label="Recommendations"
    value={inspection.recommendations}
  />

  <DetailItem
    label="Permit recommended"
    value={workflowData.permitRecommended}
  />

  <DetailItem
    label="Additional information required"
    value={workflowData.additionalInfoRequired}
  />

  <DetailItem
    label="PER recommended"
    value={workflowData.perRecommended}
  />

  <DetailItem
    label="EIA recommended"
    value={workflowData.eiaRecommended}
  />

  <DetailItem
    label="Permit declined"
    value={workflowData.permitDeclined}
  />

  <DetailItem
    label="Reason for permit decline"
    value={workflowData.permitDeclineReason}
  />
</View>



<SectionTitle number="06" title="Officer declaration" />

<View style={styles.detailsCard}>
  <DetailItem
    label="Lead officer"
    value={workflowData.officer1Name}
  />

  <DetailItem
    label="Inspection date"
    value={
      workflowData.inspectionDate ||
      workflowData.officer1Date
    }
  />

  <DetailItem
    label="Lead officer signature"
    value="Signed"
  />
</View>

{collaborators.map((collaborator) => (
  <View
    key={collaborator.id}
    style={styles.detailsCard}
  >
    <DetailItem
      label="Supporting officer"
      value={collaborator.full_name}
    />

    <DetailItem
      label="Inspection date"
      value={workflowData.inspectionDate}
    />

    <DetailItem
      label="Participation"
      value={
        collaborator.participation_status
          ? collaborator.participation_status.toUpperCase()
          : null
      }
    />

    <DetailItem
      label="Signature status"
      value={
        collaborator.signed_at
          ? 'Signed'
          : collaborator.can_sign
          ? 'Signature pending'
          : 'Signature not required'
      }
    />

    {collaborator.signed_at && (
      <DetailItem
        label="Signed at"
        value={new Date(
          collaborator.signed_at
        ).toLocaleString()}
      />
    )}
  </View>
))}

{signatures.length > 0 && (
  <View style={styles.signatureGrid}>
    {signatures.map((signature) => (
      <View key={signature.label} style={styles.signatureCard}>
        <Text style={styles.signatureLabel}>
          {signature.label}
        </Text>
        <Image
          source={{ uri: signature.uri }}
          style={styles.signatureImage}
          resizeMode="contain"
        />
      </View>
    ))}
  </View>
)}

          <SectionTitle number="07" title="Photo evidence" />

          {photos.length === 0 ? (
            <View style={styles.noPhotosCard}>
              <Ionicons
                name="images-outline"
                size={36}
                color="#64748b"
              />

              <Text style={styles.noPhotosTitle}>
                No photo evidence
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photoList}
            >
              {photos.map((photo) => (
                <Image
                  key={photo.id}
                  source={{ uri: photo.uri }}
                  style={styles.photo}
                />
              ))}
            </ScrollView>
          )}

          <SectionTitle
            number="08"
            title="Supervisor review"
          />

          <View style={styles.detailsCard}>
            <DetailItem
              label="Supervisor remarks"
              value={inspection.supervisor_remark}
            />

            <DetailItem
              label="Reviewed by"
              value={inspection.reviewed_by}
            />

            <DetailItem
              label="Reviewed at"
              value={
                inspection.reviewed_at
                  ? new Date(
                      inspection.reviewed_at
                    ).toLocaleString()
                  : null
              }
            />
          </View>
        </ScrollView>
      </View>
    </>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>{label}</Text>

      <Text style={styles.detailValue}>
        {value && String(value).trim()
          ? String(value)
          : 'Not entered'}
      </Text>
    </View>
  );
}

function SectionTitle({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionNumber}>{number}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionLine} />
    </View>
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
    paddingBottom: 80,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 14,
  },
  errorScreen: {
    flex: 1,
    backgroundColor: '#020617',
    paddingTop: 62,
    paddingHorizontal: 22,
  },
  errorCard: {
    minHeight: 220,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    marginTop: 30,
  },
  errorTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 16,
  },
  errorText: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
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
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '900',
    marginTop: 10,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 25,
  },
  summaryCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.28)',
    backgroundColor: '#071724',
    padding: 18,
    marginBottom: 28,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 7,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },
  sectionNumber: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginRight: 10,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '900',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#172033',
    marginLeft: 12,
  },
  detailsCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    paddingHorizontal: 17,
    marginBottom: 27,
  },
  detailItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#172033',
    paddingVertical: 15,
  },
  detailLabel: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  detailValue: {
    color: '#e2e8f0',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  signatureGrid: {
    marginTop: -10,
    marginBottom: 28,
    gap: 12,
  },
  signatureCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    padding: 14,
  },
  signatureLabel: {
    color: '#94a3b8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  signatureImage: {
    height: 100,
    width: '100%',
    borderRadius: 14,
    backgroundColor: '#ffffff',
  },
  gpsCard: {
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.28)',
    backgroundColor: '#071724',
    padding: 15,
    marginTop: -10,
    marginBottom: 28,
    flexDirection: 'row',
    alignItems: 'center',
  },
  gpsIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  gpsTextContainer: {
    flex: 1,
  },
  gpsTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
  gpsText: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 5,
  },
  noPhotosCard: {
    minHeight: 150,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  noPhotosTitle: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
  },
  photoList: {
    gap: 12,
    paddingBottom: 28,
  },
  photo: {
    width: 190,
    height: 190,
    borderRadius: 22,
    backgroundColor: '#0f172a',
  },
});
