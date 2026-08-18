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
   CAR WASH THEME
========================================================= */

const TEAL = '#0F6B78';
const DEEP_TEAL = '#0B3F49';
const AQUA = '#2DD4BF';

const BG = '#020617';
const CARD = '#0F172A';
const INPUT = '#111827';

const TEXT = '#F8FAFC';
const MUTED = '#94A3B8';
const BORDER = '#1E3A3A';

const STEP_TITLES = [
  'Company & Site',
  'Operational Issues',
  'Water & Wastewater',
  'Waste Management',
  'Documents',
  'Team & Sign',
];

/* =========================================================
   SECTION HEADER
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

/* =========================================================
   FIELD LABEL
========================================================= */

function FieldLabel({
  number,
  label,
}: {
  number?: string;
  label: string;
}) {
  return (
    <View style={styles.labelRow}>
      {number ? (
        <Text style={styles.questionNumber}>
          {number}
        </Text>
      ) : null}

      <Text style={styles.fieldLabel}>
        {label}
      </Text>
    </View>
  );
}

/* =========================================================
   INPUT
========================================================= */

function InputField({
  number,
  label,
  value,
  onChangeText,
  multiline = false,
  keyboardType = 'default',
  placeholder,
}: {
  number?: string;
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?:
    | 'default'
    | 'numeric'
    | 'phone-pad'
    | 'email-address';
  placeholder?: string;
}) {
  return (
    <View style={styles.fieldCard}>
      <FieldLabel
        number={number}
        label={label}
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        style={[
          styles.input,
          multiline && styles.textArea,
        ]}
      />
    </View>
  );
}

/* =========================================================
   CHECK OPTION
========================================================= */

