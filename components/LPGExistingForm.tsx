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

const ORANGE = '#C2410C';
const DEEP_ORANGE = '#431407';
const AMBER = '#F59E0B';
const BG = '#020617';
const CARD = '#07111F';
const INPUT = '#0B1628';
const TEXT = '#F8FAFC';
const MUTED = '#94A3B8';
const BORDER = '#7C2D12';

const STEP_TITLES = [
  'Company Profile',
  'Site & Services',
  'Infrastructure & Utilities',
  'Impact & Emergency Response',
  'Monitoring & Recommendations',
  'Team & Sign',
];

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
        <Text style={styles.sectionNumberText}>{number}</Text>
      </View>

      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function FieldLabel({
  label,
  number,
}: {
  label: string;
  number?: string;
}) {
  return (
    <View style={styles.labelRow}>
      {number ? (
        <Text style={styles.questionNumber}>{number}</Text>
      ) : null}

      <Text style={styles.fieldLabel}>{label}</Text>
    </View>
  );
}

function InputField({
  label,
  number,
  value,
  onChangeText,
  multiline = false,
  keyboardType = 'default',
  placeholder,
}: {
  label: string;
  number?: string;
  value: string;
  onChangeText: (value: string) => void;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
  placeholder?: string;
}) {
  return (
    <View style={styles.fieldCard}>
      <FieldLabel label={label} number={number} />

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
            color="#020617"
          />
        ) : null}
      </View>

      <Text
        style={[
          styles.checkOptionText,
          checked && styles.checkOptionTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function YesNoField({
  label,
  number,
  yesKey,
  noKey,
  answers,
  onChange,
}: {
  label: string;
  number?: string;
  yesKey: string;
  noKey: string;
  answers: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  const yes = answers[yesKey] === true;
  const no = answers[noKey] === true;

  return (
    <View style={styles.fieldCard}>
      <FieldLabel label={label} number={number} />

      <View style={styles.choiceRow}>
        <CheckOption
          label="Yes"
          checked={yes}
          onPress={() => {
            onChange(yesKey, !yes);

            if (!yes) {
              onChange(noKey, false);
            }
          }}
        />

        <CheckOption
          label="No"
          checked={no}
          onPress={() => {
            onChange(noKey, !no);

            if (!no) {
              onChange(yesKey, false);
            }
          }}
        />
      </View>
    </View>
  );
}

export default function LPGExistingForm({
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
    onChange(key, !boolValue(key));

  return (
    <View style={styles.wrapper}>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="flame-outline"
              size={27}
              color={AMBER}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>
              LPG SITE VERIFICATION
            </Text>

            <Text style={styles.heroTitle}>
              {STEP_TITLES[step - 1]}
            </Text>

            <Text style={styles.heroSubtitle}>
              Official Existing Undertaking Screening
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
              backgroundColor: AMBER,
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

      {/* STEP 1 */}
      {step === 1 && (
        <View>
          <SectionHeader
            number="1.0"
            title="Company Profile"
          />

          <InputField
            label="Date of Inspection"
            value={textValue('inspection_date')}
            onChangeText={(value) =>
              onChange('inspection_date', value)
            }
            placeholder="YYYY-MM-DD"
          />

          <InputField
            number="1.1"
            label="Name of Service Station"
            value={textValue('service_station_name')}
            onChangeText={(value) =>
              onChange('service_station_name', value)
            }
          />

          <InputField
            number="1.2"
            label="Year of Establishment"
            value={textValue('year_established')}
            onChangeText={(value) =>
              onChange('year_established', value)
            }
            keyboardType="numeric"
          />

          <InputField
            number="1.3"
            label="Parent Oil Marketing Company"
            value={textValue('parent_oil_company')}
            onChangeText={(value) =>
              onChange('parent_oil_company', value)
            }
          />

          <InputField
            number="1.4"
            label="Location"
            value={textValue('location')}
            onChangeText={(value) =>
              onChange('location', value)
            }
          />

          <InputField
            number="1.5"
            label="Contact Person"
            value={textValue('contact_person')}
            onChangeText={(value) =>
              onChange('contact_person', value)
            }
          />

          <InputField
            label="Position"
            value={textValue('position')}
            onChangeText={(value) =>
              onChange('position', value)
            }
          />

          <InputField
            number="1.6"
            label="Address Line 1"
            value={textValue('address_1')}
            onChangeText={(value) =>
              onChange('address_1', value)
            }
          />

          <InputField
            label="Address Line 2"
            value={textValue('address_2')}
            onChangeText={(value) =>
              onChange('address_2', value)
            }
          />

          <InputField
            label="Address Line 3"
            value={textValue('address_3')}
            onChangeText={(value) =>
              onChange('address_3', value)
            }
          />

          <InputField
            label="Telephone"
            value={textValue('telephone')}
            onChangeText={(value) =>
              onChange('telephone', value)
            }
            keyboardType="phone-pad"
          />

          <InputField
            label="Fax"
            value={textValue('fax')}
            onChangeText={(value) =>
              onChange('fax', value)
            }
          />

          <InputField
            label="E-mail"
            value={textValue('email')}
            onChangeText={(value) =>
              onChange('email', value)
            }
            keyboardType="email-address"
          />

          <SectionHeader
            number="1.7"
            title="Permits, Licences & Certificates"
          />

          {[
            ['EPA Environmental Permit', 'environmental_permit'],
            ['EPA Environmental Certificate', 'environmental_certificate'],
            ['GNFS Fire Permit', 'fire_permit'],
            ['GNFS Fire Certificate', 'fire_certificate'],
            ['Non-Destructive Test Certificate', 'ndt_certificate'],
            ['Ghana Standards Certificate', 'gsb_certificate'],
            ['NPA Construction Permit', 'construction_permit'],
            ['NPA Operational Permit', 'operational_permit'],
            ['Development Permit', 'development_permit'],
            ['Building Permit', 'building_permit'],
            ['FID Certificate', 'fid_certificate'],
            ['Valid Insurance Certificate', 'insurance_certificate'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <SectionHeader
            number="GPS"
            title="Site Coordinates"
          />

          <View style={styles.gpsCard}>
            <Text style={styles.gpsLabel}>
              Latitude
            </Text>

            <Text style={styles.gpsValue}>
              {latitude !== null
                ? latitude.toFixed(6)
                : 'Not captured'}
            </Text>

            <Text style={[styles.gpsLabel, { marginTop: 12 }]}>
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
                <ActivityIndicator color="#020617" />
              ) : (
                <Ionicons
                  name="location-outline"
                  size={19}
                  color="#020617"
                />
              )}

              <Text style={styles.gpsButtonText}>
                {capturingLocation
                  ? 'CAPTURING...'
                  : 'CAPTURE GPS'}
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <View>
          <SectionHeader
            number="2.0"
            title="Site Description"
          />

          <YesNoField
            label="Has there been changes in adjacent land uses?"
            yesKey="adjacent_land_uses_changed_yes"
            noKey="adjacent_land_uses_changed_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="If yes, are the changes compatible with the facility?"
            yesKey="adjacent_compatible_yes"
            noKey="adjacent_compatible_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            number="2.3"
            label="Current Zoning"
            value={textValue('current_zoning')}
            onChangeText={(value) =>
              onChange('current_zoning', value)
            }
          />

          <InputField
            number="2.4"
            label="Approximate distance to nearest facility / water body"
            value={textValue(
              'nearest_facility_distance'
            )}
            onChangeText={(value) =>
              onChange(
                'nearest_facility_distance',
                value
              )
            }
          />

          <SectionHeader
            number="3.0"
            title="Services & Facilities Provided"
          />

          {[
            ['LPG Re-filling', 'lpg_refilling'],
            ['Auto Gas Dispensing', 'auto_gas_dispensing'],
            ['Sale of Filled LPG Cylinders', 'sale_filled_cylinders'],
            ['Sale of LPG Bottles & Accessories', 'sale_accessories'],
            ['Offices', 'offices'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            label="Other Services"
            value={textValue('other_services')}
            onChangeText={(value) =>
              onChange('other_services', value)
            }
          />

          <SectionHeader
            number="3.1"
            title="Storage Tanks"
          />

          <InputField
            label="Number and Capacity of Storage Tanks"
            value={textValue('tank_capacity')}
            onChangeText={(value) =>
              onChange('tank_capacity', value)
            }
          />

          <InputField
            label="Year of Installation"
            value={textValue('installation_year')}
            onChangeText={(value) =>
              onChange('installation_year', value)
            }
            keyboardType="numeric"
          />

          <InputField
            label="Year of Replacement"
            value={textValue('replacement_year')}
            onChangeText={(value) =>
              onChange('replacement_year', value)
            }
            keyboardType="numeric"
          />

          <SectionHeader
            number="3.2"
            title="Safety Accessories"
          />

          {[
            ['Temperature Gauge', 'temperature_gauge'],
            ['Pressure Gauge', 'pressure_gauge'],
            ['Sight Glass / Liquid Level Gauge', 'sight_glass'],
            ['Safety Relief / Emergency Shut-off Valve', 'safety_relief_valve'],
            ['Bottom Drained Valve', 'bottom_drained_valve'],
            ['Water Sprinklers', 'water_sprinklers'],
            ['Pressure Balancer', 'pressure_balancer'],
            ['Stairway and Platform', 'stairway_platform'],
            ['Grounding / Earthing', 'grounding'],
            ['Flame / Fire Arresters', 'flame_arresters'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            number="3.5"
            label="Number of Workers"
            value={textValue('number_of_workers')}
            onChangeText={(value) =>
              onChange('number_of_workers', value)
            }
            keyboardType="numeric"
          />
        </View>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <View>
          <SectionHeader
            number="4.0"
            title="Infrastructure & Utilities"
          />

          <Text style={styles.subHeading}>
            4.1 Water Sources
          </Text>

          {[
            ['GWC / GWCL', 'gwc'],
            ['Water Tanker Service', 'water_tanker'],
            ['Well / Borehole', 'well_borehole'],
            ['Overhead Water Reservoir', 'overhead_reservoir'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            label="Other Water Source"
            value={textValue('water_other')}
            onChangeText={(value) =>
              onChange('water_other', value)
            }
          />

          <Text style={styles.subHeading}>
            4.2 Power Sources
          </Text>

          <CheckOption
            label="ECG"
            checked={boolValue('ecg')}
            onPress={() => toggle('ecg')}
          />

          <CheckOption
            label="Stand-by Generator"
            checked={boolValue('standby_generator')}
            onPress={() =>
              toggle('standby_generator')
            }
          />

          <InputField
            label="Other Power Source"
            value={textValue('power_other')}
            onChangeText={(value) =>
              onChange('power_other', value)
            }
          />

          <SectionHeader
            number="4.3"
            title="Forecourt Facilities"
          />

          <YesNoField
            number="4.3.1"
            label="Site Drainage System Available?"
            yesKey="site_drainage_available"
            noKey="site_drainage_not_available"
            answers={answers}
            onChange={onChange}
          />

          <View style={styles.fieldCard}>
            <FieldLabel
              number="4.3.2"
              label="Forecourt Condition"
            />

            <View style={styles.choiceRow}>
              <CheckOption
                label="Paved"
                checked={boolValue('forecourt_paved')}
                onPress={() => {
                  const next =
                    !boolValue('forecourt_paved');

                  onChange(
                    'forecourt_paved',
                    next
                  );

                  if (next) {
                    onChange(
                      'forecourt_unpaved',
                      false
                    );
                  }
                }}
              />

              <CheckOption
                label="Unpaved"
                checked={boolValue(
                  'forecourt_unpaved'
                )}
                onPress={() => {
                  const next =
                    !boolValue(
                      'forecourt_unpaved'
                    );

                  onChange(
                    'forecourt_unpaved',
                    next
                  );

                  if (next) {
                    onChange(
                      'forecourt_paved',
                      false
                    );
                  }
                }}
              />
            </View>
          </View>

          <InputField
            label="Other Forecourt Details"
            value={textValue('forecourt_other')}
            onChangeText={(value) =>
              onChange('forecourt_other', value)
            }
          />

          <InputField
            number="4.3.3"
            label="Number of Washrooms"
            value={textValue('number_of_washrooms')}
            onChangeText={(value) =>
              onChange(
                'number_of_washrooms',
                value
              )
            }
            keyboardType="numeric"
          />

          <InputField
            number="4.3.4"
            label="Condition of Washroom(s)"
            value={textValue('washroom_condition')}
            onChangeText={(value) =>
              onChange(
                'washroom_condition',
                value
              )
            }
          />

          <YesNoField
            number="4.3.5"
            label="Forecourt divided into restricted and public areas?"
            yesKey="restricted_public_areas_yes"
            noKey="restricted_public_areas_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            number="4.3.6"
            label="Emergency procedures displayed?"
            yesKey="emergency_procedures_yes"
            noKey="emergency_procedures_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            number="4.3.7"
            label="Facility fenced?"
            yesKey="facility_fenced_yes"
            noKey="facility_fenced_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            number="4.3.8"
            label="Comments and Observations"
            value={textValue(
              'comments_observations'
            )}
            onChangeText={(value) =>
              onChange(
                'comments_observations',
                value
              )
            }
            multiline
          />
        </View>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <View>
          <SectionHeader
            number="5.0"
            title="Management of Impacts"
          />

          <Text style={styles.subHeading}>
            5.1 Traffic Management
          </Text>

          <YesNoField
            label="Access to Facility: Entry and Exit"
            yesKey="access_entry_exit_yes"
            noKey="access_entry_exit_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Parking Spaces / Capacity"
            value={textValue('parking_capacity')}
            onChangeText={(value) =>
              onChange('parking_capacity', value)
            }
          />

          <InputField
            label="Number of Accidents in the Last Year"
            value={textValue('accidents_last_year')}
            onChangeText={(value) =>
              onChange(
                'accidents_last_year',
                value
              )
            }
            keyboardType="numeric"
          />

          <Text style={styles.subHeading}>
            5.2 Occupational Health & Safety
          </Text>

          <YesNoField
            number="5.2.1"
            label="Have attendants received Environment, Health and Safety training?"
            yesKey="ehs_training_yes"
            noKey="ehs_training_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            number="5.2.2"
            label="First Aid Kit Available?"
            yesKey="first_aid_kit_yes"
            noKey="first_aid_kit_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            number="5.2.3"
            label="Emergency Assembly Point Available?"
            yesKey="assembly_point_yes"
            noKey="assembly_point_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            number="5.2.4"
            label="Protective Clothing Available"
            value={textValue('protective_clothing')}
            onChangeText={(value) =>
              onChange(
                'protective_clothing',
                value
              )
            }
            multiline
          />

          <SectionHeader
            number="5.3"
            title="Fire Fighting Equipment"
          />

          {[
            ['Smoke Detectors', 'smoke_detectors'],
            ['Fire Alarms', 'fire_alarms'],
            ['Fire Hydrants', 'fire_hydrants'],
            ['Hose Reels', 'hose_reels'],
            ['Warning Notices / Signs', 'warning_notices'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <SectionHeader
            number="5.4"
            title="Emergency Response Measures"
          />

          <YesNoField
            label="Procedures for handling gas leaks and explosions?"
            yesKey="leak_explosion_procedure_yes"
            noKey="leak_explosion_procedure_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Emergency Response Plan available?"
            yesKey="emergency_response_plan_yes"
            noKey="emergency_response_plan_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Have staff received training in fire fighting?"
            yesKey="fire_fighting_training_yes"
            noKey="fire_fighting_training_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Number of Fire Drills in a Year"
            value={textValue('fire_drills')}
            onChangeText={(value) =>
              onChange('fire_drills', value)
            }
            keyboardType="numeric"
          />

          <YesNoField
            label="Have staff received training in gas leak management?"
            yesKey="gas_leak_training_yes"
            noKey="gas_leak_training_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Have attendants received training in safe product handling?"
            yesKey="safe_product_training_yes"
            noKey="safe_product_training_no"
            answers={answers}
            onChange={onChange}
          />
        </View>
      )}

      {/* STEP 5 */}
      {step === 5 && (
        <View>
          <SectionHeader
            number="6.0"
            title="Environmental Monitoring"
          />

          <Text style={styles.subHeading}>
            6.1 Record Keeping
          </Text>

          <YesNoField
            label="Gas Leaks and Explosion Records"
            yesKey="gas_leak_records_yes"
            noKey="gas_leak_records_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Solid Waste Disposal Records"
            yesKey="solid_waste_records_yes"
            noKey="solid_waste_records_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Accident Records"
            yesKey="accident_records_yes"
            noKey="accident_records_no"
            answers={answers}
            onChange={onChange}
          />

          <Text style={styles.subHeading}>
            6.3 Investigation Reports
          </Text>

          <YesNoField
            label="Accident Reports — Fire, Leaks, etc."
            yesKey="accident_reports_yes"
            noKey="accident_reports_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Non-Destructive Test Reports"
            yesKey="ndt_reports_yes"
            noKey="ndt_reports_no"
            answers={answers}
            onChange={onChange}
          />

          <SectionHeader
            number="7.0"
            title="Neighbourhood Consultation"
          />

          <InputField
            label="Concerns of Immediate Neighbours"
            value={textValue('neighbour_concerns')}
            onChangeText={(value) =>
              onChange(
                'neighbour_concerns',
                value
              )
            }
            multiline
          />

          <SectionHeader
            number="8.0"
            title="General Comments & Recommendation"
          />

          <InputField
            label="General Comments and Recommendations"
            value={textValue('general_comments')}
            onChangeText={(value) =>
              onChange('general_comments', value)
            }
            multiline
          />

          <SectionHeader
            number="9.0"
            title="Special Conditions for Certification"
          />

          <InputField
            label="Any Special Conditions"
            value={textValue('special_conditions')}
            onChangeText={(value) =>
              onChange(
                'special_conditions',
                value
              )
            }
            multiline
          />
        </View>
      )}

      {/* STEP 6 */}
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
                size={28}
                color={AMBER}
              />
            </View>

            <Text style={styles.finalTitle}>
              Field form completed
            </Text>

            <Text style={styles.finalText}>
              Add supporting officers and complete the
              required signatures below.
            </Text>

            <Text style={styles.finalText}>
              Save the inspection as a draft. Final review
              and submission will be completed from the
              desktop portal.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 18,
    gap: 14,
  },

  hero: {
    backgroundColor: DEEP_ORANGE,
    borderWidth: 1,
    borderColor: '#9A3412',
    borderRadius: 24,
    padding: 20,
    marginBottom: 8,
  },

  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: '#7C2D12',
    alignItems: 'center',
    justifyContent: 'center',
  },

  kicker: {
    color: AMBER,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.8,
  },

  heroTitle: {
    color: TEXT,
    fontSize: 21,
    fontWeight: '900',
    marginTop: 4,
  },

  heroSubtitle: {
    color: '#FED7AA',
    fontSize: 12,
    marginTop: 4,
  },

  stepBadge: {
    backgroundColor: ORANGE,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },

  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#292524',
    flexDirection: 'row',
    overflow: 'hidden',
    marginTop: 18,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 15,
    marginBottom: 12,
    padding: 14,
    backgroundColor: CARD,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
  },

  sectionNumber: {
    minWidth: 48,
    minHeight: 38,
    borderRadius: 12,
    paddingHorizontal: 8,
    backgroundColor: '#7C2D12',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionNumberText: {
    color: AMBER,
    fontSize: 12,
    fontWeight: '900',
  },

  sectionTitle: {
    color: TEXT,
    fontSize: 15,
    fontWeight: '900',
    flex: 1,
  },

  fieldCard: {
    backgroundColor: CARD,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 15,
    marginBottom: 11,
  },

  labelRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 9,
  },

  questionNumber: {
    color: AMBER,
    fontWeight: '900',
    fontSize: 12,
  },

  fieldLabel: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '800',
    flex: 1,
  },

  input: {
    minHeight: 49,
    backgroundColor: INPUT,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: TEXT,
    fontSize: 14,
  },

  textArea: {
    minHeight: 105,
    textAlignVertical: 'top',
  },

  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  checkOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 47,
    backgroundColor: CARD,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 9,
  },

  checkOptionSelected: {
    borderColor: AMBER,
    backgroundColor: '#451A03',
  },

  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkBoxSelected: {
    backgroundColor: AMBER,
    borderColor: AMBER,
  },

  checkOptionText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },

  checkOptionTextSelected: {
    color: '#FFEDD5',
  },

  subHeading: {
    color: AMBER,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 12,
    marginBottom: 12,
  },

  gpsCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    padding: 17,
    marginBottom: 12,
  },

  gpsLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  gpsValue: {
    color: TEXT,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },

  gpsButton: {
    marginTop: 18,
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: AMBER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  gpsButtonText: {
    color: '#020617',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.8,
  },

  finalNotice: {
    backgroundColor: CARD,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 22,
    alignItems: 'center',
  },

  finalIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#451A03',
    alignItems: 'center',
    justifyContent: 'center',
  },

  finalTitle: {
    color: TEXT,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 16,
    textAlign: 'center',
  },

  finalText: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
});