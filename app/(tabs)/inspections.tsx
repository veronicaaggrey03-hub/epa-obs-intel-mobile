import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { supabase } from '../../utils/supabase';

type InspectionType = {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  active: boolean;
};

type InspectionCategory = {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  active: boolean;
  inspection_types: InspectionType[];
};

const categoryDesign: Record<
  string,
  {
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    background: string;
  }
> = {
  'Site Verification': {
    icon: 'business-outline',
    color: '#34d399',
    background: 'rgba(52, 211, 153, 0.12)',
  },
  'Compliance Intelligence': {
    icon: 'shield-checkmark-outline',
    color: '#22d3ee',
    background: 'rgba(34, 211, 238, 0.12)',
  },
  'Public Complaints': {
    icon: 'megaphone-outline',
    color: '#facc15',
    background: 'rgba(250, 204, 21, 0.12)',
  },
};

export default function InspectionsScreen() {
  const [categories, setCategories] = useState<InspectionCategory[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadInspectionCategories();
  }, []);

  async function loadInspectionCategories() {
    try {
      setLoading(true);
      setErrorMessage('');

      const { data, error } = await supabase
        .from('inspection_categories')
        .select(`
          id,
          name,
          description,
          display_order,
          active,
          inspection_types (
            id,
            name,
            description,
            display_order,
            active
          )
        `)
        .eq('active', true)
        .order('display_order', { ascending: true })
        .order('display_order', {
          referencedTable: 'inspection_types',
          ascending: true,
        });

      if (error) {
        throw error;
      }

      const cleanedCategories = (data ?? []).map((category) => ({
        ...category,
        inspection_types: (category.inspection_types ?? []).filter(
          (inspectionType) => inspectionType.active
        ),
      }));

      setCategories(cleanedCategories as InspectionCategory[]);
    } catch (error) {
      console.error('Error loading inspection categories:', error);
      setErrorMessage('Unable to load inspection workflows.');
    } finally {
      setLoading(false);
    }
  }

  function toggleCategory(categoryId: string) {
    setExpandedCategory((current) =>
      current === categoryId ? null : categoryId
    );
  }

  function openInspectionType(
    category: InspectionCategory,
    inspectionType: InspectionType
  ) {
    router.push({
      pathname: '/inspection-type' ,
      params: {
        categoryId: category.id,
        categoryName: category.name,
        inspectionTypeId: inspectionType.id,
        inspectionTypeName: inspectionType.name,
      },
    });
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>FIELD OPERATIONS</Text>
          <Text style={styles.title}>Inspections</Text>
          <Text style={styles.subtitle}>
            Select an operational category, then choose the inspection type.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryLabel}>AVAILABLE WORKFLOWS</Text>
            <Text style={styles.summaryValue}>{categories.length}</Text>
          </View>

          <View style={styles.summaryIcon}>
            <Ionicons name="layers-outline" size={25} color="#34d399" />
          </View>
        </View>

        {loading && (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color="#34d399" />
            <Text style={styles.stateText}>Loading inspection workflows...</Text>
          </View>
        )}

        {!loading && errorMessage !== '' && (
          <View style={styles.errorCard}>
            <Ionicons name="warning-outline" size={22} color="#fbbf24" />

            <View style={styles.errorTextContainer}>
              <Text style={styles.errorTitle}>Could not load inspections</Text>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>

            <Pressable onPress={loadInspectionCategories}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {!loading &&
          !errorMessage &&
          categories.map((category, index) => {
            const isExpanded = expandedCategory === category.id;
            const design = categoryDesign[category.name] ?? {
              icon: 'folder-outline',
              color: '#34d399',
              background: 'rgba(52, 211, 153, 0.12)',
            };

            return (
              <View key={category.id} style={styles.categoryCard}>
                <Pressable
                  style={styles.categoryHeader}
                  onPress={() => toggleCategory(category.id)}
                >
                  <View
                    style={[
                      styles.categoryIcon,
                      { backgroundColor: design.background },
                    ]}
                  >
                    <Ionicons
                      name={design.icon}
                      size={25}
                      color={design.color}
                    />
                  </View>

                  <View style={styles.categoryTextContainer}>
                    <View style={styles.categoryTitleRow}>
                      <Text style={styles.categoryNumber}>
                        {String(index + 1).padStart(2, '0')}
                      </Text>

                      <Text style={styles.categoryCount}>
                        {category.inspection_types.length}{' '}
                        {category.inspection_types.length === 1
                          ? 'workflow'
                          : 'workflows'}
                      </Text>
                    </View>

                    <Text style={styles.categoryTitle}>{category.name}</Text>

                    <Text style={styles.categoryDescription}>
                      {category.description}
                    </Text>
                  </View>

                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={22}
                    color="#94a3b8"
                  />
                </Pressable>

                {isExpanded && (
                  <View style={styles.typeList}>
                    {category.inspection_types.map((inspectionType) => (
                      <Pressable
                        key={inspectionType.id}
                        style={({ pressed }) => [
                          styles.typeCard,
                          pressed && styles.typeCardPressed,
                        ]}
                        onPress={() =>
                          openInspectionType(category, inspectionType)
                        }
                      >
                        <View
                          style={[
                            styles.typeIndicator,
                            { backgroundColor: design.color },
                          ]}
                        />

                        <View style={styles.typeTextContainer}>
                          <Text style={styles.typeTitle}>
                            {inspectionType.name}
                          </Text>

                          <Text style={styles.typeDescription}>
                            {inspectionType.description}
                          </Text>
                        </View>

                        <Ionicons
                          name="arrow-forward"
                          size={20}
                          color={design.color}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            );
          })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    paddingTop: 68,
    paddingHorizontal: 22,
    paddingBottom: 130,
  },
  header: {
    marginBottom: 22,
  },
  kicker: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2.4,
  },
  title: {
    color: '#ffffff',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 9,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 340,
  },
  summaryCard: {
    minHeight: 92,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
    backgroundColor: '#071724',
    paddingHorizontal: 20,
    paddingVertical: 17,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    color: '#718096',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  summaryValue: {
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '900',
    marginTop: 4,
  },
  summaryIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  stateContainer: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 12,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.25)',
    backgroundColor: '#15130b',
    padding: 16,
  },
  errorTextContainer: {
    flex: 1,
    marginHorizontal: 12,
  },
  errorTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  errorText: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 3,
  },
  retryText: {
    color: '#fbbf24',
    fontSize: 13,
    fontWeight: '800',
  },
  categoryCard: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    marginBottom: 16,
    overflow: 'hidden',
  },
  categoryHeader: {
    minHeight: 152,
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 18,
  },
  categoryIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  categoryTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryNumber: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  categoryCount: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  categoryTitle: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '900',
    marginTop: 11,
  },
  categoryDescription: {
    color: '#7f8da3',
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 7,
  },
  typeList: {
    borderTopWidth: 1,
    borderTopColor: '#172033',
    padding: 12,
  },
  typeCard: {
    minHeight: 82,
    borderRadius: 18,
    backgroundColor: '#0b1728',
    borderWidth: 1,
    borderColor: '#1b2940',
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeCardPressed: {
    opacity: 0.7,
  },
  typeIndicator: {
    width: 4,
    height: 38,
    borderRadius: 10,
    marginRight: 13,
  },
  typeTextContainer: {
    flex: 1,
    paddingRight: 10,
  },
  typeTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  typeDescription: {
    color: '#718096',
    fontSize: 11.5,
    lineHeight: 17,
    marginTop: 4,
  },
});