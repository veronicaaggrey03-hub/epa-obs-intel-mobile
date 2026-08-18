import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

type Props = {
  answers: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  latitude: number | null;
  longitude: number | null;
  capturingLocation: boolean;
  onCaptureLocation: () => void;
  currentStep: number;
};

/* =========================================================
   TELECOMMUNICATIONS / MAST THEME
   Electric Violet + Lavender
========================================================= */

const VIOLET = '#7E22CE';
const DEEP_VIOLET = '#3B0764';
const LAVENDER = '#D8B4FE';

const BG = '#020617';
const CARD = '#0F172A';
const INPUT = '#111827';

const TEXT = '#F8FAFC';
const MUTED = '#94A3B8';

const STEP_TITLES = [
  'Siting',
  'Project',
  'Neighbour Consultation',
  'Noise & Land Use',
  'Attachments & Recommendation',
  'Team & Sign',
];

/* =========================================================
   HELPERS
========================================================= */

function SectionHeader({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionNumber}>
        <Text style={styles.sectionNumberText}>
          {number}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        {title}
      </Text>
    </View>
  );
}

function textValue(
  answers: Record<string, unknown>,
  key: string
) {
  return String(answers[key] ?? '');
}

function answerValue(
  answers: Record<string, unknown>,
  key: string
) {
  const raw = String(answers[key] ?? '').toLowerCase();

  if (
    answers[`${key}_yes`] === true ||
    raw === 'yes'
  ) {
    return 'yes';
  }

  if (
    answers[`${key}_no`] === true ||
    raw === 'no'
  ) {
    return 'no';
  }

  return '';
}

/* =========================================================
   YES / NO + REMARKS CARD

   IMPORTANT:
   It stores BOTH:
   - the base schema value, e.g. plot_size = "yes"
   - the desktop-compatible keys, e.g.
       plot_size_yes = true
       plot_size_no = false
   This keeps mobile and desktop in sync.
========================================================= */

