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

type SectorTheme = {
  accent: string;
  accentDark: string;
  accentSoft?: string;
  accentBorder: string;
  highlight: string;
  textOnAccent?: string;
};

type Props = {
  answers: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  latitude: number | null;
  longitude: number | null;
  capturingLocation: boolean;
  onCaptureLocation: () => void;
  currentStep: number;

  theme?: SectorTheme;
  verificationLabel?: string;
  heroSubtitle?: string;
  iconName?: string;
  finalTitle?: string;
  stepTitles?: string[];
};

const DEFAULT_THEME: SectorTheme = {
  accent: '#4338CA',
  accentDark: '#312E81',
  accentSoft: '#EEF2FF',
  accentBorder: '#C7D2FE',
  highlight: '#38BDF8',
  textOnAccent: '#FFFFFF',
};

const ThemeContext =
  React.createContext(DEFAULT_THEME);

const INDIGO = '#4338CA';
const DEEP_INDIGO = '#312E81';
const SKY = '#38BDF8';
const BG = '#020617';
const CARD = '#0F172A';
const INPUT = '#111827';
const TEXT = '#F8FAFC';
const MUTED = '#94A3B8';
const BORDER = '#312E81';

const STEP_TITLES = [
  'Company Profile',
  'Site & Undertaking',
  'Infrastructure & Utilities',
  'Management of Impacts',
  'Records & Recommendations',
  'Team & Sign',
];

