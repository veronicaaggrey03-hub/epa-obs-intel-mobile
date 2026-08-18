import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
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
};

type RecentActivity = {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: string;
};

type ActivityWithSortDate = RecentActivity & {
  sortDate: string;
};

type PriorityItem = {
  id: string;
  title: string;
  subtitle: string;
  status: string;
  time: string;
  route: string;
};


export default function HomeScreen() {

const [awaitingReviewCount, setAwaitingReviewCount] = useState(0);
const [returnedCount, setReturnedCount] = useState(0);
const [draftCount, setDraftCount] = useState(0);
const [invitationCount, setInvitationCount] = useState(0);
const [recentActivities, setRecentActivities] =
  useState<RecentActivity[]>([]);

  const [dashboardLoading, setDashboardLoading] = useState(true);
const [dashboardError, setDashboardError] = useState(false);
const [lastRefreshedAt, setLastRefreshedAt] = useState<Date | null>(null);
const [priorityItems, setPriorityItems] =
  useState<PriorityItem[]>([]);
  const [profile, setProfile] =
  useState<OfficerProfile | null>(null);

useFocusEffect(
  useCallback(() => {
    loadOfficerProfile();
  }, [])
);

async function loadOfficerProfile() {
  setDashboardLoading(true);
setDashboardError(false);
  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user) {
      return;
    }

    const { data, error } = await supabase
      .from('officer_profiles')
      .select(`
        id,
        full_name,
        email,
        staff_id,
        role,
        office
      `)
      .eq('id', user.id)
      .single();

    if (error) {
      throw error;
    }

    setProfile(data as OfficerProfile);
    await loadDashboardStats(user.id);
    await loadRecentActivities(user.id);
    await loadPriorityItems(user.id);

  } catch (error) {
    console.error(
      'Could not load home profile:',
      error
    );
setDashboardError(true);
  } finally {
  setDashboardLoading(false);
  setLastRefreshedAt(new Date());
}
  }


async function loadDashboardStats(
  officerId: string
) {
  try {
 const { count: awaitingReview } = await supabase
  .from('inspections')
  .select('*', {
    count: 'exact',
    head: true,
  })
  .eq('user_id', officerId)
  .eq('status', 'pending_review');

const { count: returned } = await supabase
  .from('inspections')
  .select('*', {
    count: 'exact',
    head: true,
  })
  .eq('user_id', officerId)
  .in('status', [
    'returned',
    'correction_required',
  ]);

    const { count: drafts } =
      await supabase
        .from('inspections')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('user_id', officerId)
        .eq('status', 'draft');

    const { count: invitations } =
      await supabase
        .from('inspection_collaborators')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('officer_id', officerId)
        .eq(
          'participation_status',
          'invited'
        );

   setAwaitingReviewCount(awaitingReview || 0);
setReturnedCount(returned || 0);
setDraftCount(drafts || 0);
setInvitationCount(invitations || 0);
  } catch (error) {
    console.error(
      'Dashboard statistics error:',
      error
    );
  }
}

