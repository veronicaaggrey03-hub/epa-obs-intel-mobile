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

const FUEL_BLUE = '#123B5D';
const FUEL_DARK = '#071E2E';
const FUEL_SKY = '#176D97';
const YELLOW = '#F4C430';
const INPUT_BG = '#0B1220';

const STEP_TITLES = [
  'Company & Site',
  'Undertaking & Utilities',
  'Impact Management',
  'Emergency Response',
  'Monitoring & Recommendations',
  'Team & Sign',
];

const permitRows = [
  ['Environmental Permit', 'epa_environmental_permit'],
  ['Environmental Certificate', 'epa_environmental_certificate'],
  ['NPA Construction Permit', 'npa_construction_permit'],
  ['NPA Operational Permit', 'npa_operational_permit'],
  ['Fire Permit', 'fire_permit'],
  ['Fire Certificate', 'fire_certificate'],
  ['Development Permit', 'development_permit'],
  ['Building Permit', 'building_permit'],
] as const;

const serviceRows = [
  ['Dispensing of Fuel', 'dispensing_fuel'],
  ['Restaurant', 'restaurant'],
  ['Lube Bay', 'lube_bay'],
  ['Banking Facility', 'banking_facility'],
  ['Shopping Mart', 'shopping_mart'],
  ['Lubricant Shop', 'lubricant_shop'],
  ['Washing Bay', 'washing_bay'],
  ['Offices', 'offices'],
  ['Pharmacy', 'pharmacy'],
] as const;

const productRows = [
  ['Petrol', 'petrol'],
  ['Diesel', 'diesel'],
  ['Kerosene', 'kerosene'],
] as const;