function CheckOption({
  label,
  checked,
  onPress,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.checkOption,
        checked && styles.checkOptionSelected,
      ]}
    >
      <View
        style={[
          styles.checkBox,
          checked && styles.checkBoxSelected,
        ]}
      >
        {checked ? (
          <Ionicons
            name="checkmark"
            size={15}
            color="#022C22"
          />
        ) : null}
      </View>

      <Text
        style={[
          styles.checkOptionText,
          checked &&
            styles.checkOptionTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/* =========================================================
   SINGLE CHOICE
========================================================= */

function SingleChoice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.fieldCard}>
      <FieldLabel label={label} />

      <View style={styles.choiceRow}>
        {options.map((option) => {
          const selected =
            value.toLowerCase() ===
            option.toLowerCase();

          return (
            <Pressable
              key={option}
              onPress={() =>
                onChange(
                  selected ? '' : option
                )
              }
              style={[
                styles.choiceButton,
                selected &&
                  styles.choiceButtonSelected,
              ]}
            >
              <View
                style={[
                  styles.radioOuter,
                  selected &&
                    styles.radioOuterSelected,
                ]}
              >
                {selected ? (
                  <View
                    style={styles.radioInner}
                  />
                ) : null}
              </View>

              <Text
                style={[
                  styles.choiceText,
                  selected &&
                    styles.choiceTextSelected,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function CarWashExistingForm({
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

  const textValue = (key: string) =>
    String(answers[key] ?? '');

  const boolValue = (key: string) =>
    answers[key] === true;

  const toggle = (key: string) =>
    onChange(
      key,
      !boolValue(key)
    );

  return (
    <View style={styles.wrapper}>
      {/* =====================================================
          HERO
      ===================================================== */}

      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="water-outline"
              size={28}
              color={AQUA}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>
              CAR WASH SITE VERIFICATION
            </Text>

            <Text style={styles.heroTitle}>
              {STEP_TITLES[step - 1]}
            </Text>

            <Text style={styles.heroSubtitle}>
              Official Existing Undertaking
              Screening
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
              backgroundColor: AQUA,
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
          STEP 1
          COMPANY + LOCATION + PERMITS + WORKFORCE
      ===================================================== */}

      {step === 1 && (
        <View>
          <SectionHeader
            number="1.0"
            title="Company Profile"
          />

          <InputField
            number="1.1"
            label="Name of Car Washing Bay"
            value={textValue(
              'car_wash_name'
            )}
            onChangeText={(value) =>
              onChange(
                'car_wash_name',
                value
              )
            }
          />

          <InputField
            number="1.2"
            label="Facility Management Company"
            value={textValue(
              'management_company'
            )}
            onChangeText={(value) =>
              onChange(
                'management_company',
                value
              )
            }
          />

          <InputField
            number="1.3"
            label="Year of Establishment"
            value={textValue(
              'year_established'
            )}
            keyboardType="numeric"
            onChangeText={(value) =>
              onChange(
                'year_established',
                value
              )
            }
          />

          <InputField
            label="Date of Last Permit"
            value={textValue(
              'date_last_permit'
            )}
            placeholder="YYYY-MM-DD"
            onChangeText={(value) =>
              onChange(
                'date_last_permit',
                value
              )
            }
          />

          <InputField
            number="1.4"
            label="Contact Person"
            value={textValue(
              'contact_person'
            )}
            onChangeText={(value) =>
              onChange(
                'contact_person',
                value
              )
            }
          />

          <InputField
            label="Position"
            value={textValue('position')}
            onChangeText={(value) =>
              onChange(
                'position',
                value
              )
            }
          />

          <InputField
            number="1.5"
            label="Address"
            value={textValue('address_1')}
            onChangeText={(value) =>
              onChange(
                'address_1',
                value
              )
            }
          />

          <InputField
            label="Address Line 2"
            value={textValue('address_2')}
            onChangeText={(value) =>
              onChange(
                'address_2',
                value
              )
            }
          />

          <InputField
            label="Address Line 3"
            value={textValue('address_3')}
            onChangeText={(value) =>
              onChange(
                'address_3',
                value
              )
            }
          />

          <InputField
            label="Telephone"
            value={textValue('tel')}
            keyboardType="phone-pad"
            onChangeText={(value) =>
              onChange(
                'tel',
                value
              )
            }
          />

          <InputField
            label="Fax"
            value={textValue('fax')}
            onChangeText={(value) =>
              onChange(
                'fax',
                value
              )
            }
          />

          <InputField
            label="Email"
            value={textValue('email')}
            keyboardType="email-address"
            onChangeText={(value) =>
              onChange(
                'email',
                value
              )
            }
          />

          {/* LOCATION */}

          <SectionHeader
            number="1.6"
            title="Location of Facility"
          />

          <InputField
            label="Location of Facility"
            value={textValue(
              'facility_location'
            )}
            onChangeText={(value) =>
              onChange(
                'facility_location',
                value
              )
            }
          />

          <InputField
            label="Landtake"
            value={textValue('landtake')}
            onChangeText={(value) =>
              onChange(
                'landtake',
                value
              )
            }
          />

          <InputField
            label="Town"
            value={textValue('town')}
            onChangeText={(value) =>
              onChange(
                'town',
                value
              )
            }
          />

          <InputField
            label="District"
            value={textValue('district')}
            onChangeText={(value) =>
              onChange(
                'district',
                value
              )
            }
          />

          <InputField
            label="Region"
            value={textValue('region')}
            onChangeText={(value) =>
              onChange(
                'region',
                value
              )
            }
          />

          {/* SITE SURROUNDINGS */}

          <Text style={styles.groupTitle}>
            SITE SURROUNDINGS
          </Text>

          <InputField
            label="To the East"
            value={textValue('site_east')}
            onChangeText={(value) =>
              onChange(
                'site_east',
                value
              )
            }
          />

          <InputField
            label="To the West"
            value={textValue('site_west')}
            onChangeText={(value) =>
              onChange(
                'site_west',
                value
              )
            }
          />

          <InputField
            label="To the North"
            value={textValue('site_north')}
            onChangeText={(value) =>
              onChange(
                'site_north',
                value
              )
            }
          />

          <InputField
            label="To the South"
            value={textValue('site_south')}
            onChangeText={(value) =>
              onChange(
                'site_south',
                value
              )
            }
          />

          {/* GPS */}

          <View style={styles.gpsCard}>
            <View style={styles.gpsHeadingRow}>
              <View style={styles.gpsIcon}>
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={AQUA}
                />
              </View>

              <View>
                <Text style={styles.gpsKicker}>
                  SITE COORDINATES
                </Text>

                <Text style={styles.gpsHelp}>
                  Capture the facility location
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
                  color="#022C22"
                />
              ) : (
                <Ionicons
                  name="locate-outline"
                  size={19}
                  color="#022C22"
                />
              )}

              <Text
                style={styles.gpsButtonText}
              >
                {capturingLocation
                  ? 'CAPTURING...'
                  : 'CAPTURE GPS'}
              </Text>
            </Pressable>
          </View>

          <InputField
            label="Geographical Coordinates"
            value={
              textValue(
                'geo_coordinates'
              ) ||
              (latitude !== null &&
              longitude !== null
                ? `${latitude}, ${longitude}`
                : '')
            }
            onChangeText={(value) =>
              onChange(
                'geo_coordinates',
                value
              )
            }
          />

          {/* PERMITS */}

          <SectionHeader
            number="1.7"
            title="Permits / Licences & Certificates"
          />

          <CheckOption
            label="EPA Environmental Permit"
            checked={boolValue(
              'environmental_permit'
            )}
            onPress={() =>
              toggle(
                'environmental_permit'
              )
            }
          />

          <CheckOption
            label="EPA Environmental Certificate"
            checked={boolValue(
              'environmental_certificate'
            )}
            onPress={() =>
              toggle(
                'environmental_certificate'
              )
            }
          />

          <CheckOption
            label="Development / Building Permit"
            checked={boolValue(
              'development_building_permit'
            )}
            onPress={() =>
              toggle(
                'development_building_permit'
              )
            }
          />

          <CheckOption
            label="District / Metro Operational Licence"
            checked={boolValue(
              'district_operational_license'
            )}
            onPress={() =>
              toggle(
                'district_operational_license'
              )
            }
          />

          {/* WORKFORCE */}

          <SectionHeader
            number="1.8"
            title="Work Force"
          />

          <InputField
            label="Number of Workers"
            value={textValue(
              'work_force'
            )}
            keyboardType="numeric"
            onChangeText={(value) =>
              onChange(
                'work_force',
                value
              )
            }
          />

          <InputField
            number="1.9"
            label="Nearness to a Water Body"
            value={textValue(
              'nearness_water_body'
            )}
            onChangeText={(value) =>
              onChange(
                'nearness_water_body',
                value
              )
            }
          />
        </View>
      )}

      {/* =====================================================
          STEP 2
          OPERATIONAL ISSUES
      ===================================================== */}

      {step === 2 && (
        <View>
          <SectionHeader
            number="2.0"
            title="Operational Issues"
          />

          <InputField
            number="2.1"
            label="Number of Ramps"
            value={textValue(
              'number_of_ramps'
            )}
            keyboardType="numeric"
            onChangeText={(value) =>
              onChange(
                'number_of_ramps',
                value
              )
            }
          />

          <InputField
            number="2.2"
            label="Detergent Used"
            value={textValue(
              'detergent_used'
            )}
            onChangeText={(value) =>
              onChange(
                'detergent_used',
                value
              )
            }
          />

          <View style={styles.infoCard}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={AQUA}
            />

            <Text style={styles.infoText}>
              Record the actual site
              condition observed during
              inspection.
            </Text>
          </View>
        </View>
      )}

      {/* =====================================================
          STEP 3
          WATER + WASTEWATER
      ===================================================== */}

      {step === 3 && (
        <View>
          <SectionHeader
            number="2.3"
            title="Water Storage & Wastewater"
          />

          <SingleChoice
            label="Storage Tank Available?"
            value={textValue(
              'storage_tank_available'
            )}
            options={[
              'Yes',
              'No',
            ]}
            onChange={(value) =>
              onChange(
                'storage_tank_available',
                value
              )
            }
          />

          <InputField
            label="Storage Tank Capacity"
            value={textValue(
              'storage_tank_capacity'
            )}
            onChangeText={(value) =>
              onChange(
                'storage_tank_capacity',
                value
              )
            }
          />

          <InputField
            label="Approximate Quantity of Wastewater Discharged"
            value={textValue(
              'wastewater_quantity'
            )}
            onChangeText={(value) =>
              onChange(
                'wastewater_quantity',
                value
              )
            }
          />

          <SectionHeader
            number="2.4"
            title="Drainage System"
          />

          <SingleChoice
            label="Drainage System Available?"
            value={textValue(
              'drainage_system_available'
            )}
            options={[
              'Yes',
              'No',
            ]}
            onChange={(value) =>
              onChange(
                'drainage_system_available',
                value
              )
            }
          />

          <InputField
            label="Describe How Wastewater is Discharged"
            value={textValue(
              'wastewater_discharge_description'
            )}
            multiline
            onChangeText={(value) =>
              onChange(
                'wastewater_discharge_description',
                value
              )
            }
          />

          <View style={styles.waterNotice}>
            <View style={styles.waterNoticeIcon}>
              <Ionicons
                name="water-outline"
                size={24}
                color={AQUA}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.waterNoticeTitle}>
                Wastewater observation
              </Text>

              <Text style={styles.waterNoticeText}>
                Confirm how wash water
                leaves the facility and
                where it ultimately
                discharges.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* =====================================================
          STEP 4
          WASTE MANAGEMENT
      ===================================================== */}

      {step === 4 && (
        <View>
          <SectionHeader
            number="3.0"
            title="Waste Management"
          />

          <InputField
            label="Sanitary Waste Management"
            value={textValue(
              'sanitary_waste_management'
            )}
            multiline
            onChangeText={(value) =>
              onChange(
                'sanitary_waste_management',
                value
              )
            }
          />

          <InputField
            label="Solid Waste Management"
            value={textValue(
              'solid_waste_management'
            )}
            multiline
            onChangeText={(value) =>
              onChange(
                'solid_waste_management',
                value
              )
            }
          />

          <View style={styles.managementCard}>
            <Ionicons
              name="leaf-outline"
              size={24}
              color={AQUA}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.managementTitle}>
                Environmental management
              </Text>

              <Text style={styles.managementText}>
                Capture the actual
                management practices
                observed at the car washing
                facility.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* =====================================================
          STEP 5
          DOCUMENTS
      ===================================================== */}

      {step === 5 && (
        <View>
          <SectionHeader
            number="4.0"
            title="Documents to Attach"
          />

          <Text style={styles.groupDescription}>
            Confirm which supporting
            documents are available for
            the facility.
          </Text>

          <CheckOption
            label="Environmental Permit Attached"
            checked={boolValue(
              'environmental_permit_attached'
            )}
            onPress={() =>
              toggle(
                'environmental_permit_attached'
              )
            }
          />

          <CheckOption
            label="Operational Permit Attached"
            checked={boolValue(
              'operational_permit_attached'
            )}
            onPress={() =>
              toggle(
                'operational_permit_attached'
              )
            }
          />

          <CheckOption
            label="Pictures of the Facility Attached"
            checked={boolValue(
              'facility_photos_attached'
            )}
            onPress={() =>
              toggle(
                'facility_photos_attached'
              )
            }
          />

          <View style={styles.documentNotice}>
            <View style={styles.documentIcon}>
              <Ionicons
                name="documents-outline"
                size={25}
                color={AQUA}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.documentTitle}>
                Field documents
              </Text>

              <Text style={styles.documentText}>
                Confirm the documents
                inspected or photographed
                before proceeding to the
                inspection team and
                signatures.
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* =====================================================
          STEP 6
          TEAM + SIGN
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
                color={AQUA}
              />
            </View>

            <Text style={styles.finalTitle}>
              Field form completed
            </Text>

            <Text style={styles.finalText}>
              Add supporting officers and
              complete the required
              signatures below.
            </Text>

            <Text style={styles.finalText}>
              Save the inspection as a
              draft. Final review and
              submission will be completed
              from the desktop portal.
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

  /* HERO */

  hero: {
    backgroundColor: DEEP_TEAL,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: TEAL,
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
    borderColor: AQUA,
    backgroundColor: '#042F2E',
    alignItems: 'center',
    justifyContent: 'center',
  },

  kicker: {
    color: AQUA,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },

  heroTitle: {
    color: TEXT,
    fontSize: 21,
    fontWeight: '900',
    marginTop: 4,
  },

  heroSubtitle: {
    color: '#CCFBF1',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },

  stepBadge: {
    minWidth: 50,
    height: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AQUA,
    backgroundColor: '#042F2E',
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepBadgeText: {
    color: AQUA,
    fontSize: 12,
    fontWeight: '900',
  },

  progressTrack: {
    height: 5,
    flexDirection: 'row',
    marginTop: 17,
    backgroundColor: '#042F2E',
    overflow: 'hidden',
    borderRadius: 999,
  },

  /* SECTION */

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
    backgroundColor: TEAL,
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

  /* FIELDS */

  fieldCard: {
    marginBottom: 10,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#1E293B',
    backgroundColor: CARD,
    padding: 14,
  },

  labelRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 9,
  },

  questionNumber: {
    color: AQUA,
    fontSize: 12,
    fontWeight: '900',
  },

  fieldLabel: {
    flex: 1,
    color: TEXT,
    fontSize: 13,
    fontWeight: '800',
  },

  input: {
    minHeight: 47,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: INPUT,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: TEXT,
    fontSize: 14,
  },

  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },

  /* CHECKS */

  checkOption: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: CARD,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 9,
  },

  checkOptionSelected: {
    borderColor: AQUA,
    backgroundColor: '#063D3A',
  },

  checkBox: {
    width: 23,
    height: 23,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkBoxSelected: {
    borderColor: AQUA,
    backgroundColor: AQUA,
  },

  checkOptionText: {
    flex: 1,
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
  },

  checkOptionTextSelected: {
    color: TEXT,
  },

  /* SINGLE CHOICE */

  choiceRow: {
    flexDirection: 'row',
    gap: 10,
  },

  choiceButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: INPUT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  choiceButtonSelected: {
    borderColor: AQUA,
    backgroundColor: '#063D3A',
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
    borderColor: AQUA,
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: AQUA,
  },

  choiceText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '800',
  },

  choiceTextSelected: {
    color: TEXT,
  },

  /* GROUP */

  groupTitle: {
    color: AQUA,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginTop: 8,
    marginBottom: 9,
  },

  groupDescription: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 14,
  },

  /* GPS */

  gpsCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: TEAL,
    backgroundColor: '#042F2E',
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
    backgroundColor: '#064E3B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  gpsKicker: {
    color: AQUA,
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
    backgroundColor: AQUA,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  gpsButtonText: {
    color: '#022C22',
    fontSize: 12,
    fontWeight: '900',
  },

  /* INFORMATION */

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: TEAL,
    backgroundColor: '#042F2E',
    padding: 15,
  },

  infoText: {
    flex: 1,
    color: '#CCFBF1',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },

  /* WATER NOTICE */

  waterNotice: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: TEAL,
    backgroundColor: '#042F2E',
    padding: 16,
    marginTop: 4,
  },

  waterNoticeIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#064E3B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  waterNoticeTitle: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '900',
  },

  waterNoticeText: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  /* MANAGEMENT */

  managementCard: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: TEAL,
    backgroundColor: '#042F2E',
    padding: 16,
  },

  managementTitle: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '900',
  },

  managementText: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  /* DOCUMENTS */

  documentNotice: {
    marginTop: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: TEAL,
    backgroundColor: '#042F2E',
    padding: 16,
    flexDirection: 'row',
    gap: 12,
  },

  documentIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#064E3B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  documentTitle: {
    color: TEXT,
    fontSize: 14,
    fontWeight: '900',
  },

  documentText: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 4,
  },

  /* FINAL */

  finalNotice: {
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: TEAL,
    backgroundColor: '#042F2E',
    padding: 24,
  },

  finalIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AQUA,
    backgroundColor: '#064E3B',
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