async function loadPriorityItems(
  officerId: string
) {
  try {
    const { data: returnedData, error: returnedError } =
      await supabase
        .from('inspections')
        .select(`
          inspection_id,
          site_name,
          inspection_type,
          status,
          updated_at
        `)
        .eq('user_id', officerId)
        .in('status', [
          'returned',
          'correction_required',
        ])
        .order('updated_at', {
          ascending: false,
        })
        .limit(4);

    if (returnedError) {
      throw returnedError;
    }

    const { data: invitationData, error: invitationError } =
      await supabase
        .from('inspection_collaborators')
        .select(`
          id,
          inspection_id,
          invited_at,
          participation_status,
          inspections (
            site_name,
            inspection_type
          )
        `)
        .eq('officer_id', officerId)
        .eq('participation_status', 'invited')
        .order('invited_at', {
          ascending: false,
        })
        .limit(4);

    if (invitationError) {
      throw invitationError;
    }

    const { data: draftData, error: draftError } =
      await supabase
        .from('inspections')
        .select(`
          inspection_id,
          site_name,
          inspection_type,
          status,
          updated_at
        `)
        .eq('user_id', officerId)
        .eq('status', 'draft')
        .order('updated_at', {
          ascending: true,
        })
        .limit(4);

    if (draftError) {
      throw draftError;
    }

    const returnedItems: PriorityItem[] =
      (returnedData ?? []).map((item) => ({
        id: `returned-${item.inspection_id}`,
        title:
          item.site_name ||
          'Unnamed inspection',
        subtitle:
          item.inspection_type ||
          'Inspection returned for action',
        status:
          item.status === 'correction_required'
            ? 'CORRECTION REQUIRED'
            : 'RETURNED',
        time: formatActivityTime(item.updated_at),
        route: `/new-inspection?id=${item.inspection_id}`,
      }));

     

      const { data: reviewData, error: reviewError } =
  await supabase
    .from('inspections')
    .select(`
      inspection_id,
      site_name,
      inspection_type,
      status,
      updated_at
    `)
    .eq('user_id', officerId)
    .eq('status', 'pending_review')
    .order('updated_at', {
      ascending: false,
    })
    .limit(4);

if (reviewError) {
  throw reviewError;
}

 const reviewItems: PriorityItem[] =
  (reviewData ?? []).map((item) => ({
    id: `review-${item.inspection_id}`,
    title:
      item.site_name ||
      'Unnamed inspection',
    subtitle:
      item.inspection_type ||
      'Inspection awaiting review',
    status: 'AWAITING REVIEW',
    time: formatActivityTime(item.updated_at),
    route: `/inspection-details?id=${item.inspection_id}`,
  }));

    const invitationItems: PriorityItem[] =
      (invitationData ?? []).map((item) => {
        const relatedInspection =
          Array.isArray(item.inspections)
            ? item.inspections[0] ?? null
            : item.inspections ?? null;

        return {
          id: `invitation-${item.id}`,
          title:
            relatedInspection?.site_name ||
            'Shared inspection',
          subtitle:
            relatedInspection?.inspection_type ||
            'Collaboration invitation',
          status: 'INVITATION',
          time: formatActivityTime(item.invited_at),
          route: '/shared-inspections',
        };
      });



    const draftItems: PriorityItem[] =
      (draftData ?? []).map((item) => ({
        id: `draft-${item.inspection_id}`,
        title:
          item.site_name ||
          'Unnamed draft',
        subtitle:
          item.inspection_type ||
          'Draft inspection',
        status: 'OLDEST DRAFT',
        time: formatActivityTime(item.updated_at),
        route: `/new-inspection?id=${item.inspection_id}`,
      }));

  const combined = [
  ...returnedItems,
  ...invitationItems,
  ...reviewItems,
  ...draftItems,
].slice(0, 4);

    setPriorityItems(combined);
  } catch (error) {
    console.error(
      'Priority queue loading error:',
      error
    );

    setPriorityItems([]);
  }
}

async function loadRecentActivities(
  officerId: string
) {
  try {
    const { data: inspectionData, error: inspectionError } =
      await supabase
        .from('inspections')
        .select(`
          inspection_id,
          site_name,
          operator_name,
          inspection_type,
          status,
          created_at,
          updated_at
        `)
        .eq('user_id', officerId)
        .order('updated_at', {
          ascending: false,
        })
        .limit(5);

    if (inspectionError) {
      throw inspectionError;
    }

    const {
      data: collaborationData,
      error: collaborationError,
    } = await supabase
      .from('inspection_collaborators')
      .select(`
        id,
        participation_status,
        invited_at,
        inspections!inspection_collaborators_inspection_id_fkey (
          inspection_id,
          site_name,
          inspection_type
        )
      `)
      .eq('officer_id', officerId)
      .order('invited_at', {
        ascending: false,
      })
      .limit(5);

    if (collaborationError) {
      throw collaborationError;
    }

   const inspectionActivities: ActivityWithSortDate[] =
      (inspectionData ?? []).map((inspection) => ({
        id: `inspection-${inspection.inspection_id}`,
        title: getInspectionActivityTitle(
          inspection.status
        ),
        subtitle:
          inspection.site_name ||
          inspection.operator_name ||
          inspection.inspection_type ||
          'Environmental inspection',
        time: formatActivityTime(
          inspection.updated_at ??
            inspection.created_at
        ),
        icon: getInspectionActivityIcon(
          inspection.status
        ),
        route:
          inspection.status === 'draft'
            ? `/new-inspection?draftId=${inspection.inspection_id}`
            : `/inspection-details?id=${inspection.inspection_id}`,
        sortDate:
          inspection.updated_at ??
            inspection.created_at,
      })) as (RecentActivity & { sortDate: string })[];

    const collaborationActivities: ActivityWithSortDate[] =
  (collaborationData ?? []).map((item) => {
    const relatedInspection =
      Array.isArray(item.inspections)
        ? item.inspections[0] ?? null
        : item.inspections ?? null;

    return {
      id: `collaboration-${item.id}`,
      title:
        item.participation_status === 'invited'
          ? 'Inspection shared with you'
          : 'Collaboration updated',
      subtitle:
        relatedInspection?.site_name ||
        relatedInspection?.inspection_type ||
        'Shared inspection',
      time: formatActivityTime(item.invited_at),
      icon: 'people-outline',
      route: relatedInspection?.inspection_id
        ? `/inspection-details?id=${relatedInspection.inspection_id}`
        : '/shared-inspections',
      sortDate: item.invited_at,
    };
  });

    const combinedActivities = [
      ...inspectionActivities,
      ...collaborationActivities,
    ]
      .sort(
        (a, b) =>
          new Date(b.sortDate).getTime() -
          new Date(a.sortDate).getTime()
      )
      .slice(0, 5)
      .map(({ sortDate, ...activity }) => activity);

    setRecentActivities(combinedActivities);
  } catch (error) {
    console.error(
      'Recent activity loading error:',
      error
    );

    setRecentActivities([]);
  }
}