export default function FuelStationExistingForm({
  answers,
  onChange,
  latitude,
  longitude,
  capturingLocation,
  onCaptureLocation,
  currentStep,
}: Props) {
  const step = Math.min(Math.max(currentStep, 1), 6);

  const textValue = (key: string) => String(answers[key] ?? '');
  const boolValue = (key: string) => answers[key] === true;
  const toggle = (key: string) => onChange(key, !boolValue(key));

  const chooseStationType = (
    key: 'fuel_filling_station' | 'fuel_service_station'
  ) => {
    onChange('fuel_filling_station', key === 'fuel_filling_station');
    onChange('fuel_service_station', key === 'fuel_service_station');
  };

  const totalCapacity = productRows.reduce((sum, [, key]) => {
    const count = Number(textValue(`${key}_number`));
    const capacity = Number(textValue(`${key}_capacity`).replace(/,/g, ''));
    return (
      sum +
      (Number.isFinite(count) && Number.isFinite(capacity)
        ? count * capacity
        : 0)
    );
  }, 0);

  return (
    <>
     <View style={styles.hero}>
  <View style={styles.heroTop}>
    <View style={styles.heroIcon}>
      <Ionicons
        name="speedometer-outline"
        size={27}
        color={YELLOW}
      />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.eyebrow}>
        FUEL STATION SITE VERIFICATION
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
        {step}/6
      </Text>
    </View>
  </View>

  <View style={styles.track}>
    <View
      style={[
        styles.fill,
        { width: `${(step / 6) * 100}%` },
      ]}
    />
  </View>
</View>

      {step === 1 && (
        <>
          <Section number="01" title="Company & Site" />

          <Field
            label="Date of Inspection"
            value={textValue('inspection_date')}
            onChangeText={(v) => onChange('inspection_date', v)}
            placeholder="YYYY-MM-DD"
          />

          <Field
            label="1.1 Name of Service Station"
            value={textValue('service_station_name')}
            onChangeText={(v) => onChange('service_station_name', v)}
            placeholder="Enter service station name"
          />

          <Field
            label="1.2 Parent Oil Marketing Company"
            value={textValue('parent_oil_company')}
            onChangeText={(v) => onChange('parent_oil_company', v)}
            placeholder="Enter parent OMC"
          />

          <Field
            label="1.3 Year of Establishment"
            value={textValue('year_established')}
            onChangeText={(v) => onChange('year_established', v)}
            placeholder="e.g. 2020"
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
            value={textValue('address')}
            onChangeText={(v) => onChange('address', v)}
            placeholder="Enter address"
            multiline
          />

          <Field
            label="Telephone"
            value={textValue('telephone')}
            onChangeText={(v) => onChange('telephone', v)}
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

          {permitRows.map(([label, key]) => (
            <SelectField
              key={key}
              label={label}
              value={textValue(key)}
              options={['Yes', 'No']}
              onChange={(v) => onChange(key, v)}
            />
          ))}

          <SubSection title="2.0 Site Description" />

          <SelectField
            label="2.1 Has there been changes in adjacent land uses?"
            value={textValue('adjacent_changes')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('adjacent_changes', v)}
          />

          {textValue('adjacent_changes') === 'Yes' && (
            <SelectField
              label="If yes, are the changes compatible with the facility?"
              value={textValue('changes_compatible')}
              options={['Yes', 'No']}
              onChange={(v) => onChange('changes_compatible', v)}
            />
          )}

          <Field
            label="2.3 Current Zoning"
            value={textValue('current_zoning')}
            onChangeText={(v) => onChange('current_zoning', v)}
            placeholder="Enter current zoning"
          />

          <Field
            label="2.4 Approximate distance to the nearest facility"
            value={textValue('nearest_facility_distance')}
            onChangeText={(v) => onChange('nearest_facility_distance', v)}
            placeholder="Distance and unit"
          />

          <Field
            label="2.5 Adjacent land uses"
            value={textValue('adjacent_land_uses')}
            onChangeText={(v) => onChange('adjacent_land_uses', v)}
            placeholder="Describe adjacent land uses"
            multiline
          />

          <Field
            label="2.6 Nearness to a water body"
            value={textValue('water_body_nearness')}
            onChangeText={(v) => onChange('water_body_nearness', v)}
            placeholder="Describe water body and distance"
            multiline
          />

          <View style={styles.gpsCard}>
            <View style={styles.gpsIcon}>
              <Ionicons name="location-outline" size={22} color={YELLOW} />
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
        </>
      )}

      {step === 2 && (
        <>
          <Section number="02" title="Undertaking & Utilities" />

          <SubSection title="3.0 Type of Undertaking" />

          <Text style={styles.question}>3.1 Type</Text>
          <View style={styles.choiceWrap}>
            <Chip
              label="Fuel Filling Station"
              selected={boolValue('fuel_filling_station')}
              onPress={() => chooseStationType('fuel_filling_station')}
            />
            <Chip
              label="Fuel Service Station"
              selected={boolValue('fuel_service_station')}
              onPress={() => chooseStationType('fuel_service_station')}
            />
          </View>

          <Text style={styles.question}>3.2 Services Provided</Text>
          <View style={styles.choiceWrap}>
            {serviceRows.map(([label, key]) => (
              <Chip
                key={key}
                label={label}
                selected={boolValue(key)}
                onPress={() => toggle(key)}
              />
            ))}
          </View>

          <Field
            label="Other services — specify"
            value={textValue('other_services')}
            onChangeText={(v) => onChange('other_services', v)}
            placeholder="Specify other services"
          />

          <SubSection title="3.3 Storage Tanks" />

          <View style={styles.choiceWrap}>
            <Chip
              label="Steel"
              selected={boolValue('steel_tank')}
              onPress={() => toggle('steel_tank')}
            />
            <Chip
              label="Fibreglass-Reinforced Plastics (FRP)"
              selected={boolValue('frp_tank')}
              onPress={() => toggle('frp_tank')}
            />
            <Chip
              label="Surface"
              selected={boolValue('surface_tank')}
              onPress={() => toggle('surface_tank')}
            />
            <Chip
              label="Underground"
              selected={boolValue('underground_tank')}
              onPress={() => toggle('underground_tank')}
            />
          </View>

          <SubSection title="3.3.3 Installed Capacity of Storage Tanks" />

          {productRows.map(([label, key]) => (
            <TankCard
              key={key}
              label={label}
              productKey={key}
              textValue={textValue}
              onChange={onChange}
            />
          ))}

          {totalCapacity > 0 && (
            <View style={styles.capacityCard}>
              <Text style={styles.capacityEyebrow}>TOTAL INSTALLED CAPACITY</Text>
              <Text style={styles.capacityValue}>
                {totalCapacity.toLocaleString()} litres
              </Text>
            </View>
          )}

          <Field
            label="3.4 Number of Workers"
            value={textValue('number_of_workers')}
            onChangeText={(v) => onChange('number_of_workers', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <SubSection title="4.0 Infrastructure & Utilities" />

          <Text style={styles.question}>4.1 Water Source</Text>
          <View style={styles.choiceWrap}>
            {[
              ['Ghana Water Company (GWC)', 'gwc'],
              ['Water Tanker Service', 'water_tanker_service'],
              ['Well / Borehole', 'well_borehole'],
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

          <Text style={styles.question}>4.2 Power Source</Text>
          <View style={styles.choiceWrap}>
            {[
              ['Electricity Company of Ghana (ECG)', 'ecg'],
              ['Stand-by Generator', 'standby_generator'],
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
            value={textValue('other_power_source')}
            onChangeText={(v) => onChange('other_power_source', v)}
            placeholder="Specify other power source"
          />

          <SelectField
            label="4.3.1 Site Drainage System Available"
            value={textValue('site_drainage_available')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('site_drainage_available', v)}
          />

          <SelectField
            label="4.3.2 Forecourt Condition"
            value={textValue('forecourt_condition')}
            options={['Paved', 'Unpaved', 'Other']}
            onChange={(v) => onChange('forecourt_condition', v)}
          />

          {textValue('forecourt_condition') === 'Other' && (
            <Field
              label="Other forecourt condition"
              value={textValue('forecourt_other')}
              onChangeText={(v) => onChange('forecourt_other', v)}
              placeholder="Specify forecourt condition"
            />
          )}

          <Field
            label="4.3.3 Number of washrooms"
            value={textValue('number_of_washrooms')}
            onChangeText={(v) => onChange('number_of_washrooms', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Field
            label="4.3.4 Condition of washroom(s)"
            value={textValue('washroom_condition')}
            onChangeText={(v) => onChange('washroom_condition', v)}
            placeholder="Describe washroom condition"
          />

          <Field
            label="4.3.5 Comments and Observation"
            value={textValue('forecourt_observations')}
            onChangeText={(v) => onChange('forecourt_observations', v)}
            placeholder="Enter observations"
            multiline
          />
        </>
      )}

      {step === 3 && (
        <>
          <Section number="03" title="Impact Management" />

          <SelectField
            label="5.1 Access to facility: Entry and Exit"
            value={textValue('access_entry_exit')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('access_entry_exit', v)}
          />

          <Field
            label="Parking spaces — capacity"
            value={textValue('parking_spaces')}
            onChangeText={(v) => onChange('parking_spaces', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <Field
            label="Number of accident(s) in the last year"
            value={textValue('accidents_last_year')}
            onChangeText={(v) => onChange('accidents_last_year', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <SelectField
            label="5.2.1 Attendants trained in environment, health and safety?"
            value={textValue('attendants_ehs_training')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('attendants_ehs_training', v)}
          />

          <SelectField
            label="5.2.2 First aid kit available?"
            value={textValue('first_aid_kit')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('first_aid_kit', v)}
          />

          <SelectField
            label="5.2.3 Assembly point for emergency?"
            value={textValue('emergency_assembly_point')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('emergency_assembly_point', v)}
          />

          <Field
            label="5.2.4 Protective Clothing — list"
            value={textValue('protective_clothing')}
            onChangeText={(v) => onChange('protective_clothing', v)}
            placeholder="List PPE / protective clothing"
            multiline
          />
        </>
      )}

      {step === 4 && (
        <>
          <Section number="04" title="Emergency Response" />

          <SelectField
            label="5.3.1 Emergency response plan for Fire, Oil Spill and Vehicular Accidents"
            value={textValue('emergency_response_plan')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('emergency_response_plan', v)}
          />

          <SelectField
            label="Emergency response spill kit"
            value={textValue('emergency_spill_kit')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('emergency_spill_kit', v)}
          />

          <SelectField
            label="Are tanks buried in concrete bunkers?"
            value={textValue('tanks_in_concrete_bunkers')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('tanks_in_concrete_bunkers', v)}
          />

          <SelectField
            label="5.3.2 Staff trained in fire fighting?"
            value={textValue('firefighting_training')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('firefighting_training', v)}
          />

          <Field
            label="Number of fire drills in a year"
            value={textValue('fire_drills_per_year')}
            onChangeText={(v) => onChange('fire_drills_per_year', v)}
            placeholder="0"
            keyboardType="numeric"
          />

          <SelectField
            label="Staff trained in oil spill management?"
            value={textValue('oil_spill_training')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('oil_spill_training', v)}
          />

          <SelectField
            label="Attendants trained in safe product handling?"
            value={textValue('safe_product_handling_training')}
            options={['Yes', 'No']}
            onChange={(v) => onChange('safe_product_handling_training', v)}
          />
        </>
      )}

      {step === 5 && (
        <>
          <Section number="05" title="Monitoring & Recommendations" />

          <SubSection title="6.0 Environmental Monitoring — Record Keeping" />

          {[
            ['Waste oil and sludge generation', 'records_waste_oil_sludge_generation'],
            ['Spills and Leaks', 'records_spills_leaks'],
            ['Disposal of waste oil and sludge', 'records_waste_oil_sludge_disposal'],
            ['Disposal of solid waste', 'records_solid_waste_disposal'],
            ['Accidents', 'records_accidents'],
          ].map(([label, key]) => (
            <SelectField
              key={key}
              label={label}
              value={textValue(key)}
              options={['Yes', 'No']}
              onChange={(v) => onChange(key, v)}
            />
          ))}

          <SubSection title="7.0 General Comments & Recommendations" />

          <Field
            label="Comments, observations and recommendations"
            value={textValue('general_comments_recommendations')}
            onChangeText={(v) => onChange('general_comments_recommendations', v)}
            placeholder="Enter comments, observations and recommendations"
            multiline
          />
        </>
      )}

      {step === 6 && (
        <>
          <Section number="06" title="Team & Sign" />

          <View style={styles.reviewCard}>
            <View style={styles.reviewIcon}>
              <Ionicons name="people-outline" size={23} color={YELLOW} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.reviewTitle}>Officer declaration</Text>
              <Text style={styles.reviewText}>
                Add the supporting officer and confirm signatures in the team
                section below. Mobile keeps this inspection as a draft. Final
                approval-package processing is completed on desktop.
              </Text>
            </View>
          </View>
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

function TankCard({
  label,
  productKey,
  textValue,
  onChange,
}: {
  label: string;
  productKey: string;
  textValue: (key: string) => string;
  onChange: (key: string, value: unknown) => void;
}) {
  return (
    <View style={styles.tankCard}>
      <View style={styles.tankHeader}>
        <Ionicons name="water-outline" size={19} color={YELLOW} />
        <Text style={styles.tankTitle}>{label}</Text>
      </View>

      <View style={styles.twoColumn}>
        <View style={styles.half}>
          <Field
            label="Number"
            value={textValue(`${productKey}_number`)}
            onChangeText={(v) => onChange(`${productKey}_number`, v)}
            placeholder="0"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.half}>
          <Field
            label="Capacity / tank (litres)"
            value={textValue(`${productKey}_capacity`)}
            onChangeText={(v) => onChange(`${productKey}_capacity`, v)}
            placeholder="0"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.half}>
          <Field
            label="Year installed"
            value={textValue(`${productKey}_installation_year`)}
            onChangeText={(v) => onChange(`${productKey}_installation_year`, v)}
            placeholder="YYYY"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.half}>
          <Field
            label="Year of replacement"
            value={textValue(`${productKey}_replacement_year`)}
            onChangeText={(v) => onChange(`${productKey}_replacement_year`, v)}
            placeholder="YYYY"
            keyboardType="numeric"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.34)',
    backgroundColor: FUEL_DARK,
    padding: 20,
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
  backgroundColor: FUEL_BLUE,
  alignItems: 'center',
  justifyContent: 'center',
},

  eyebrow: {
    color: YELLOW,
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
  color: '#BAE6FD',
  fontSize: 12,
  marginTop: 4,
},

  stepBadge: {
    minWidth: 58,
    borderRadius: 17,
    backgroundColor: FUEL_BLUE,
    paddingHorizontal: 11,
    paddingVertical: 9,
    alignItems: 'center',
  },
  stepBadgeSmall: {
    color: YELLOW,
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
    backgroundColor: '#163B54',
    marginTop: 16,
  },
  fill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: YELLOW,
  },
 sectionRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  marginTop: 15,
  marginBottom: 18,
  padding: 14,
  backgroundColor: '#081B29',
  borderRadius: 18,
  borderWidth: 1,
  borderColor: 'rgba(244,196,48,0.34)',
},

sectionNumber: {
  minWidth: 48,
  minHeight: 38,
  borderRadius: 12,
  paddingHorizontal: 8,
  backgroundColor: FUEL_BLUE,
  alignItems: 'center',
  justifyContent: 'center',
},

sectionNumberText: {
  color: YELLOW,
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
    backgroundColor: 'rgba(18,59,93,0.30)',
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.18)',
    padding: 13,
    marginBottom: 16,
    marginTop: 4,
  },
  subSectionDot: {
    width: 8,
    height: 8,
    borderRadius: 8,
    backgroundColor: YELLOW,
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
    borderColor: '#244D68',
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
    marginBottom: 16,
  },
  chip: {
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#244D68',
    backgroundColor: INPUT_BG,
    paddingHorizontal: 13,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: YELLOW,
    borderColor: YELLOW,
  },
  chipText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '800',
  },
  chipTextSelected: {
    color: FUEL_DARK,
  },
  gpsCard: {
    minHeight: 82,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.28)',
    backgroundColor: '#081B29',
    padding: 13,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  gpsIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: 'rgba(244,196,48,0.10)',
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
    backgroundColor: YELLOW,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  gpsButtonText: {
    color: FUEL_DARK,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  tankCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#244D68',
    backgroundColor: '#081724',
    padding: 14,
    marginBottom: 13,
  },
  tankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 13,
  },
  tankTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
  },
  twoColumn: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  half: {
    width: '48%',
  },
  capacityCard: {
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.45)',
    backgroundColor: 'rgba(244,196,48,0.09)',
    padding: 14,
    marginBottom: 18,
    alignItems: 'flex-end',
  },
  capacityEyebrow: {
    color: FUEL_SKY,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  capacityValue: {
    color: YELLOW,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 4,
  },
  reviewCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(244,196,48,0.25)',
    backgroundColor: '#081724',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  reviewIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: 'rgba(244,196,48,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
  },
  reviewText: {
    color: '#94a3b8',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
});