function ChecklistQuestion({
  number,
  label,
  fieldKey,
  answers,
  onChange,
}: {
  number?: string;
  label: string;
  fieldKey: string;
  answers: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  const selected = answerValue(
    answers,
    fieldKey
  );

  const setAnswer = (
    next: 'yes' | 'no'
  ) => {
    const value =
      selected === next ? '' : next;

    onChange(fieldKey, value);

    onChange(
      `${fieldKey}_yes`,
      value === 'yes'
    );

    onChange(
      `${fieldKey}_no`,
      value === 'no'
    );
  };

  return (
    <View style={styles.questionCard}>
      <View style={styles.questionHeading}>
        {number ? (
          <Text style={styles.questionNumber}>
            {number}
          </Text>
        ) : null}

        <Text style={styles.questionLabel}>
          {label}
        </Text>
      </View>

      <View style={styles.answerRow}>
        <Pressable
          onPress={() => setAnswer('yes')}
          style={[
            styles.answerButton,
            selected === 'yes' &&
              styles.answerButtonSelected,
          ]}
        >
          <View
            style={[
              styles.radioOuter,
              selected === 'yes' &&
                styles.radioOuterSelected,
            ]}
          >
            {selected === 'yes' ? (
              <View
                style={styles.radioInner}
              />
            ) : null}
          </View>

          <Text
            style={[
              styles.answerText,
              selected === 'yes' &&
                styles.answerTextSelected,
            ]}
          >
            Yes
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setAnswer('no')}
          style={[
            styles.answerButton,
            selected === 'no' &&
              styles.answerButtonSelected,
          ]}
        >
          <View
            style={[
              styles.radioOuter,
              selected === 'no' &&
                styles.radioOuterSelected,
            ]}
          >
            {selected === 'no' ? (
              <View
                style={styles.radioInner}
              />
            ) : null}
          </View>

          <Text
            style={[
              styles.answerText,
              selected === 'no' &&
                styles.answerTextSelected,
            ]}
          >
            No
          </Text>
        </Pressable>
      </View>

      <Text style={styles.remarksLabel}>
        Remarks
      </Text>

      <TextInput
        value={textValue(
          answers,
          `${fieldKey}_remarks`
        )}
        onChangeText={(value) =>
          onChange(
            `${fieldKey}_remarks`,
            value
          )
        }
        multiline
        placeholder="Add remarks, measurements or observations..."
        placeholderTextColor="#64748B"
        style={styles.remarksInput}
      />
    </View>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function MastExistingForm({
  answers,
  onChange,
  latitude,
  longitude,
  capturingLocation,
  onCaptureLocation,
  currentStep,
}: Props) {
  const step = Math.min(
    Math.max(currentStep, 1),
    6
  );

  return (
    <View style={styles.wrapper}>
      {/* HERO */}

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="radio-outline"
              size={29}
              color={LAVENDER}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>
              TELECOMMUNICATIONS SITE VERIFICATION
            </Text>

            <Text style={styles.heroTitle}>
              {STEP_TITLES[step - 1]}
            </Text>

            <Text style={styles.heroSubtitle}>
              Mast / Tower Review Checklist
            </Text>
          </View>

          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>
              {step}/6
            </Text>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={{
              flex: step,
              backgroundColor: LAVENDER,
              borderRadius: 999,
            }}
          />

          {step < 6 ? (
            <View
              style={{
                flex: 6 - step,
              }}
            />
          ) : null}
        </View>
      </View>

      {/* =====================================================
          STEP 1 - SITING
      ===================================================== */}

      {step === 1 && (
        <View>
          <SectionHeader
            number="1.0"
            title="Siting"
          />

          <View style={styles.gpsCard}>
            <View style={styles.gpsHeadingRow}>
              <View style={styles.gpsIcon}>
                <Ionicons
                  name="location-outline"
                  size={21}
                  color={LAVENDER}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.gpsKicker}>
                  SITE COORDINATES
                </Text>

                <Text style={styles.gpsHelp}>
                  Capture the actual mast site location
                </Text>
              </View>
            </View>

            <Text style={styles.gpsLabel}>
              Latitude
            </Text>

            <Text style={styles.gpsValue}>
              {latitude !== null
                ? latitude.toFixed(6)
                : 'Not captured'}
            </Text>

            <Text
              style={[
                styles.gpsLabel,
                { marginTop: 12 },
              ]}
            >
              Longitude
            </Text>

            <Text style={styles.gpsValue}>
              {longitude !== null
                ? longitude.toFixed(6)
                : 'Not captured'}
            </Text>

            <Pressable
              onPress={onCaptureLocation}
              disabled={capturingLocation}
              style={[
                styles.gpsButton,
                capturingLocation && {
                  opacity: 0.6,
                },
              ]}
            >
              {capturingLocation ? (
                <ActivityIndicator
                  color={DEEP_VIOLET}
                />
              ) : (
                <Ionicons
                  name="locate-outline"
                  size={19}
                  color={DEEP_VIOLET}
                />
              )}

              <Text style={styles.gpsButtonText}>
                {capturingLocation
                  ? 'CAPTURING...'
                  : 'CAPTURE GPS'}
              </Text>
            </Pressable>
          </View>

          <ChecklistQuestion
            number="1(i)"
            label="Is plot size up to 20m x 20m?"
            fieldKey="plot_size"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="1(ii)"
            label="Is distance to nearest mast outside 400m radius?"
            fieldKey="mast_distance"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="1(iii)"
            label="Is distance to the nearest adjoining property provided?"
            fieldKey="adjoining_distance"
            answers={answers}
            onChange={onChange}
          />
        </View>
      )}

      {/* =====================================================
          STEP 2 - PROJECT
      ===================================================== */}

      {step === 2 && (
        <View>
          <SectionHeader
            number="2.0"
            title="Project"
          />

          <ChecklistQuestion
            number="2(i)"
            label="Is the type of mast provided?"
            fieldKey="mast_type"
            answers={answers}
            onChange={onChange}
          />

          <Text style={styles.groupTitle}>
            TYPE OF MAST
          </Text>

          <ChecklistQuestion
            label="Pine"
            fieldKey="pine"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            label="Palm"
            fieldKey="palm"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            label="Rooftop"
            fieldKey="rooftop"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            label="Others"
            fieldKey="others_mast"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="2(ii)"
            label="Is the height of the mast provided?"
            fieldKey="mast_height"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="2(iii)"
            label="Is it a shared facility?"
            fieldKey="shared_facility"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="2(iv)"
            label="Is it a single use facility?"
            fieldKey="single_use"
            answers={answers}
            onChange={onChange}
          />
        </View>
      )}

      {/* =====================================================
          STEP 3 - CONSULTATION
      ===================================================== */}

      {step === 3 && (
        <View>
          <SectionHeader
            number="3.0"
            title="Consultation with Neighbours"
          />

          <ChecklistQuestion
            number="3(i)"
            label="Residential: 50m individual consultation"
            fieldKey="residential_consultation"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="3(ii)"
            label="Commercial: 200m group consultation"
            fieldKey="commercial_consultation"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="3(iii)"
            label="Industrial: 200m group consultation"
            fieldKey="industrial_consultation"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="3(iv)"
            label="Others: at least 200m group consultation"
            fieldKey="other_consultation"
            answers={answers}
            onChange={onChange}
          />
        </View>
      )}

      {/* =====================================================
          STEP 4 - NOISE + ADJOINING LAND USE
      ===================================================== */}

      {step === 4 && (
        <View>
          <SectionHeader
            number="4.0"
            title="Noise"
          />

          <ChecklistQuestion
            number="4(i)"
            label="Is there a generator?"
            fieldKey="generator"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="4(ii)"
            label="Are noise abatement measures for the generator provided, such as mufflers, silencers and good shock absorbers?"
            fieldKey="noise_control"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="4(iii)"
            label="Is the generator sited three (3) metres from all adjoining properties?"
            fieldKey="generator_distance"
            answers={answers}
            onChange={onChange}
          />

          <SectionHeader
            number="5.0"
            title="Adjoining Land Uses"
          />

          <ChecklistQuestion
            number="5(i)"
            label="Is the site near a school compound?"
            fieldKey="school"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="5(ii)"
            label="If yes, is consent from the school provided?"
            fieldKey="school_consent"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="5(iii)"
            label="Is the site near a health facility?"
            fieldKey="health"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="5(iv)"
            label="If yes, is consent from the health facility provided?"
            fieldKey="health_consent"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="5(v)"
            label="Is the site near an aviation facility?"
            fieldKey="aviation"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="5(vi)"
            label="If yes, is GCAA approval provided?"
            fieldKey="gcaa"
            answers={answers}
            onChange={onChange}
          />
        </View>
      )}

      {/* =====================================================
          STEP 5 - ATTACHMENTS + RECOMMENDATION
      ===================================================== */}

      {step === 5 && (
        <View>
          <SectionHeader
            number="6.0"
            title="Attachments"
          />

          <Text style={styles.groupDescription}>
            Confirm whether each attachment is satisfactory and add any necessary remarks.
          </Text>

          <ChecklistQuestion
            number="6(i)"
            label="Site Plan"
            fieldKey="site_plan"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="6(ii)"
            label="Block Plan"
            fieldKey="block_plan"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="6(iii)"
            label="Evidence of Consultation"
            fieldKey="consultation"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="6(iv)"
            label="Lease Agreement"
            fieldKey="lease"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="6(v)"
            label="Coordinates"
            fieldKey="coordinates"
            answers={answers}
            onChange={onChange}
          />

          <ChecklistQuestion
            number="6(vi)"
            label="Photographs"
            fieldKey="photos"
            answers={answers}
            onChange={onChange}
          />

          <View style={styles.recommendationCard}>
            <View style={styles.questionHeading}>
              <Ionicons
                name="document-text-outline"
                size={21}
                color={LAVENDER}
              />

              <Text style={styles.questionLabel}>
                Recommendations
              </Text>
            </View>

            <TextInput
              value={textValue(
                answers,
                'recommendations'
              )}
              onChangeText={(value) =>
                onChange(
                  'recommendations',
                  value
                )
              }
              multiline
              placeholder="Enter the officer's recommendation..."
              placeholderTextColor="#64748B"
              style={styles.recommendationInput}
            />
          </View>
        </View>
      )}

      {/* =====================================================
          STEP 6 - TEAM & SIGN
      ===================================================== */}

      {step === 6 && (
        <View>
          <SectionHeader
            number="6/6"
            title="Inspection Team & Signatures"
          />

          <View style={styles.finalNotice}>
            <View style={styles.finalIcon}>
              <Ionicons
                name="people-outline"
                size={29}
                color={LAVENDER}
              />
            </View>

            <Text style={styles.finalTitle}>
              Field form completed
            </Text>

            <Text style={styles.finalText}>
              Add supporting officers and complete the required signatures below.
            </Text>

            <Text style={styles.finalText}>
              Save the inspection as a draft. Final review and submission will be completed from the desktop portal.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({
  wrapper: {
    gap: 14,
  },

  hero: {
    backgroundColor: DEEP_VIOLET,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: VIOLET,
    padding: 18,
  },

  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  heroIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: LAVENDER,
    backgroundColor: '#2E1065',
    alignItems: 'center',
    justifyContent: 'center',
  },

  kicker: {
    color: LAVENDER,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.35,
  },

  heroTitle: {
    color: TEXT,
    fontSize: 21,
    fontWeight: '900',
    marginTop: 4,
  },

  heroSubtitle: {
    color: '#E9D5FF',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },

  stepBadge: {
    minWidth: 50,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: LAVENDER,
    backgroundColor: '#2E1065',
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepBadgeText: {
    color: LAVENDER,
    fontSize: 12,
    fontWeight: '900',
  },

  progressTrack: {
    height: 5,
    flexDirection: 'row',
    marginTop: 17,
    backgroundColor: '#2E1065',
    overflow: 'hidden',
    borderRadius: 999,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    marginBottom: 10,
  },

  sectionNumber: {
    minWidth: 52,
    minHeight: 38,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: VIOLET,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionNumberText: {
    color: TEXT,
    fontSize: 12,
    fontWeight: '900',
  },

  sectionTitle: {
    flex: 1,
    color: TEXT,
    fontSize: 18,
    fontWeight: '900',
  },

  questionCard: {
    marginBottom: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#312E81',
    backgroundColor: CARD,
    padding: 14,
  },

  questionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 11,
  },

  questionNumber: {
    color: LAVENDER,
    fontSize: 12,
    fontWeight: '900',
  },

  questionLabel: {
    flex: 1,
    color: TEXT,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 20,
  },

  answerRow: {
    flexDirection: 'row',
    gap: 10,
  },

  answerButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: INPUT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  answerButtonSelected: {
    borderColor: LAVENDER,
    backgroundColor: '#2E1065',
  },

  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  radioOuterSelected: {
    borderColor: LAVENDER,
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: LAVENDER,
  },

  answerText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '800',
  },

  answerTextSelected: {
    color: TEXT,
  },

  remarksLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 12,
    marginBottom: 7,
  },

  remarksInput: {
    minHeight: 76,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: INPUT,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: TEXT,
    fontSize: 13,
    textAlignVertical: 'top',
  },

  groupTitle: {
    color: LAVENDER,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginTop: 6,
    marginBottom: 10,
  },

  groupDescription: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },

  gpsCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: VIOLET,
    backgroundColor: '#1E1B4B',
    padding: 16,
    marginBottom: 14,
  },

  gpsHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },

  gpsIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#2E1065',
    alignItems: 'center',
    justifyContent: 'center',
  },

  gpsKicker: {
    color: LAVENDER,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  gpsHelp: {
    color: MUTED,
    fontSize: 11,
    marginTop: 2,
  },

  gpsLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '700',
  },

  gpsValue: {
    color: TEXT,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },

  gpsButton: {
    marginTop: 16,
    minHeight: 49,
    borderRadius: 14,
    backgroundColor: LAVENDER,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  gpsButtonText: {
    color: DEEP_VIOLET,
    fontSize: 12,
    fontWeight: '900',
  },

  recommendationCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: VIOLET,
    backgroundColor: '#1E1B4B',
    padding: 15,
    marginTop: 4,
  },

  recommendationInput: {
    minHeight: 120,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#4C1D95',
    backgroundColor: INPUT,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: TEXT,
    fontSize: 13,
    textAlignVertical: 'top',
  },

  finalNotice: {
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: VIOLET,
    backgroundColor: '#1E1B4B',
    padding: 24,
  },

  finalIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: LAVENDER,
    backgroundColor: '#2E1065',
    alignItems: 'center',
    justifyContent: 'center',
  },

  finalTitle: {
    color: TEXT,
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 14,
  },

  finalText: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
});