function getInspectionActivityTitle(
  status: string | null
) {
  if (status === 'draft') {
    return 'Draft inspection updated';
  }

  if (status === 'pending_review') {
    return 'Inspection submitted';
  }

  if (status === 'approved') {
    return 'Inspection approved';
  }

  if (
    status === 'returned' ||
    status === 'correction_required'
  ) {
    return 'Inspection returned';
  }

  return 'Inspection updated';
}

function getInspectionActivityIcon(
  status: string | null
): keyof typeof Ionicons.glyphMap {
  if (status === 'draft') {
    return 'document-text-outline';
  }

  if (status === 'pending_review') {
    return 'paper-plane-outline';
  }

  if (status === 'approved') {
    return 'checkmark-circle-outline';
  }

  if (
    status === 'returned' ||
    status === 'correction_required'
  ) {
    return 'alert-circle-outline';
  }

  return 'clipboard-outline';
}

function formatActivityTime(
  dateValue: string
) {
  const activityDate = new Date(dateValue);
  const now = new Date();

  const difference =
    now.getTime() - activityDate.getTime();

  const minutes = Math.floor(
    difference / (1000 * 60)
  );

  const hours = Math.floor(
    difference / (1000 * 60 * 60)
  );

  const days = Math.floor(
    difference / (1000 * 60 * 60 * 24)
  );

  if (minutes < 1) {
    return 'Just now';
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  if (hours < 24) {
    return `${hours}h ago`;
  }

  if (days === 1) {
    return 'Yesterday';
  }

  if (days < 7) {
    return `${days}d ago`;
  }

  return activityDate.toLocaleDateString();
}

function getFirstName(name?: string) {
  if (!name) {
    return 'Officer';
  }

  return name.trim().split(/\s+/)[0];
}

function getInitials(name?: string) {
  if (!name) {
    return 'EP';
  }

  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 1) {
    return parts[0]
      .substring(0, 2)
      .toUpperCase();
  }

  return `${parts[0][0]}${
    parts[parts.length - 1][0]
  }`.toUpperCase();
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 17) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

const totalActionItems =
  awaitingReviewCount +
  returnedCount +
  draftCount +
  invitationCount;

