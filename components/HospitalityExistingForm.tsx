import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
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

const GOLD = '#F5B51B';
const WINE = '#6B1F3A';
const DEEP_WINE = '#2D0A18';
const INPUT_BG = '#0B1220';

const STEP_TITLES = [
  'Company Profile',
  'Site Description',
  'Nature of Undertaking',
  'Infrastructure & Utilities',
  'Potential Environmental Impacts',
  'Impact Management',
  'Emergency Response Plan',
  'Environmental Monitoring',
  'Comments & Recommendations',
  'Special Conditions',
];

const undertakingOptions = [
  ['Hotel', 'hotel'],
  ['Guest House', 'guest_house'],
  ['Hostels', 'hostels'],
  ['Social Centre', 'social_centre'],
  ['Restaurant', 'restaurant'],
  ['Nite Club / Pub', 'night_club'],
  ['Rest Stop', 'rest_stop'],
] as const;

const ratingOptions = [
  ['Five Star (5)', 'five_star'],
  ['Four Star (4)', 'four_star'],
  ['Three Star (3)', 'three_star'],
  ['Two Star (2)', 'two_star'],
  ['One Star (1)', 'one_star'],
  ['Budget', 'budget'],
] as const;

const ecoOptions = [
  ['Water Falls', 'waterfalls'],
  ['Game Reserves', 'game_reserves'],
  ['National Parks', 'national_parks'],
  ['Botanical Gardens', 'botanical_gardens'],
  ['Para Gliding', 'para_gliding'],
  ['Beaches', 'beaches'],
  ['Heritage / Archaeological Sites', 'heritage_sites'],
] as const;

const otherServices = [
  ['Swimming Pool', 'swimming_pool'],
  ['Fitness Centre', 'fitness_centre'],
  ['Cruising', 'cruising'],
  ['Casino', 'casino'],
  ['Shops', 'shops'],
  ['Saloon', 'saloon'],
] as const;

const managementRows = [
  ['Odour from waste Treatment Facility', 'odour_treatment'],
  ['Odour from Sewerage Systems', 'odour_sewerage'],
  ['Pantry Services', 'pantry_services'],
  ['Runoff / rain water', 'runoff_rainwater'],
  ['Waste water from Laundry, washroom and sewage', 'wastewater'],
  ['Kitchen', 'kitchen'],
  ['Dining room', 'dining_room'],
  ['Washroom', 'washroom'],
  ['Others', 'others_management'],
] as const;

const safetyRows = [
  ['Fire', 'fire_safety'],
  ['Accident', 'accident_safety'],
  ['Others', 'others_safety'],
] as const;