function SectionHeader({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  const theme =
    React.useContext(ThemeContext);

  return (
    <View style={styles.sectionHeader}>
      <View
        style={[
          styles.sectionNumber,
          {
            backgroundColor:
              theme.accent,
          },
        ]}
      >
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

function FieldLabel({
  label,
  number,
}: {
  label: string;
  number?: string;
}) {
  const theme =
    React.useContext(ThemeContext);

  return (
    <View style={styles.labelRow}>
      {number ? (
        <Text
          style={[
            styles.questionNumber,
            {
              color:
                theme.highlight,
            },
          ]}
        >
          {number}
        </Text>
      ) : null}

      <Text style={styles.fieldLabel}>
        {label}
      </Text>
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
        style={[styles.input, multiline && styles.textArea]}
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
  const theme =
    React.useContext(ThemeContext);

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.checkOption,

        checked &&
          styles.checkOptionSelected,

        checked && {
          borderColor:
            theme.highlight,

          backgroundColor:
            `${theme.accentDark}E6`,
        },
      ]}
    >
      <View
        style={[
          styles.checkBox,

          checked &&
            styles.checkBoxSelected,

          checked && {
            borderColor:
              theme.highlight,

            backgroundColor:
              theme.highlight,
          },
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
          checked &&
            styles.checkOptionTextSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function YesNoField({
  label,
  yesKey,
  noKey,
  answers,
  onChange,
}: {
  label: string;
  yesKey: string;
  noKey: string;
  answers: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  const yes = answers[yesKey] === true;
  const no = answers[noKey] === true;

  return (
    <View style={styles.fieldCard}>
      <FieldLabel label={label} />
      <View style={styles.choiceRow}>
        <CheckOption
          label="Yes"
          checked={yes}
          onPress={() => {
            onChange(yesKey, !yes);
            if (!yes) onChange(noKey, false);
          }}
        />
        <CheckOption
          label="No"
          checked={no}
          onPress={() => {
            onChange(noKey, !no);
            if (!no) onChange(yesKey, false);
          }}
        />
      </View>
    </View>
  );
}

function SingleChoice({
  label,
  options,
  answers,
  onChange,
}: {
  label: string;
  options: { label: string; key: string }[];
  answers: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <View style={styles.fieldCard}>
      <FieldLabel label={label} />
      <View style={styles.optionGrid}>
        {options.map((option) => {
          const selected = answers[option.key] === true;
          return (
            <CheckOption
              key={option.key}
              label={option.label}
              checked={selected}
              onPress={() => {
                options.forEach((item) =>
                  onChange(item.key, item.key === option.key ? !selected : false)
                );
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function InfrastructureExistingForm({
  answers,
  onChange,
  latitude,
  longitude,
  capturingLocation,
  onCaptureLocation,
  currentStep,

  theme,

  verificationLabel =
    'INFRASTRUCTURE SITE VERIFICATION',

  heroSubtitle =
    'Official Existing Undertaking Screening',

  iconName =
    'business-outline',

  finalTitle =
    'Field form completed',

  stepTitles =
    STEP_TITLES,
}: Props) {
  const step =
    Math.min(
      Math.max(currentStep, 1),
      6
    );

  const resolvedTheme = {
    ...DEFAULT_THEME,
    ...(theme || {}),
  };

  const textValue = (key: string) => String(answers[key] ?? '');
  const boolValue = (key: string) => answers[key] === true;
  const toggle = (key: string) => onChange(key, !boolValue(key));

  return (
  <ThemeContext.Provider
    value={resolvedTheme}
  >
    <View style={styles.wrapper}>
      <View
  style={[
    styles.hero,
    {
      backgroundColor:
        resolvedTheme.accentDark,

      borderColor:
        resolvedTheme.accent,
    },
  ]}
>
        <View style={styles.heroTop}>
          <View
  style={[
    styles.heroIcon,
    {
      backgroundColor:
        `${resolvedTheme.accentDark}E6`,

      borderColor:
        resolvedTheme.highlight,
    },
  ]}
>
  <Ionicons
    name={iconName as any}
    size={27}
    color={
      resolvedTheme.highlight
    }
  />
</View>

          <View style={{ flex: 1 }}>
            <Text
  style={[
    styles.kicker,
    {
      color:
        resolvedTheme.highlight,
    },
  ]}
>
  {verificationLabel}
</Text>

<Text style={styles.heroTitle}>
  {stepTitles[step - 1]}
</Text>

<Text style={styles.heroSubtitle}>
  {heroSubtitle}
</Text>
          </View>

          <View
  style={[
    styles.stepBadge,
    {
      backgroundColor:
        `${resolvedTheme.accentDark}CC`,
      borderColor:
        resolvedTheme.highlight,
    },
  ]}
>
  <Text
    style={[
      styles.stepBadgeText,
      {
        color:
          resolvedTheme.highlight,
      },
    ]}
  >
    {step}/6
  </Text>
</View>
        </View>

        <View style={styles.progressTrack}>
          <View
            style={{
              flex: step,
              backgroundColor:
  resolvedTheme.highlight,
              borderRadius: 999,
            }}
          />
          {step < 6 ? <View style={{ flex: 6 - step }} /> : null}
        </View>
      </View>

      {step === 1 && (
        <View>
          <SectionHeader number="1.0" title="Company Profile" />

          <InputField
            number="1.1"
            label="Name of Facility"
            value={textValue('facility_name')}
            onChangeText={(value) => onChange('facility_name', value)}
          />
          <InputField
            number="1.2"
            label="Type of Facility"
            value={textValue('facility_type')}
            onChangeText={(value) => onChange('facility_type', value)}
          />
          <InputField
            number="1.3"
            label="Facility Management Company"
            value={textValue('management_company')}
            onChangeText={(value) => onChange('management_company', value)}
          />
          <InputField
            number="1.4"
            label="Year of Establishment"
            value={textValue('year_established')}
            onChangeText={(value) => onChange('year_established', value)}
            keyboardType="numeric"
          />
          <InputField
            number="1.5"
            label="Contact Person"
            value={textValue('contact_person')}
            onChangeText={(value) => onChange('contact_person', value)}
          />
          <InputField
            number="1.6"
            label="Address"
            value={textValue('address_1')}
            onChangeText={(value) => onChange('address_1', value)}
          />
          <InputField
            label="Address Line 2"
            value={textValue('address_2')}
            onChangeText={(value) => onChange('address_2', value)}
          />
          <InputField
            label="Telephone"
            value={textValue('tel')}
            onChangeText={(value) => onChange('tel', value)}
            keyboardType="phone-pad"
          />
          <InputField
            label="Fax"
            value={textValue('fax')}
            onChangeText={(value) => onChange('fax', value)}
          />
          <InputField
            label="Email"
            value={textValue('email')}
            onChangeText={(value) => onChange('email', value)}
            keyboardType="email-address"
          />

          <SectionHeader number="2.0" title="Location of Facility" />

          <InputField
            label="Town"
            value={textValue('town')}
            onChangeText={(value) => onChange('town', value)}
          />
          <InputField
            label="Municipality / District"
            value={textValue('municipality_district')}
            onChangeText={(value) => onChange('municipality_district', value)}
          />
          <InputField
            label="Region"
            value={textValue('region')}
            onChangeText={(value) => onChange('region', value)}
          />
          <InputField
            label="Landtake"
            value={textValue('landtake')}
            onChangeText={(value) => onChange('landtake', value)}
          />
          <InputField
            label="Major Landmark"
            value={textValue('major_landmark')}
            onChangeText={(value) => onChange('major_landmark', value)}
          />

          <View style={styles.gpsCard}>
            <Text style={styles.gpsKicker}>SITE COORDINATES</Text>
            <Text style={styles.gpsLabel}>Latitude</Text>
            <Text style={styles.gpsValue}>
              {latitude !== null ? latitude.toFixed(6) : 'Not captured'}
            </Text>

            <Text style={[styles.gpsLabel, { marginTop: 12 }]}>Longitude</Text>
            <Text style={styles.gpsValue}>
              {longitude !== null ? longitude.toFixed(6) : 'Not captured'}
            </Text>

            <Pressable
              onPress={onCaptureLocation}
              disabled={capturingLocation}
             style={[
  styles.gpsButton,

  {
    backgroundColor:
      resolvedTheme.highlight,
  },

  capturingLocation && {
    opacity: 0.6,
  },
]}
            >
              {capturingLocation ? (
                <ActivityIndicator color="#020617" />
              ) : (
                <Ionicons name="location-outline" size={19} color="#020617" />
              )}
              <Text style={styles.gpsButtonText}>
                {capturingLocation ? 'CAPTURING...' : 'CAPTURE GPS'}
              </Text>
            </Pressable>
          </View>

          <SectionHeader number="3.0" title="Permits, Licences & Certificates" />

          {[
            ['EPA Environmental Permit', 'environmental_permit'],
            ['EPA Environmental Certificate', 'environmental_certificate'],
            ['GNFS Fire Permit', 'fire_permit'],
            ['GNFS Fire Certificate', 'fire_certificate'],
            ['Insurance Documents', 'insurance_documents'],
            ['Insurance Certificate', 'insurance_certificate'],
            ['Development Permit', 'development_permit'],
            ['Building Permit', 'building_permit'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}
        </View>
      )}

      {step === 2 && (
        <View>
          <SectionHeader number="4.0" title="Site Description" />

          <InputField
            label="To the East"
            value={textValue('east_description')}
            onChangeText={(value) => onChange('east_description', value)}
          />
          <InputField
            label="To the West"
            value={textValue('west_description')}
            onChangeText={(value) => onChange('west_description', value)}
          />
          <InputField
            label="To the North"
            value={textValue('north_description')}
            onChangeText={(value) => onChange('north_description', value)}
          />
          <InputField
            label="To the South"
            value={textValue('south_description')}
            onChangeText={(value) => onChange('south_description', value)}
          />

          <SectionHeader number="5.0" title="Type of Undertaking" />

          {[
            ['Shop(s)', 'shops'],
            ['Auto Garage(s)', 'auto_garages'],
            ['Office Complex(es)', 'office_complexes'],
            ['School(s)', 'schools'],
            ['Washing Bay(s)', 'washing_bays'],
            ['Telecom Mast(s)', 'telecom_masts'],
            ['Real Estate', 'real_estate'],
            ['Warehouse(s)', 'warehouses'],
            ['Waste Treatment Site(s)', 'waste_treatment_sites'],
            ['Waste Disposal Site(s)', 'waste_disposal_sites'],
            ['Worship Centre(s)', 'worship_centres'],
            ['Moulding Sites / Shops', 'moulding_sites'],
            ['Other Undertaking', 'others_undertaking_selected'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            label="Other Undertaking (Specify)"
            value={textValue('other_undertaking')}
            onChangeText={(value) => onChange('other_undertaking', value)}
          />

          <SectionHeader number="5.1" title="Services Provided" />

          {[
            ['Banking / Microfinancing', 'banking_microfinancing'],
            ['Telecom Service', 'telecom_service'],
            ['Internet Cafe', 'internet_cafe'],
            ['Waste Management', 'waste_management'],
            ['Sales of Consumables', 'sales_consumables'],
            ['Building / Construction', 'building_construction'],
            ['Stationery', 'stationary'],
            ['Office Administration', 'office_administration'],
            ['Distribution / Retailing', 'distribution_retailing'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            label="Other Service"
            value={textValue('other_service')}
            onChangeText={(value) => onChange('other_service', value)}
          />

          <InputField
            label="Number of Workers"
            value={textValue('number_of_workers')}
            onChangeText={(value) => onChange('number_of_workers', value)}
            keyboardType="numeric"
          />
        </View>
      )}

      {step === 3 && (
        <View>
          <SectionHeader number="6.0" title="Infrastructure & Utilities" />

          <Text style={styles.groupTitle}>Water Source</Text>
          {[
            ['GWCL', 'gwcl'],
            ['Water Tanker Service', 'water_tanker_service'],
            ['Well', 'well'],
            ['Mechanized Borehole', 'mechanized_borehole'],
            ['Borehole with Hand Pump', 'borehole_hand_pump'],
            ['Rain Harvesting', 'rain_harvest'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <Text style={styles.groupTitle}>Power / Energy Source</Text>
          {[
            ['ECG', 'ecg'],
            ['VRA', 'vra'],
            ['Wind', 'wind'],
            ['Standby Generator', 'standby_generator_power'],
            ['Solar', 'solar'],
            ['Other Power Source', 'others_power_selected'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            label="Other Power Source (Specify)"
            value={textValue('other_power_source')}
            onChangeText={(value) => onChange('other_power_source', value)}
          />

          <YesNoField
            label="Air Conditioner Available?"
            yesKey="air_conditioner_available_yes"
            noKey="air_conditioner_available_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Ceiling / Standing Fans Available?"
            yesKey="fans_available_yes"
            noKey="fans_available_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Standby Generating Set Available?"
            yesKey="standby_generator_set_yes"
            noKey="standby_generator_set_no"
            answers={answers}
            onChange={onChange}
          />

          <SingleChoice
            label="Standby Generator Type"
            answers={answers}
            onChange={onChange}
            options={[
              { label: 'Generator', key: 'standby_generator_type_generator' },
              { label: 'Plant', key: 'standby_generator_type_plant' },
            ]}
          />

          <YesNoField
            label="Desktop Computers Available?"
            yesKey="desktop_computers_available_yes"
            noKey="desktop_computers_available_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Number of Computers"
            value={textValue('number_of_computers')}
            onChangeText={(value) => onChange('number_of_computers', value)}
            keyboardType="numeric"
          />

          <InputField
            label="How are decommissioned computers disposed of?"
            value={textValue('computer_disposal')}
            onChangeText={(value) => onChange('computer_disposal', value)}
            multiline
          />

          <InputField
            label="Additional Computer Disposal Information"
            value={textValue('computer_disposal_2')}
            onChangeText={(value) => onChange('computer_disposal_2', value)}
            multiline
          />
        </View>
      )}

      {step === 4 && (
        <View>
          <SectionHeader number="7.0" title="Management of Impacts" />

          <YesNoField
            label="Washrooms Available?"
            yesKey="washrooms_available_yes"
            noKey="washrooms_available_no"
            answers={answers}
            onChange={onChange}
          />

          <Text style={styles.groupTitle}>Washroom Type</Text>
          {[
            ['W/C', 'washroom_type_wc'],
            ['KVIP', 'washroom_type_kvip'],
            ['Pit', 'washroom_type_pit'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <InputField
            label="Number of Washrooms"
            value={textValue('number_of_washrooms')}
            onChangeText={(value) => onChange('number_of_washrooms', value)}
            keyboardType="numeric"
          />

          <SingleChoice
            label="Condition of Washroom(s)"
            answers={answers}
            onChange={onChange}
            options={[
              { label: 'Excellent', key: 'washroom_condition_excellent' },
              { label: 'Very Good', key: 'washroom_condition_very_good' },
              { label: 'Good', key: 'washroom_condition_good' },
              { label: 'Poor', key: 'washroom_condition_poor' },
              { label: 'Very Poor', key: 'washroom_condition_very_poor' },
            ]}
          />

          <YesNoField
            label="Drains Available?"
            yesKey="drains_available_yes"
            noKey="drains_available_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Septic Tank Available for Liquid Waste?"
            yesKey="septic_tank_available_yes"
            noKey="septic_tank_available_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Septic Tank Dislodging Frequency"
            value={textValue('septic_dislodging_frequency')}
            onChangeText={(value) => onChange('septic_dislodging_frequency', value)}
          />

          <YesNoField
            label="Follow-up on Septic Tank Management?"
            yesKey="septic_followup_yes"
            noKey="septic_followup_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Access to Litter / Waste Bins?"
            yesKey="waste_bins_access_yes"
            noKey="waste_bins_access_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Number of Bins"
            value={textValue('number_of_bins')}
            onChangeText={(value) => onChange('number_of_bins', value)}
            keyboardType="numeric"
          />

          <InputField
            label="Bin Emptying Frequency"
            value={textValue('bin_emptying_frequency')}
            onChangeText={(value) => onChange('bin_emptying_frequency', value)}
          />

          <YesNoField
            label="Entry and Exit Access Available?"
            yesKey="entry_exit_access_yes"
            noKey="entry_exit_access_no"
            answers={answers}
            onChange={onChange}
          />

          <SingleChoice
            label="Emergency Exit"
            answers={answers}
            onChange={onChange}
            options={[
              { label: 'Available', key: 'emergency_exit_available' },
              { label: 'Not Available', key: 'emergency_exit_not_available' },
            ]}
          />

          <SingleChoice
            label="Parking Space"
            answers={answers}
            onChange={onChange}
            options={[
              { label: 'Available', key: 'parking_space_available' },
              { label: 'Not Available', key: 'parking_space_not_available' },
            ]}
          />

          <InputField
            label="Parking Capacity"
            value={textValue('parking_capacity')}
            onChangeText={(value) => onChange('parking_capacity', value)}
            keyboardType="numeric"
          />

          <YesNoField
            label="Is Parking Adequate?"
            yesKey="parking_adequate_yes"
            noKey="parking_adequate_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="How are dead bulbs / fluorescent tubes disposed of?"
            value={textValue('bulb_disposal')}
            onChangeText={(value) => onChange('bulb_disposal', value)}
            multiline
          />
        </View>
      )}

      {step === 5 && (
        <View>
          <SectionHeader number="8.0" title="Safety, Emergency & Records" />

          <YesNoField
            label="Have staff received EHS training?"
            yesKey="ehs_training_received_yes"
            noKey="ehs_training_received_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="EHS Training Details"
            value={textValue('ehs_training_details')}
            onChangeText={(value) => onChange('ehs_training_details', value)}
            multiline
          />

          <YesNoField
            label="First Aid Kits Available?"
            yesKey="first_aid_kits_yes"
            noKey="first_aid_kits_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Are First Aid Kits Adequate?"
            yesKey="first_aid_adequate_yes"
            noKey="first_aid_adequate_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Emergency Assembly Points Available?"
            yesKey="assembly_points_yes"
            noKey="assembly_points_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Protective Clothing Available?"
            yesKey="protective_clothing_available_yes"
            noKey="protective_clothing_available_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Protective Clothing List 1"
            value={textValue('protective_clothing_list_1')}
            onChangeText={(value) => onChange('protective_clothing_list_1', value)}
            multiline
          />
          <InputField
            label="Protective Clothing List 2"
            value={textValue('protective_clothing_list_2')}
            onChangeText={(value) => onChange('protective_clothing_list_2', value)}
            multiline
          />
          <InputField
            label="Protective Clothing List 3"
            value={textValue('protective_clothing_list_3')}
            onChangeText={(value) => onChange('protective_clothing_list_3', value)}
            multiline
          />

          <InputField
            label="How is protective clothing use enforced?"
            value={textValue('protective_clothing_enforcement')}
            onChangeText={(value) => onChange('protective_clothing_enforcement', value)}
            multiline
          />

          <InputField
            label="Additional Protective Clothing Enforcement Notes"
            value={textValue('protective_clothing_enforcement_2')}
            onChangeText={(value) =>
              onChange('protective_clothing_enforcement_2', value)
            }
            multiline
          />

          <YesNoField
            label="Emergency Response Plan Available?"
            yesKey="emergency_response_plan_yes"
            noKey="emergency_response_plan_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Emergency Response Kits Available?"
            yesKey="emergency_response_kits_yes"
            noKey="emergency_response_kits_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Staff Trained in Fire Fighting?"
            yesKey="fire_fighting_training_yes"
            noKey="fire_fighting_training_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Number of Fire Drills per Year"
            value={textValue('fire_drills_per_year')}
            onChangeText={(value) => onChange('fire_drills_per_year', value)}
            keyboardType="numeric"
          />

          <YesNoField
            label="Staff Trained for Other Emergencies?"
            yesKey="other_emergency_training_yes"
            noKey="other_emergency_training_no"
            answers={answers}
            onChange={onChange}
          />

          <InputField
            label="Other Emergency Training Details"
            value={textValue('other_emergency_training_details')}
            onChangeText={(value) =>
              onChange('other_emergency_training_details', value)
            }
            multiline
          />

          <Text style={styles.groupTitle}>Fire Fighting Equipment</Text>
          {[
            ['Fire Extinguishers', 'fire_extinguishers'],
            ['Smoke Detectors', 'smoke_detectors'],
            ['Sand Buckets', 'sand_buckets'],
            ['Water Hydrants', 'water_hydrants'],
            ['Fire Alarms', 'fire_alarms'],
            ['Other Fire Equipment', 'other_fire_equipment_selected'],
          ].map(([label, key]) => (
            <CheckOption
              key={key}
              label={label}
              checked={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <SectionHeader number="8.1" title="Record Keeping" />

          <YesNoField
            label="Records of Solid Waste Disposal?"
            yesKey="records_solid_waste_disposal_yes"
            noKey="records_solid_waste_disposal_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Records of Liquid Waste Disposal?"
            yesKey="records_liquid_waste_disposal_yes"
            noKey="records_liquid_waste_disposal_no"
            answers={answers}
            onChange={onChange}
          />

          <YesNoField
            label="Records of E-Waste Disposal?"
            yesKey="records_ewaste_disposal_yes"
            noKey="records_ewaste_disposal_no"
            answers={answers}
            onChange={onChange}
          />
        </View>
      )}

      {step === 5 && (
        <View>
          <SectionHeader number="9.0" title="General Comments" />

          {['general_comments_1', 'general_comments_2', 'general_comments_3', 'general_comments_4'].map(
            (key, index) => (
              <InputField
                key={key}
                label={`General Comment ${index + 1}`}
                value={textValue(key)}
                onChangeText={(value) => onChange(key, value)}
                multiline
              />
            )
          )}

          <SectionHeader number="10.0" title="Recommendations" />

          {['recommendations_1', 'recommendations_2', 'recommendations_3'].map(
            (key, index) => (
              <InputField
                key={key}
                label={`Recommendation ${index + 1}`}
                value={textValue(key)}
                onChangeText={(value) => onChange(key, value)}
                multiline
              />
            )
          )}
        </View>
      )}

      {step === 6 && (
        <View>
          <SectionHeader number="6/6" title="Inspection Team & Signatures" />

         <View
  style={[
    styles.finalNotice,
    {
      backgroundColor:
        `${resolvedTheme.accentDark}66`,
      borderColor:
        resolvedTheme.highlight,
    },
  ]}
>
  <View
    style={[
      styles.finalIcon,
      {
        backgroundColor:
          `${resolvedTheme.accent}26`,
        borderColor:
          resolvedTheme.highlight,
      },
    ]}
  >
    <Ionicons
      name="people-outline"
      size={28}
      color={
        resolvedTheme.highlight
      }
    />
  </View>

  <Text style={styles.finalTitle}>
    {finalTitle}
  </Text>

  <Text style={styles.finalText}>
    Review the inspection team below, add participating officers,
    collect the required signatures, then save or submit the inspection.
  </Text>
</View>
        </View>
      )}
    </View>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 14,
  },
  hero: {
    backgroundColor: DEEP_INDIGO,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#4F46E5',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    color: SKY,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: TEXT,
    marginTop: 4,
    fontSize: 21,
    fontWeight: '900',
  },
  heroSubtitle: {
    color: '#C7D2FE',
    marginTop: 3,
    fontSize: 12,
    fontWeight: '600',
  },
  stepBadge: {
    minWidth: 48,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: {
    color: SKY,
    fontSize: 12,
    fontWeight: '900',
  },
  progressTrack: {
    height: 5,
    flexDirection: 'row',
    marginTop: 16,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#1E1B4B',
  },
  sectionHeader: {
    marginTop: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionNumber: {
    minWidth: 48,
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: INDIGO,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionNumberText: {
    color: TEXT,
    fontSize: 11,
    fontWeight: '900',
  },
  sectionTitle: {
    flex: 1,
    color: TEXT,
    fontSize: 17,
    fontWeight: '900',
  },
  fieldCard: {
    backgroundColor: CARD,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 10,
  },
  labelRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  questionNumber: {
    color: SKY,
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
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: INPUT,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: TEXT,
    fontSize: 14,
  },
  textArea: {
    minHeight: 105,
    textAlignVertical: 'top',
  },
  checkOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: CARD,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 8,
  },
  checkOptionSelected: {
    borderColor: SKY,
    backgroundColor: '#172554',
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
    borderColor: SKY,
    backgroundColor: SKY,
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
  choiceRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionGrid: {
    gap: 2,
  },
  groupTitle: {
    color: SKY,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
    marginTop: 8,
    marginBottom: 8,
  },
  gpsCard: {
    backgroundColor: '#0B1026',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    marginBottom: 14,
  },
  gpsKicker: {
    color: SKY,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 12,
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
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: SKY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  gpsButtonText: {
    color: '#020617',
    fontWeight: '900',
    fontSize: 12,
  },
  finalNotice: {
    alignItems: 'center',
    backgroundColor: '#0B1026',
    borderWidth: 1,
    borderColor: '#4F46E5',
    borderRadius: 20,
    padding: 22,
  },
  finalIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#1E1B4B',
    borderWidth: 1,
    borderColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalTitle: {
    color: TEXT,
    fontWeight: '900',
    fontSize: 18,
    marginTop: 14,
    textAlign: 'center',
  },
  finalText: {
    color: MUTED,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
  },
});