function formatRefreshTime(date: Date | null) {
  if (!date) {
    return 'Not refreshed';
  }

  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

  return (
    <LinearGradient
     colors={['#020617', '#07111f', '#062d2b']}
      style={styles.screen}
    >
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
  <View>
    <Text style={styles.kicker}>
      EPA ENVIRONMENTAL INTELLIGENCE
    </Text>

    <Text style={styles.title}>
      EPA OBS INTEL
    </Text>

    <Text style={styles.subtitle}>
      {profile?.office || 'EPA Obuasi Area Office'}
    </Text>
  </View>

  <TouchableOpacity
    style={styles.avatar}
    activeOpacity={0.8}
    onPress={() =>
      router.push('/profile' as any)
    }
  >
    <Text style={styles.avatarText}>
      {getInitials(profile?.full_name)}
    </Text>
  </TouchableOpacity>
</View>

        <LinearGradient
          colors={['rgba(16,185,129,0.22)', 'rgba(34,211,238,0.08)']}
          style={styles.heroCard}
        >
          <View style={styles.heroGlow} />

          <Text style={styles.heroGreeting}>
  {getGreeting()}, {getFirstName(profile?.full_name)}
</Text>
          <Text style={styles.heroTitle}>Environmental Command Deck</Text>
          <Text style={styles.heroText}>
            Monitor facilities, capture evidence and manage field intelligence.
          </Text>

          <View style={styles.commandStatusRow}>
  <View style={styles.commandStatusItem}>
    <Text style={styles.commandStatusLabel}>ACTIONS</Text>
    <Text style={styles.commandStatusValue}>
      {totalActionItems}
    </Text>
  </View>

  <View style={styles.commandStatusItem}>
    <Text style={styles.commandStatusLabel}>SYSTEM</Text>
    <Text style={styles.commandStatusValue}>
      {dashboardError ? 'ISSUES' : 'SYNCED'}
    </Text>
  </View>

  <View style={styles.commandStatusItem}>
    <Text style={styles.commandStatusLabel}>UPDATED</Text>
    <Text style={styles.commandStatusValue}>
      {formatRefreshTime(lastRefreshedAt)}
    </Text>
  </View>
</View>
        </LinearGradient>

      
  <View style={styles.missionRow}>
  <MissionCard
    label="Awaiting Review"
    value={String(awaitingReviewCount)}
    onPress={() =>
      router.push('/submitted-inspections' as any)
    }
  />

  <MissionCard
    label="Returned"
    value={String(returnedCount)}
    onPress={() =>
      router.push('/submitted-inspections' as any)
    }
  />

  <MissionCard
    label="Drafts"
    value={String(draftCount)}
    onPress={() =>
      router.push('/inspection-drafts' as any)
    }
  />

  <MissionCard
    label="Invitations"
    value={String(invitationCount)}
    onPress={() =>
      router.push('/shared-inspections' as any)
    }
  />
</View>

     <View style={styles.priorityHeaderRow}>
  <View>
    <Text style={styles.priorityKicker}>
      OPERATIONAL PRIORITY
    </Text>

    <Text style={styles.sectionTitle}>
      Priority Queue
    </Text>
  </View>

  <View style={styles.priorityCountBadge}>
    <Text style={styles.priorityCountText}>
      {priorityItems.length}
    </Text>
  </View>
</View>

<View style={styles.priorityCard}>
  {priorityItems.length === 0 ? (
    <View style={styles.priorityEmptyState}>
      <Ionicons
        name="checkmark-circle-outline"
        size={34}
        color="#34d399"
      />

      <Text style={styles.priorityEmptyTitle}>
        No urgent assignments
      </Text>

      <Text style={styles.priorityEmptyText}>
        Your current operational queue is clear.
      </Text>
    </View>
  ) : (
    priorityItems.map((item) => (
      <TouchableOpacity
        key={item.id}
        style={styles.priorityItem}
        activeOpacity={0.78}
        onPress={() =>
          router.push(item.route as any)
        }
      >
        <View style={styles.priorityIcon}>
          <Ionicons
            name={
              item.status === 'INVITATION'
                ? 'people-outline'
                : item.status === 'OLDEST DRAFT'
                  ? 'document-text-outline'
                  : 'warning-outline'
            }
            size={20}
            color={
              item.status === 'INVITATION'
                ? '#22d3ee'
                : item.status === 'OLDEST DRAFT'
                  ? '#c084fc'
                  : '#fbbf24'
            }
          />
        </View>

        <View style={styles.priorityTextWrap}>
          <Text style={styles.priorityStatus}>
            {item.status}
          </Text>

          <Text
            style={styles.priorityTitle}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          <Text
            style={styles.prioritySubtitle}
            numberOfLines={1}
          >
            {item.subtitle}
          </Text>
        </View>

        <View style={styles.priorityRight}>
          <Text style={styles.priorityTime}>
            {item.time}
          </Text>

          <Ionicons
            name="chevron-forward"
            size={18}
            color="#64748b"
          />
        </View>
      </TouchableOpacity>
    ))
  )}
</View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>

        <View style={styles.activityCard}>
  {recentActivities.length === 0 ? (
    <View style={styles.emptyActivity}>
      <Ionicons
        name="time-outline"
        size={28}
        color="#64748b"
      />

      <Text style={styles.emptyActivityText}>
        No recent activity yet.
      </Text>
    </View>
  ) : (
    recentActivities.map((activity) => (
      <ActivityItem
        key={activity.id}
        title={activity.title}
        subtitle={activity.subtitle}
        time={activity.time}
        icon={activity.icon}
        route={activity.route}
      />
    ))
  )}
</View>
      </ScrollView>
    </LinearGradient>
  );
}



