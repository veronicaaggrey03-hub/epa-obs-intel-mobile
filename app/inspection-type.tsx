import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function InspectionTypeScreen() {
  const {
    categoryName,
    inspectionTypeName,
    inspectionTypeId,
    categoryId,
  } = useLocalSearchParams<{
    categoryName?: string;
    inspectionTypeName?: string;
    inspectionTypeId?: string;
    categoryId?: string;
  }>();

  function startNewInspection() {
    router.push({
      pathname: '/new-inspection',
      params: {
        categoryId,
        categoryName,
        inspectionTypeId,
        inspectionTypeName,
      },
    });
  }

  function continueDraft() {
  router.push({
    pathname: '/inspection-drafts',
    params: {
      inspectionTypeId,
      inspectionTypeName,
    },
  });
}

function viewSubmitted() {
  router.push({
    pathname: '/submitted-inspections',
    params: {
      inspectionTypeId,
      inspectionTypeName,
    },
  });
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
            <Ionicons name="arrow-back" size={22} color="#ffffff" />
          </Pressable>

          <Text style={styles.kicker}>
            {categoryName ?? 'FIELD OPERATIONS'}
          </Text>

          <Text style={styles.title}>
            {inspectionTypeName ?? 'Inspection Workflow'}
          </Text>

          <Text style={styles.subtitle}>
            Choose how you want to proceed with this inspection workflow.
          </Text>

          <View style={styles.statusCard}>
            <View style={styles.statusIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={28}
                color="#34d399"
              />
            </View>

            <View style={styles.statusTextContainer}>
              <Text style={styles.statusLabel}>SELECTED WORKFLOW</Text>

              <Text style={styles.statusTitle}>
                {inspectionTypeName ?? 'Inspection'}
              </Text>

              <Text style={styles.statusText}>
                Ready for field operation
              </Text>
            </View>

            <View style={styles.readyBadge}>
              <View style={styles.readyDot} />
              <Text style={styles.readyText}>READY</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Choose an action</Text>

          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.actionCardPressed,
            ]}
            onPress={startNewInspection}
          >
            <View style={styles.primaryIcon}>
              <Ionicons name="add" size={30} color="#020617" />
            </View>

            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Start New Inspection</Text>

              <Text style={styles.actionDescription}>
                Create a new field inspection record.
              </Text>
            </View>

            <Ionicons
              name="arrow-forward"
              size={22}
              color="#34d399"
            />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.actionCardPressed,
            ]}
            onPress={continueDraft}
          >
            <View style={styles.secondaryIcon}>
              <Ionicons
                name="document-text-outline"
                size={25}
                color="#22d3ee"
              />
            </View>

            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Continue Draft</Text>

              <Text style={styles.actionDescription}>
                Resume an inspection that has not been submitted.
              </Text>
            </View>

            <Ionicons
              name="arrow-forward"
              size={22}
              color="#22d3ee"
            />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.actionCardPressed,
            ]}
            onPress={viewSubmitted}
          >
            <View style={styles.tertiaryIcon}>
              <Ionicons
                name="archive-outline"
                size={25}
                color="#60a5fa"
              />
            </View>

            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>View Submitted</Text>

              <Text style={styles.actionDescription}>
                Review completed and submitted inspection records.
              </Text>
            </View>

            <Ionicons
              name="arrow-forward"
              size={22}
              color="#60a5fa"
            />
          </Pressable>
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
    textTransform: 'uppercase',
  },
  title: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '900',
    lineHeight: 39,
    marginTop: 10,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 24,
  },
  statusCard: {
    minHeight: 116,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.3)',
    backgroundColor: '#071724',
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  statusIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusLabel: {
    color: '#64748b',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  statusTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 5,
  },
  statusText: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 4,
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    borderRadius: 30,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  readyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34d399',
    marginRight: 6,
  },
  readyText: {
    color: '#34d399',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
    marginBottom: 14,
  },
  actionCard: {
    minHeight: 102,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionCardPressed: {
    opacity: 0.72,
  },
  primaryIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#34d399',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  secondaryIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  tertiaryIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: 'rgba(96, 165, 250, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  actionTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  actionTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
  },
  actionDescription: {
    color: '#7f8da3',
    fontSize: 11.5,
    lineHeight: 17,
    marginTop: 5,
  },
});