export default function HospitalityExistingForm({
  answers,
  onChange,
  latitude,
  longitude,
  capturingLocation,
  onCaptureLocation,
  currentStep,
}: Props) {
  const step = Math.min(Math.max(currentStep, 1), 10);

  const textValue = (key: string) => String(answers[key] ?? '');
  const boolValue = (key: string) => answers[key] === true;

  const toggle = (key: string) => onChange(key, !boolValue(key));

  const chooseSingleBoolean = (
    selected: string,
    keys: readonly string[]
  ) => {
    keys.forEach((key) => onChange(key, key === selected));
  };

  return (
    <>
      <View style={styles.hero}>
  <View style={styles.heroTop}>
    <View style={styles.heroIcon}>
      <Ionicons
        name="bed-outline"
        size={27}
        color={GOLD}
      />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.eyebrow}>
        HOSPITALITY SITE VERIFICATION
      </Text>

      <Text style={styles.heroTitle}>
        {STEP_TITLES[step - 1]}
      </Text>

      <Text style={styles.heroSubtitle}>
        Official Existing Undertaking Screening
      </Text>
    </View>

    <View style={styles.stepBadge}>
      <Text style={styles.stepBadgeBig}>
        {step}/10
      </Text>
    </View>
  </View>

  <View style={styles.track}>
    <View
      style={[
        styles.fill,
        { width: `${(step / 10) * 100}%` },
      ]}
    />
  </View>
</View>

      {step === 1 && (
        <>
          <Section number="01" title="Company Profile" />

          <Field
            label="Year of Reporting"
            value={textValue('year_of_reporting')}
            onChangeText={(v) => onChange('year_of_reporting', v)}
            placeholder="e.g. 2026"
            keyboardType="numeric"
          />

          <Field
            label="1.1 Name of Hospitality Industry"
            value={textValue('hospitality_name')}
            onChangeText={(v) => onChange('hospitality_name', v)}
            placeholder="Enter facility name"
          />

          <Field
            label="1.2 Facility Management Company"
            value={textValue('management_company')}
            onChangeText={(v) => onChange('management_company', v)}
            placeholder="Enter management company"
          />

          <Field
            label="1.3 Year of Establishment"
            value={textValue('year_established')}
            onChangeText={(v) => onChange('year_established', v)}
            placeholder="Enter year"
            keyboardType="numeric"
          />

          <Field
            label="1.4 Location"
            value={textValue('location')}
            onChangeText={(v) => onChange('location', v)}
            placeholder="Enter location"
          />

          <Field
            label="1.5 Contact Person"
            value={textValue('contact_person')}
            onChangeText={(v) => onChange('contact_person', v)}
            placeholder="Enter contact person"
          />

          <Field
            label="Position"
            value={textValue('position')}
            onChangeText={(v) => onChange('position', v)}
            placeholder="Enter position"
          />

          <Field
            label="1.6 Address"
            value={textValue('address_1')}
            onChangeText={(v) => onChange('address_1', v)}
            placeholder="Address line 1"
          />

          <Field
            label="Address line 2"
            value={textValue('address_2')}
            onChangeText={(v) => onChange('address_2', v)}
            placeholder="Address line 2"
          />

          <Field
            label="Address line 3"
            value={textValue('address_3')}
            onChangeText={(v) => onChange('address_3', v)}
            placeholder="Address line 3"
          />

          <Field
            label="Telephone"
            value={textValue('tel')}
            onChangeText={(v) => onChange('tel', v)}
            placeholder="Telephone number"
            keyboardType="phone-pad"
          />

          <Field
            label="Fax"
            value={textValue('fax')}
            onChangeText={(v) => onChange('fax', v)}
            placeholder="Fax"
          />

          <Field
            label="E-mail"
            value={textValue('email')}
            onChangeText={(v) => onChange('email', v)}
            placeholder="Email address"
            keyboardType="email-address"
          />

          <SubSection title="1.7 Permits / Licences & Certificates" />

          {[
            ['Environmental Permit', 'environmental_permit'],
            ['Environmental Certificate', 'environmental_certificate'],
            ['Fire Permit', 'fire_permit'],
            ['Fire Certificate', 'fire_certificate'],
            ['Tourist Board Licence', 'tourist_board_license'],
            ['Development Permit', 'development_permit'],
            ['Building Permit', 'building_permit'],
          ].map(([label, key]) => (
            <Toggle
              key={key}
              label={label}
              selected={boolValue(key)}
              onPress={() => toggle(key)}
            />
          ))}

          <SubSection title="1.8 Work Force" />

          <View style={styles.twoColumn}>
            {[
              ['Management Staff', 'management_staff'],
              ['Senior Staff', 'senior_staff'],
              ['Junior Staff', 'junior_staff'],
              ['Casuals', 'casuals'],
              ['Temporary', 'temporary'],
            ].map(([label, key]) => (
              <View style={styles.half} key={key}>
                <Field
                  label={label}
                  value={textValue(key)}
                  onChangeText={(v) => onChange(key, v)}
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
            ))}
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <Section number="02" title="Site Description" />

          <Field
            label="2.1 Location — indicate major landmarks"
            value={textValue('major_landmarks')}
            onChangeText={(v) => onChange('major_landmarks', v)}
            placeholder="Describe major landmarks"
            multiline
          />

          <Field
            label="Additional landmark details"
            value={textValue('major_landmarks_2')}
            onChangeText={(v) => onChange('major_landmarks_2', v)}
            placeholder="Add further landmark details"
            multiline
          />

          <Field
            label="2.2 Geographical Coordinates"
            value={textValue('geo_coordinates')}
            onChangeText={(v) => onChange('geo_coordinates', v)}
            placeholder="Latitude, longitude"
          />

          <View style={styles.gpsCard}>
            <View style={styles.gpsIcon}>
              <Ionicons name="location-outline" size={22} color={GOLD} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.gpsTitle}>GPS Capture</Text>
              <Text style={styles.gpsText}>
                {latitude != null && longitude != null
                  ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                  : 'No GPS captured'}
              </Text>
            </View>

            <Pressable
              onPress={onCaptureLocation}
              disabled={capturingLocation}
              style={[styles.gpsButton, capturingLocation && { opacity: 0.5 }]}
            >
              <Text style={styles.gpsButtonText}>
                {capturingLocation ? 'CAPTURING' : 'CAPTURE'}
              </Text>
            </Pressable>
          </View>

          <Field
            label="2.3 Current Zoning"
            value={textValue('current_zoning')}
            onChangeText={(v) => onChange('current_zoning', v)}
            placeholder="Enter zoning"
          />

          <Field
            label="2.4 Approximate distance to nearest facility"
            value={textValue('nearest_facility_distance')}
            onChangeText={(v) => onChange('nearest_facility_distance', v)}
            placeholder="Distance and unit"
          />

          <Field
            label="2.5 Adjacent land uses"
            value={textValue('adjacent_land_use')}
            onChangeText={(v) => onChange('adjacent_land_use', v)}
            placeholder="Describe adjacent land uses"
            multiline
          />

          <Field
            label="2.6 Nearness to a water body"
            value={textValue('nearness_water_body')}
            onChangeText={(v) => onChange('nearness_water_body', v)}
            placeholder="Describe water body and distance"
            multiline
          />
        </>
      )}

      {step === 3 && (
        <>
          <Section number="03" title="Nature of Undertaking" />

          <Question>3.1 Title of undertaking</Question>

          <View style={styles.choiceWrap}>
            {undertakingOptions.map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>

          <Field
            label="Others — specify"
            value={textValue('other_undertaking')}
            onChangeText={(v) => onChange('other_undertaking', v)}
            placeholder="Specify other undertaking"
          />

          <Question>3.2 Star Ratings</Question>

          <View style={styles.choiceWrap}>
            {ratingOptions.map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() =>
                  chooseSingleBoolean(
                    key,
                    ratingOptions.map((item) => item[1])
                  )
                }
              />
            ))}
          </View>

          <Question>3.3 Eco-Tourism Facilities</Question>

          <View style={styles.choiceWrap}>
            {ecoOptions.map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>

          <SubSection title="3.4 Services Provided" />

          <View style={styles.choiceWrap}>
            {[
              ['Accommodation', 'accommodation_service'],
              ['Conference', 'conference_service'],
              ['Restaurant(s)', 'restaurant_service'],
            ].map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>

          <Field
            label="3.4.1 Accommodation — Number of Rooms"
            value={textValue('number_of_rooms')}
            onChangeText={(v) => onChange('number_of_rooms', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Field
            label="3.4.2 Conference — Number of Hall(s)"
            value={textValue('number_of_halls')}
            onChangeText={(v) => onChange('number_of_halls', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Field
            label="Conference Seating Capacity"
            value={textValue('hall_capacity')}
            onChangeText={(v) => onChange('hall_capacity', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Field
            label="3.4.3 Number of Restaurant(s)"
            value={textValue('number_of_restaurants')}
            onChangeText={(v) => onChange('number_of_restaurants', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Field
            label="Restaurant Seating Capacity"
            value={textValue('restaurant_capacity')}
            onChangeText={(v) => onChange('restaurant_capacity', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Question>3.4.4 Other Services</Question>

          <View style={styles.choiceWrap}>
            {otherServices.map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>
        </>
      )}

      {step === 4 && (
        <>
          <Section number="04" title="Infrastructure & Utilities" />

          <SubSection title="4.1 Structures around the facility" />

          {[
            ['To the East', 'east_structure'],
            ['To the West', 'west_structure'],
            ['To the North', 'north_structure'],
            ['To the South', 'south_structure'],
          ].map(([label, key]) => (
            <Field
              key={key}
              label={label}
              value={textValue(key)}
              onChangeText={(v) => onChange(key, v)}
              placeholder="Describe structure / land use"
            />
          ))}

          <SubSection title="4.2 Water — Source, Availability & Storage" />

          <View style={styles.choiceWrap}>
            {[
              ['GWCL', 'gwcl'],
              ['Tanker Services', 'tanker_services'],
              ['Well', 'well'],
            ].map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>

          <Field
            label="Other water source"
            value={textValue('other_water_source')}
            onChangeText={(v) => onChange('other_water_source', v)}
            placeholder="Specify other source"
          />

          <SelectField
            label="Availability"
            value={textValue('water_availability')}
            options={['Reliable', 'Seasonal', 'Scarce']}
            onChange={(v) => onChange('water_availability', v)}
          />

          <SelectField
            label="Storage tank"
            value={textValue('storage_tank')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('storage_tank', v)}
          />

          <Field
            label="If yes, specify capacity"
            value={textValue('storage_capacity')}
            onChangeText={(v) => onChange('storage_capacity', v)}
            placeholder="Capacity"
          />

          <Field
            label="4.2.1 Approximate quantity of Water Consumed / Month"
            value={textValue('water_consumption')}
            onChangeText={(v) => onChange('water_consumption', v)}
            placeholder="Quantity and unit"
          />

          <SubSection title="4.3 Power" />

          <View style={styles.choiceWrap}>
            {[
              ['ECG', 'ecg'],
              ['Standby Generator', 'standby_generator'],
            ].map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>

          <Field
            label="Other power source"
            value={textValue('other_power')}
            onChangeText={(v) => onChange('other_power', v)}
            placeholder="Specify other power source"
          />

          <SelectField
            label="4.4 Do you have a site drainage plan?"
            value={textValue('drainage_plan')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('drainage_plan', v)}
          />

          <Field
            label="4.4.1 Type of sewage treatment facility"
            value={textValue('sewage_treatment')}
            onChangeText={(v) => onChange('sewage_treatment', v)}
            placeholder="Describe sewage treatment facility"
            multiline
          />

          <SelectField
            label="4.5 Access Road"
            value={textValue('access_road')}
            options={['Paved', 'Unpaved']}
            onChange={(v) => onChange('access_road', v)}
          />

          <Field
            label="Parking lot capacity"
            value={textValue('parking_capacity')}
            onChangeText={(v) => onChange('parking_capacity', v)}
            placeholder="0"
            keyboardType="numeric"
          />
        </>
      )}

      {step === 5 && (
        <>
          <Section number="05" title="Potential Environmental Impacts" />

          <SubSection title="5.1 Source of Impacts" />

          {[
            ['Solid', 'solid_impact'],
            ['Liquid / Effluent', 'liquid_effluent_impact'],
            ['Gaseous', 'gaseous_impact'],
            ['Odour', 'odour_impact'],
            ['Fire', 'fire_impact'],
          ].map(([label, key]) => (
            <Field
              key={key}
              label={`${label} impacts`}
              value={textValue(key)}
              onChangeText={(v) => onChange(key, v)}
              placeholder={`Describe ${label.toLowerCase()} impacts`}
              multiline
            />
          ))}

          <SubSection title="5.2 Receiving Environment" />

          {[
            ['Vegetation', 'vegetation'],
            ['Soil / Land', 'soil_land'],
            ['Surface water', 'surface_water'],
            ['Air', 'air'],
          ].map(([label, key]) => (
            <View key={key} style={styles.answerCard}>
              <SelectField
                label={label}
                value={textValue(key)}
                options={['Yes', 'No']}
                onChange={(v) => onChange(key, v)}
              />

              <Field
                label={`${label} remarks`}
                value={textValue(`${key}_remarks`)}
                onChangeText={(v) => onChange(`${key}_remarks`, v)}
                placeholder="Remarks"
                multiline
              />
            </View>
          ))}
        </>
      )}

      {step === 6 && (
        <>
          <Section number="06" title="Management of Significant Environmental Impacts" />

          <Text style={styles.helper}>
            Prevention, minimizing / reducing and responsible disposal.
          </Text>

          <SubSection title="6.1 Management of Impacts" />

          {managementRows.map(([label, key]) => (
            <View key={key} style={styles.answerCard}>
              <SelectField
                label={label}
                value={textValue(key)}
                options={['Adequate', 'Inadequate']}
                onChange={(v) => onChange(key, v)}
              />

              <Field
                label="Remarks"
                value={textValue(`${key}_remarks`)}
                onChangeText={(v) => onChange(`${key}_remarks`, v)}
                placeholder="Remarks"
                multiline
              />
            </View>
          ))}

          <SubSection title="6.2 Occupational Hazards & Safety" />

          {safetyRows.map(([label, key]) => (
            <View key={key} style={styles.answerCard}>
              <SelectField
                label={label}
                value={textValue(key)}
                options={['Adequate', 'Inadequate']}
                onChange={(v) => onChange(key, v)}
              />

              <Field
                label="Remarks"
                value={textValue(`${key}_remarks`)}
                onChangeText={(v) => onChange(`${key}_remarks`, v)}
                placeholder="Remarks"
                multiline
              />
            </View>
          ))}
        </>
      )}

      {step === 7 && (
        <>
          <Section number="07" title="Emergency Response Plan" />

          <SubSection title="7.1 Fire Fighting" />

          {[
            ['Staff trained in fire fighting', 'staff_fire_training'],
            ['Emergency response plan in the event of fire outbreak?', 'fire_response'],
            ['Emergency exit points?', 'exit_points'],
            ['Assembly point in case of emergency?', 'assembly_point'],
          ].map(([label, key]) => (
            <SelectField
              key={key}
              label={label}
              value={textValue(key)}
              options={['Yes', 'No']}
              onChange={(v) => onChange(key, v)}
            />
          ))}

          <SubSection title="7.2 Education & Training" />

          <SelectField
            label="Have staff received training in Environment, Health and Safety?"
            value={textValue('ehs_training')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('ehs_training', v)}
          />

          <Field
            label="If yes, when?"
            value={textValue('ehs_training_when')}
            onChangeText={(v) => onChange('ehs_training_when', v)}
            placeholder="Enter date or period"
          />
        </>
      )}

      {step === 8 && (
        <>
          <Section number="08" title="Environmental Monitoring" />

          <SubSection title="8.1 Compliance with EPA Guidelines" />

          {[
            ['Ambient Air Quality', 'ambient_air'],
            ['Effluent Discharge', 'effluent_discharge'],
            ['Ambient Noise Level', 'ambient_noise'],
          ].map(([label, key]) => (
            <SelectField
              key={key}
              label={label}
              value={textValue(key)}
              options={['Yes', 'No']}
              onChange={(v) => onChange(key, v)}
            />
          ))}

          <SubSection title="8.2 Records Keeping" />

          {[
            ['Accidents', 'accidents_record'],
            ['Volume of waste generated', 'waste_generated_record'],
            ['Number of guests per annum', 'guests_record'],
          ].map(([label, key]) => (
            <SelectField
              key={key}
              label={label}
              value={textValue(key)}
              options={['Yes', 'No']}
              onChange={(v) => onChange(key, v)}
            />
          ))}
        </>
      )}

      {step === 9 && (
        <>
          <Section number="09" title="General Comments & Recommendations" />

          <Field
            label="Comments and recommendations"
            value={textValue('general_comments_1')}
            onChangeText={(v) => onChange('general_comments_1', v)}
            placeholder="Enter comments and recommendations"
            multiline
          />

          <Field
            label="Additional comments"
            value={textValue('general_comments_2')}
            onChangeText={(v) => onChange('general_comments_2', v)}
            placeholder="Additional comments"
            multiline
          />
        </>
      )}

      {step === 10 && (
        <>
          <Section number="10" title="Special Conditions for Certification" />

          <Text style={styles.helper}>
            Enter any special conditions to accompany certification or further processing.
          </Text>

          <Field
            label="Special conditions"
            value={textValue('special_conditions_1')}
            onChangeText={(v) => onChange('special_conditions_1', v)}
            placeholder="Enter special conditions"
            multiline
          />

          <Field
            label="Additional special conditions"
            value={textValue('special_conditions_2')}
            onChangeText={(v) => onChange('special_conditions_2', v)}
            placeholder="Additional special conditions"
            multiline
          />
        </>
      )}
    </>
  );
}

function Section({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <View style={styles.sectionRow}>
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

function SubSection({ title }: { title: string }) {
  return (
    <View style={styles.subSection}>
      <View style={styles.subSectionDot} />
      <Text style={styles.subSectionText}>{title}</Text>
    </View>
  );
}

function Question({ children }: { children: React.ReactNode }) {
  return <Text style={styles.question}>{children}</Text>;
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'numeric' | 'email-address';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#475569"
        multiline={multiline}
        keyboardType={keyboardType}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

function Toggle({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.toggle, selected && styles.toggleSelected]}
    >
      <Text style={[styles.toggleText, selected && styles.toggleTextSelected]}>
        {label}
      </Text>

      <Ionicons
        name={selected ? 'checkbox' : 'square-outline'}
        size={21}
        color={selected ? GOLD : '#64748b'}
      />
    </Pressable>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

function SelectField({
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
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.choiceWrap}>
        {options.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={value === option}
            onPress={() => onChange(value === option ? '' : option)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(245,181,27,0.28)',
    backgroundColor: DEEP_WINE,
    padding: 22,
    marginBottom: 26,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

heroIcon: {
  width: 52,
  height: 52,
  borderRadius: 17,
  backgroundColor: WINE,
  alignItems: 'center',
  justifyContent: 'center',
},

  eyebrow: {
    color: GOLD,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '900',
    marginTop: 5,
  },

heroSubtitle: {
  color: '#FBCFE8',
  fontSize: 12,
  marginTop: 4,
},

  stepBadge: {
    minWidth: 58,
    borderRadius: 17,
    backgroundColor: WINE,
    paddingHorizontal: 11,
    paddingVertical: 9,
    alignItems: 'center',
  },
  stepBadgeSmall: {
    color: GOLD,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  stepBadgeBig: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 2,
  },
  track: {
    height: 6,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: '#4A162B',
    marginTop: 16,
  },
  fill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: GOLD,
  },
  sectionRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  marginTop: 15,
  marginBottom: 18,
  padding: 14,
  backgroundColor: '#1E0B15',
  borderRadius: 18,
  borderWidth: 1,
  borderColor: 'rgba(245,181,27,0.30)',
},

sectionNumber: {
  minWidth: 48,
  minHeight: 38,
  borderRadius: 12,
  paddingHorizontal: 8,
  backgroundColor: WINE,
  alignItems: 'center',
  justifyContent: 'center',
},

sectionNumberText: {
  color: GOLD,
  fontSize: 12,
  fontWeight: '900',
},

sectionTitle: {
  color: '#fff',
  fontSize: 15,
  fontWeight: '900',
  flex: 1,
},
  subSection: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(107,31,58,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(245,181,27,0.18)',
    padding: 13,
    marginBottom: 16,
    marginTop: 4,
  },
  subSectionDot: {
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: GOLD,
    marginRight: 9,
  },
  subSectionText: {
    color: '#f8fafc',
    fontSize: 12,
    fontWeight: '900',
    flex: 1,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 18,
  },
  input: {
    minHeight: 54,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#5B263C',
    backgroundColor: INPUT_BG,
    color: '#fff',
    fontSize: 14,
    paddingHorizontal: 15,
  },
  multiline: {
    minHeight: 110,
    paddingTop: 14,
    paddingBottom: 14,
  },
  twoColumn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  half: {
    width: '48%',
  },
  toggle: {
    minHeight: 56,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#5B263C',
    backgroundColor: INPUT_BG,
    paddingHorizontal: 15,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  toggleSelected: {
    borderColor: 'rgba(245,181,27,0.55)',
    backgroundColor: 'rgba(107,31,58,0.34)',
  },
  toggleText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '800',
    flex: 1,
  },
  toggleTextSelected: {
    color: '#fff',
  },
  question: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 12,
    marginTop: 5,
  },
  choiceWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 8,
  },
  chip: {
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#5B263C',
    backgroundColor: INPUT_BG,
    paddingHorizontal: 13,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: GOLD,
    borderColor: GOLD,
  },
  chipText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '800',
  },
  chipTextSelected: {
    color: '#351021',
  },
  gpsCard: {
    minHeight: 82,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(245,181,27,0.24)',
    backgroundColor: '#1E0B15',
    padding: 13,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  gpsIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: 'rgba(245,181,27,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  gpsTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  gpsText: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 4,
  },
  gpsButton: {
    borderRadius: 11,
    backgroundColor: GOLD,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  gpsButtonText: {
    color: '#351021',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  answerCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#5B263C',
    backgroundColor: '#160A13',
    padding: 14,
    marginBottom: 13,
  },
  helper: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },
});