function MissionCard({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.missionCard}
      activeOpacity={onPress ? 0.78 : 1}
      onPress={onPress}
      disabled={!onPress}
    >
      <Text style={styles.missionLabel}>
        {label}
      </Text>

      <View style={styles.missionValueRow}>
        <Text style={styles.missionValue}>
          {value}
        </Text>

        {onPress && (
          <Ionicons
            name="chevron-forward"
            size={18}
            color="#64748b"
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

function ActivityItem({
  title,
  subtitle,
  time,
  icon,
  route,
}: {
  title: string;
  subtitle: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  route?: string;
}) {
  return (
    <TouchableOpacity
      style={styles.activityItem}
      activeOpacity={0.78}
      onPress={() => {
        if (!route) {
          Alert.alert(
            'Activity unavailable',
            'This activity no longer has an available record to open.'
          );
          return;
        }
        router.push(route as any);
      }}
    >
      <View style={styles.activityIcon}>
        <Ionicons
          name={icon}
          size={18}
          color="#34d399"
        />
      </View>

      <View style={styles.activityTextWrap}>
        <Text style={styles.activityTitle}>
          {title}
        </Text>

        <Text style={styles.activitySubtitle}>
          {subtitle}
        </Text>
      </View>

      <Text style={styles.activityTime}>
        {time}
      </Text>
      <Ionicons name="chevron-forward" size={16} color="#64748b" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingTop: 64,
    paddingHorizontal: 18,
    paddingBottom: 130,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  kicker: {
    color: '#67e8f9',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 3,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.36)',
  },
  avatarText: {
    color: '#d1fae5',
    fontWeight: '900',
  },
  heroCard: {
    borderRadius: 28,
    padding: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(94,234,212,0.22)',
    marginBottom: 16,
  },
  heroGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(34,211,238,0.10)',
    right: -50,
    top: -45,
  },
  heroGreeting: {
    color: '#a7f3d0',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
  },
  heroText: {
    color: '#b6c2d1',
    fontSize: 13,
    lineHeight: 20,
    maxWidth: '92%',
  },
  statusRow: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 9,
    borderRadius: 16,
    backgroundColor: 'rgba(2,8,23,0.46)',
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34d399',
  },
  statusLabel: {
    color: '#64748b',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  statusValue: {
    color: '#ecfeff',
    fontSize: 10,
    fontWeight: '900',
    marginTop: 2,
  },
  missionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 26,
  },
  missionCard: {
    flex: 1,
    padding: 15,
    borderRadius: 20,
    backgroundColor: 'rgba(15,23,42,0.76)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.12)',
  },
  missionLabel: {
    color: '#94a3b8',
    fontSize: 11,
    marginBottom: 6,
  },
  missionValue: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
  },

missionValueRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},

  sectionTitle: {
    color: '#e2e8f0',
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
 actionCard: {
  width: '48.3%',
  minHeight: 178,
  padding: 16,
  borderRadius: 26,
  backgroundColor: 'rgba(7,17,31,0.92)',
  borderWidth: 1,
  borderColor: 'rgba(148,163,184,0.14)',
  marginBottom: 12,
  overflow: 'hidden',
  justifyContent: 'space-between',
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: 14,
  },
  shadowOpacity: 0.28,
  shadowRadius: 24,
  elevation: 8,
},

cardGlow: {
  position: 'absolute',
  width: 120,
  height: 120,
  borderRadius: 60,
  top: -48,
  right: -36,
},

actionTopRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},

iconWrap: {
  width: 48,
  height: 48,
  borderRadius: 17,
  justifyContent: 'center',
  alignItems: 'center',
  borderWidth: 1,
},

moduleNumber: {
  paddingHorizontal: 8,
  paddingVertical: 5,
  borderRadius: 999,
  backgroundColor: 'rgba(255,255,255,0.04)',
  borderWidth: 1,
  borderColor: 'rgba(148,163,184,0.12)',
},

moduleNumberText: {
  color: '#64748b',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 1,
},

actionTitle: {
  color: '#f8fafc',
  fontSize: 15,
  fontWeight: '900',
  lineHeight: 20,
},

actionHint: {
  color: '#718096',
  fontSize: 10,
  lineHeight: 15,
  marginTop: 5,
},

actionFooter: {
  flexDirection: 'row',
  alignItems: 'center',
  marginTop: 16,
},

signalDot: {
  width: 6,
  height: 6,
  borderRadius: 3,
  marginRight: 6,
},

moduleStatus: {
  flex: 1,
  color: '#64748b',
  fontSize: 8,
  fontWeight: '900',
  letterSpacing: 0.9,
},
  activityCard: {
    borderRadius: 24,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(15,23,42,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.12)',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(148,163,184,0.12)',
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.10)',
  },
  activityTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  activityTitle: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: '800',
  },
  activitySubtitle: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 3,
  },
  activityTime: {
    color: '#94a3b8',
    fontSize: 10,
  },

  emptyActivity: {
  minHeight: 140,
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
},

emptyActivityText: {
  color: '#64748b',
  fontSize: 12,
  marginTop: 10,
},

commandStatusRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginTop: 24,
},

commandStatusItem: {
  flex: 1,
  backgroundColor: 'rgba(4,18,35,0.55)',
  borderRadius: 18,
  paddingVertical: 14,
  paddingHorizontal: 12,
  marginHorizontal: 4,
  alignItems: 'center',
},

commandStatusLabel: {
  color: '#64748b',
  fontSize: 10,
  fontWeight: '700',
  letterSpacing: 2,
  marginBottom: 6,
},

commandStatusValue: {
  color: '#ffffff',
  fontSize: 14,
  fontWeight: '800',
},

priorityHeaderRow: {
  flexDirection: 'row',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  marginTop: 30,
  marginBottom: 14,
},

priorityKicker: {
  color: '#34d399',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 1.8,
  marginBottom: 6,
},

priorityCountBadge: {
  minWidth: 38,
  height: 38,
  borderRadius: 14,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(52,211,153,0.12)',
  borderWidth: 1,
  borderColor: 'rgba(52,211,153,0.28)',
},

priorityCountText: {
  color: '#34d399',
  fontSize: 15,
  fontWeight: '900',
},

priorityCard: {
  borderRadius: 24,
  paddingHorizontal: 14,
  backgroundColor: 'rgba(15,23,42,0.72)',
  borderWidth: 1,
  borderColor: 'rgba(148,163,184,0.12)',
  marginBottom: 28,
},

priorityItem: {
  minHeight: 98,
  flexDirection: 'row',
  alignItems: 'center',
  paddingVertical: 14,
  borderBottomWidth: StyleSheet.hairlineWidth,
  borderBottomColor: 'rgba(148,163,184,0.12)',
},

priorityIcon: {
  width: 44,
  height: 44,
  borderRadius: 15,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(15,23,42,0.88)',
  borderWidth: 1,
  borderColor: 'rgba(148,163,184,0.12)',
},

priorityTextWrap: {
  flex: 1,
  marginLeft: 12,
},

priorityStatus: {
  color: '#34d399',
  fontSize: 8,
  fontWeight: '900',
  letterSpacing: 1.1,
  marginBottom: 5,
},

priorityTitle: {
  color: '#f8fafc',
  fontSize: 14,
  fontWeight: '900',
},

prioritySubtitle: {
  color: '#64748b',
  fontSize: 10,
  marginTop: 4,
},

priorityRight: {
  alignItems: 'flex-end',
  marginLeft: 10,
  gap: 8,
},

priorityTime: {
  color: '#94a3b8',
  fontSize: 9,
},

priorityEmptyState: {
  minHeight: 170,
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
},

priorityEmptyTitle: {
  color: '#f8fafc',
  fontSize: 16,
  fontWeight: '900',
  marginTop: 12,
},

priorityEmptyText: {
  color: '#64748b',
  fontSize: 11,
  textAlign: 'center',
  marginTop: 6,
},

});
