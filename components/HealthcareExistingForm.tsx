import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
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

const ACCENT = '#22d3ee';
const ACCENT_DARK = '#0891b2';

const SECTION_TITLES = [
  'Company Profile',
  'Project Description',
  'Location of Facility',
  'Environmental Management',
  'Comments & Observations',
  'Recommendations',
];

const HEALTHCARE_TYPES = [
  ['Hospital', 'hospital'],
  ['Veterinary', 'veterinary'],
  ['Clinic', 'clinic'],
  ['Polyclinic', 'polyclinic'],
  ['Medical Laboratory', 'medical_lab'],
  ['Traditional Healthcare', 'traditional_healthcare'],
  ['Midwifery', 'midwifery'],
  ['Health Post', 'health_post'],
  ['Funeral Home / Mortuary', 'mortuary'],
] as const;

const HOSPITAL_TYPES = [
  ['Teaching Hospital', 'teaching_hospital'],
  ['Regional Hospital', 'regional_hospital'],
  ['Polyclinic', 'hospital_polyclinic'],
  ['District Hospital', 'district_hospital'],
] as const;

const SPECIALISED_SERVICES = [
  ['Surgery', 'surgery'],
  ['Maternity', 'maternity'],
  ['Orthopaedic', 'orthopaedic'],
  ['Dentistry', 'dentistry'],
  ['Radiology', 'radiology'],
  ['Funeral Homes', 'funeral_homes'],
] as const;

const WASTE_CATEGORIES = [
  ['General / Normal Waste', 'general_waste'],
  ['Infectious Waste', 'infectious_waste'],
  ['Pharmaceutical Waste', 'pharmaceutical_waste'],
  ['Pathological Waste', 'pathological_waste'],
  ['Hazardous Waste', 'hazardous_waste'],
  ['Photographical Waste', 'photographical_waste'],
  ['Radiological Waste', 'radiological_waste'],
  ['Heavy Metals', 'heavy_metals'],
  ['Incinerator Ash', 'incinerator_ash'],
  ['Organic Substances', 'organic_substances'],
  ['Others', 'other_waste'],
] as const;

export default function HealthcareExistingForm({
  answers,
  onChange,
  latitude,
  longitude,
  capturingLocation,
  onCaptureLocation,
  currentStep,
}: Props) {
  const [showDatePicker, setShowDatePicker] =
    useState(false);

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const step = Math.min(
    Math.max(currentStep, 1),
    6
  );

  const value = (key: string) =>
    String(answers[key] ?? '');

  const checked = (key: string) =>
    answers[key] === true ||
    answers[key] === 'true';

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');
    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const openInspectionDate = () => {
    const current = value('inspection_date');

    if (current) {
      const parsed = new Date(current);

      if (!Number.isNaN(parsed.getTime())) {
        setSelectedDate(parsed);
      }
    }

    setShowDatePicker(true);
  };

  const handleDateChange = (
    event: DateTimePickerEvent,
    date?: Date
  ) => {
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }

    if (!date) return;

    setSelectedDate(date);

    if (Platform.OS === 'android') {
      onChange(
        'inspection_date',
        formatDate(date)
      );

      setShowDatePicker(false);
    }
  };

  const confirmIOSDate = () => {
    onChange(
      'inspection_date',
      formatDate(selectedDate)
    );

    setShowDatePicker(false);
  };

  const selectOne = (
    selectedKey: string,
    keys: readonly string[]
  ) => {
    const alreadySelected =
      checked(selectedKey);

    keys.forEach((key) => {
      onChange(
        key,
        alreadySelected
          ? false
          : key === selectedKey
      );
    });
  };

  const setYesNo = (
    base: string,
    answer: 'yes' | 'no'
  ) => {
    onChange(
      `${base}_yes`,
      answer === 'yes'
    );

    onChange(
      `${base}_no`,
      answer === 'no'
    );
  };

  const setWasteRange = (
    base: string,
    range: string
  ) => {
    const key = `${base}_${range}`;
    const wasSelected = checked(key);

    ['1_5', '5_10', '10_20'].forEach(
      (item) => {
        onChange(
          `${base}_${item}`,
          wasSelected
            ? false
            : item === range
        );
      }
    );
  };

  return (
    <>
      <View style={styles.progressCard}>
  <View style={styles.progressTopRow}>
    <View style={styles.progressIcon}>
      <Ionicons
        name="medkit-outline"
        size={27}
        color={ACCENT}
      />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.progressLabel}>
        HEALTHCARE SITE VERIFICATION
      </Text>

      <Text style={styles.progressTitle}>
        {SECTION_TITLES[step - 1]}
      </Text>

      <Text style={styles.progressSubtitle}>
        Official Existing Undertaking Screening
      </Text>
    </View>

    <View style={styles.progressBadge}>
      <Text style={styles.progressBadgeText}>
        {step}/6
      </Text>
    </View>
  </View>

  <View style={styles.progressTrack}>
    <View
      style={[
        styles.progressFill,
        {
          width: `${(step / 6) * 100}%`,
        },
      ]}
    />
  </View>
</View>

      {/* =================================================
          STEP 1 — COMPANY PROFILE
      ================================================= */}

      {step === 1 && (
        <>
          <HealthcareSectionTitle
            number="01"
            title="COMPANY PROFILE"
          />

          <HealthcareField
            label="EPA File No."
            value={value('epa_file_no')}
            onChangeText={(text) =>
              onChange('epa_file_no', text)
            }
            placeholder="Enter EPA file number"
          />

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>
              Date of Inspection
            </Text>

            <Pressable
              style={styles.dateInput}
              onPress={openInspectionDate}
            >
              <Text
                style={[
                  styles.dateInputText,
                  !value('inspection_date') &&
                    styles.placeholder,
                ]}
              >
                {value('inspection_date') ||
                  'Select inspection date'}
              </Text>

              <Ionicons
                name="calendar-outline"
                size={21}
                color={ACCENT}
              />
            </Pressable>
          </View>

          <HealthcareField
            label="1.1  Name of Healthcare Facility"
            value={value('healthcare_name')}
            onChangeText={(text) =>
              onChange(
                'healthcare_name',
                text
              )
            }
            placeholder="Enter healthcare facility name"
          />

          <HealthcareField
            label="1.2  Year of Establishment"
            value={value('year_established')}
            onChangeText={(text) =>
              onChange(
                'year_established',
                text
              )
            }
            placeholder="Enter year"
            keyboardType="numeric"
          />

          <HealthcareField
            label="1.3  Parent Healthcare"
            value={value(
              'parent_healthcare'
            )}
            onChangeText={(text) =>
              onChange(
                'parent_healthcare',
                text
              )
            }
            placeholder="Enter parent healthcare facility"
          />

          <HealthcareField
            label="1.4  Location"
            value={value('location')}
            onChangeText={(text) =>
              onChange('location', text)
            }
            placeholder="Enter facility location"
          />

          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <Ionicons
                name="location-outline"
                size={23}
                color={ACCENT}
              />
            </View>

            <View
              style={
                styles.locationTextContainer
              }
            >
              <Text style={styles.locationTitle}>
                GPS Location
              </Text>

              <Text style={styles.locationText}>
                {latitude !== null &&
                longitude !== null
                  ? `${latitude.toFixed(
                      6
                    )}, ${longitude.toFixed(6)}`
                  : value('gps') ||
                    'No coordinates captured yet.'}
              </Text>
            </View>

            <Pressable
              style={[
                styles.captureButton,
                capturingLocation && {
                  opacity: 0.55,
                },
              ]}
              onPress={onCaptureLocation}
              disabled={capturingLocation}
            >
              <Text style={styles.captureText}>
                {capturingLocation
                  ? 'CAPTURING...'
                  : 'CAPTURE'}
              </Text>
            </Pressable>
          </View>

          <HealthcareField
            label="1.5  Contact Person"
            value={value(
              'contact_person'
            )}
            onChangeText={(text) =>
              onChange(
                'contact_person',
                text
              )
            }
            placeholder="Enter contact person's name"
          />

          <HealthcareField
            label="Position"
            value={value('position')}
            onChangeText={(text) =>
              onChange('position', text)
            }
            placeholder="Enter position"
          />

          <HealthcareField
            label="1.6  Address Line 1"
            value={value('address1')}
            onChangeText={(text) =>
              onChange('address1', text)
            }
            placeholder="Enter address"
          />

          <HealthcareField
            label="Address Line 2"
            value={value('address2')}
            onChangeText={(text) =>
              onChange('address2', text)
            }
            placeholder="Additional address"
          />

          <View style={styles.row}>
            <View style={styles.half}>
              <HealthcareField
                label="Telephone"
                value={value('tel')}
                onChangeText={(text) =>
                  onChange('tel', text)
                }
                placeholder="Telephone"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.half}>
              <HealthcareField
                label="Fax"
                value={value('fax')}
                onChangeText={(text) =>
                  onChange('fax', text)
                }
                placeholder="Fax"
              />
            </View>
          </View>

          <HealthcareField
            label="E-mail"
            value={value('email')}
            onChangeText={(text) =>
              onChange('email', text)
            }
            placeholder="Enter e-mail address"
            keyboardType="email-address"
          />

          <HealthcareField
            label="1.7  Name of Environmental Officer"
            value={value(
              'environmental_officer_name'
            )}
            onChangeText={(text) =>
              onChange(
                'environmental_officer_name',
                text
              )
            }
            placeholder="Enter environmental officer's name"
          />

          <HealthcareField
            label="Environmental Officer Contact"
            value={value(
              'environmental_officer_contact'
            )}
            onChangeText={(text) =>
              onChange(
                'environmental_officer_contact',
                text
              )
            }
            placeholder="Enter contact number"
            keyboardType="phone-pad"
          />

          <HealthcareField
            label="Environmental Officer Fax"
            value={value(
              'environmental_officer_fax'
            )}
            onChangeText={(text) =>
              onChange(
                'environmental_officer_fax',
                text
              )
            }
            placeholder="Enter fax"
          />

          <HealthcareField
            label="Environmental Officer E-mail"
            value={value(
              'environmental_officer_email'
            )}
            onChangeText={(text) =>
              onChange(
                'environmental_officer_email',
                text
              )
            }
            placeholder="Enter e-mail"
            keyboardType="email-address"
          />

          <HealthcareSubTitle
            number="1.8"
            title="LIST OF RELEVANT PERMITS"
          />

          <HealthcareField
            label="Permit 1"
            value={value(
              'relevant_permits_1'
            )}
            onChangeText={(text) =>
              onChange(
                'relevant_permits_1',
                text
              )
            }
            placeholder="Enter permit"
          />

          <HealthcareField
            label="Permit 2"
            value={value(
              'relevant_permits_2'
            )}
            onChangeText={(text) =>
              onChange(
                'relevant_permits_2',
                text
              )
            }
            placeholder="Enter permit"
          />

          <HealthcareField
            label="Others"
            value={value(
              'relevant_permits_others'
            )}
            onChangeText={(text) =>
              onChange(
                'relevant_permits_others',
                text
              )
            }
            placeholder="Enter other relevant permits"
          />
        </>
      )}

      {/* =================================================
          STEP 2 — PROJECT DESCRIPTION
      ================================================= */}

      {step === 2 && (
        <>
          <HealthcareSectionTitle
            number="02"
            title="PROJECT DESCRIPTION"
          />

          <QuestionText>
            2.1 Type of Healthcare Facility
          </QuestionText>

          <View style={styles.choiceGrid}>
            {HEALTHCARE_TYPES.map(
              ([label, key]) => (
                <ChoiceButton
                  key={key}
                  label={label}
                  selected={checked(key)}
                  onPress={() =>
                    selectOne(
                      key,
                      HEALTHCARE_TYPES.map(
                        (item) => item[1]
                      )
                    )
                  }
                />
              )
            )}
          </View>

          <HealthcareField
            label="Others — Please specify"
            value={value(
              'other_healthcare_type'
            )}
            onChangeText={(text) =>
              onChange(
                'other_healthcare_type',
                text
              )
            }
            placeholder="Specify other healthcare type"
          />

          {checked('hospital') && (
            <>
              <QuestionText>
                2.2 If Hospital, indicate the
                Type
              </QuestionText>

              <View style={styles.choiceGrid}>
                {HOSPITAL_TYPES.map(
                  ([label, key]) => (
                    <ChoiceButton
                      key={key}
                      label={label}
                      selected={checked(key)}
                      onPress={() =>
                        selectOne(
                          key,
                          HOSPITAL_TYPES.map(
                            (item) => item[1]
                          )
                        )
                      }
                    />
                  )
                )}
              </View>
            </>
          )}

          <QuestionText>
            Ownership
          </QuestionText>

          <View style={styles.choiceGrid}>
            <ChoiceButton
              label="Private"
              selected={checked(
                'private_facility'
              )}
              onPress={() =>
                selectOne(
                  'private_facility',
                  [
                    'private_facility',
                    'public_facility',
                  ]
                )
              }
            />

            <ChoiceButton
              label="Public"
              selected={checked(
                'public_facility'
              )}
              onPress={() =>
                selectOne(
                  'public_facility',
                  [
                    'private_facility',
                    'public_facility',
                  ]
                )
              }
            />
          </View>

          <HealthcareField
            label="2.3  Number of Beds"
            value={value(
              'number_of_beds'
            )}
            onChangeText={(text) =>
              onChange(
                'number_of_beds',
                text
              )
            }
            placeholder="Enter number of beds"
            keyboardType="numeric"
          />

          <HealthcareField
            label="2.4a  Staff Strength"
            value={value('staff_strength')}
            onChangeText={(text) =>
              onChange(
                'staff_strength',
                text
              )
            }
            placeholder="Enter total staff strength"
            keyboardType="numeric"
          />

          <HealthcareSubTitle
            number="2.4b"
            title="STAFF BREAKDOWN"
          />

          <View style={styles.twoColumnGrid}>
            {[
              ['Doctors', 'doctors'],
              ['Nurses', 'nurses'],
              ['Paramedics', 'paramedics'],
              ['Auxiliary', 'auxiliary'],
              [
                'Lab Technician',
                'lab_technician',
              ],
              ['Others', 'other_staff'],
            ].map(([label, key]) => (
              <View
                key={key}
                style={styles.smallField}
              >
                <HealthcareField
                  label={label}
                  value={value(key)}
                  onChangeText={(text) =>
                    onChange(key, text)
                  }
                  placeholder="0"
                  keyboardType="numeric"
                />
              </View>
            ))}
          </View>

          <HealthcareField
            label="2.5  Average Number of Patients Admitted Daily"
            value={value('daily_patients')}
            onChangeText={(text) =>
              onChange(
                'daily_patients',
                text
              )
            }
            placeholder="Enter daily average"
            keyboardType="numeric"
          />

          <QuestionText>
            2.6 Specialized Services Provided
          </QuestionText>

          <View style={styles.choiceGrid}>
            {SPECIALISED_SERVICES.map(
              ([label, key]) => (
                <ChoiceButton
                  key={key}
                  label={label}
                  selected={checked(key)}
                  onPress={() =>
                    onChange(
                      key,
                      !checked(key)
                    )
                  }
                />
              )
            )}
          </View>

          <HealthcareField
            label="Other Specialized Services"
            value={value(
              'other_specialized_services'
            )}
            onChangeText={(text) =>
              onChange(
                'other_specialized_services',
                text
              )
            }
            placeholder="Specify other services"
          />
        </>
      )}

      {/* =================================================
          STEP 3 — LOCATION
      ================================================= */}

      {step === 3 && (
        <>
          <HealthcareSectionTitle
            number="03"
            title="LOCATION OF FACILITY"
          />

          <HealthcareField
            label="a. Plot / House No."
            value={value('plot_number')}
            onChangeText={(text) =>
              onChange(
                'plot_number',
                text
              )
            }
            placeholder="Enter plot or house number"
          />

          <HealthcareField
            label="b. Street / Area Name"
            value={value(
              'street_area_name'
            )}
            onChangeText={(text) =>
              onChange(
                'street_area_name',
                text
              )
            }
            placeholder="Enter street or area"
          />

          <HealthcareField
            label="c. Zoning Status"
            value={value(
              'zoning_status'
            )}
            onChangeText={(text) =>
              onChange(
                'zoning_status',
                text
              )
            }
            placeholder="Enter zoning status"
          />

          <HealthcareField
            label="d. Town"
            value={value('town')}
            onChangeText={(text) =>
              onChange('town', text)
            }
            placeholder="Enter town"
          />

          <HealthcareField
            label="e. Major Landmark"
            value={value(
              'major_landmark'
            )}
            onChangeText={(text) =>
              onChange(
                'major_landmark',
                text
              )
            }
            placeholder="Enter major landmark"
          />

          <HealthcareField
            label="f. Major Land Use"
            value={value(
              'major_land_use'
            )}
            onChangeText={(text) =>
              onChange(
                'major_land_use',
                text
              )
            }
            placeholder="Enter major land use"
          />

          <HealthcareField
            label="g. District"
            value={value(
              'facility_district'
            )}
            onChangeText={(text) =>
              onChange(
                'facility_district',
                text
              )
            }
            placeholder="Enter district"
          />

          <HealthcareField
            label="h. Region"
            value={value('region')}
            onChangeText={(text) =>
              onChange('region', text)
            }
            placeholder="Enter region"
          />

          <View style={styles.locationCard}>
            <View style={styles.locationIcon}>
              <Ionicons
                name="location-outline"
                size={23}
                color={ACCENT}
              />
            </View>

            <View
              style={
                styles.locationTextContainer
              }
            >
              <Text style={styles.locationTitle}>
                Site Coordinates
              </Text>

              <Text style={styles.locationText}>
                {latitude !== null &&
                longitude !== null
                  ? `${latitude.toFixed(
                      6
                    )}, ${longitude.toFixed(6)}`
                  : 'No coordinates captured.'}
              </Text>
            </View>

            <Pressable
              style={styles.captureButton}
              onPress={onCaptureLocation}
              disabled={capturingLocation}
            >
              <Text style={styles.captureText}>
                {capturingLocation
                  ? 'CAPTURING...'
                  : 'CAPTURE'}
              </Text>
            </Pressable>
          </View>
        </>
      )}

      {/* =================================================
          STEP 4 — ENVIRONMENTAL MANAGEMENT
      ================================================= */}

      {step === 4 && (
        <>
          <HealthcareSectionTitle
            number="04"
            title="ENVIRONMENTAL MANAGEMENT"
          />

          <YesNoQuestion
            number="4.1"
            label="Do you know of the country's environmental laws and regulations?"
            yes={checked(
              'knows_environmental_laws_yes'
            )}
            no={checked(
              'knows_environmental_laws_no'
            )}
            onYes={() =>
              setYesNo(
                'knows_environmental_laws',
                'yes'
              )
            }
            onNo={() =>
              setYesNo(
                'knows_environmental_laws',
                'no'
              )
            }
          />

          <YesNoQuestion
            number="4.1.1(i)"
            label="Do you know of the country's current environmental policy on waste management?"
            yes={checked(
              'knows_waste_policy_yes'
            )}
            no={checked(
              'knows_waste_policy_no'
            )}
            onYes={() =>
              setYesNo(
                'knows_waste_policy',
                'yes'
              )
            }
            onNo={() =>
              setYesNo(
                'knows_waste_policy',
                'no'
              )
            }
          />

          <YesNoQuestion
            number="4.1.1(ii)"
            label="Do you have a copy of the healthcare waste management guidelines?"
            yes={checked(
              'has_waste_guidelines_yes'
            )}
            no={checked(
              'has_waste_guidelines_no'
            )}
            onYes={() =>
              setYesNo(
                'has_waste_guidelines',
                'yes'
              )
            }
            onNo={() =>
              setYesNo(
                'has_waste_guidelines',
                'no'
              )
            }
          />

          <HealthcareSubTitle
            number="4.2"
            title="TYPE OF WASTE GENERATED"
          />

          <ToggleRow
            label="Solid Waste"
            selected={checked('solid_waste')}
            onPress={() =>
              onChange(
                'solid_waste',
                !checked('solid_waste')
              )
            }
          />

          {checked('solid_waste') && (
            <HealthcareField
              label="Specify Solid Waste"
              value={value(
                'solid_waste_specify'
              )}
              onChangeText={(text) =>
                onChange(
                  'solid_waste_specify',
                  text
                )
              }
              placeholder="Describe solid waste generated"
              multiline
            />
          )}

          <ToggleRow
            label="Liquid Waste"
            selected={checked(
              'liquid_waste'
            )}
            onPress={() =>
              onChange(
                'liquid_waste',
                !checked('liquid_waste')
              )
            }
          />

          {checked('liquid_waste') && (
            <HealthcareField
              label="Specify Liquid Waste"
              value={value(
                'liquid_waste_specify'
              )}
              onChangeText={(text) =>
                onChange(
                  'liquid_waste_specify',
                  text
                )
              }
              placeholder="Describe liquid waste generated"
              multiline
            />
          )}

          <HealthcareSubTitle
            number="4.3"
            title="WASTE CATEGORIES GENERATED PER DAY"
          />

          {WASTE_CATEGORIES.map(
            ([label, key]) => (
              <View
                key={key}
                style={styles.wasteCard}
              >
                <Text
                  style={styles.wasteTitle}
                >
                  {label}
                </Text>

                {key ===
                  'organic_substances' && (
                  <HealthcareField
                    label="Specify Organic Substance"
                    value={value(
                      'organic_substances_specify'
                    )}
                    onChangeText={(text) =>
                      onChange(
                        'organic_substances_specify',
                        text
                      )
                    }
                    placeholder="Specify"
                  />
                )}

                {key ===
                  'other_waste' && (
                  <HealthcareField
                    label="Specify Other Waste"
                    value={value(
                      'other_waste_specify'
                    )}
                    onChangeText={(text) =>
                      onChange(
                        'other_waste_specify',
                        text
                      )
                    }
                    placeholder="Specify"
                  />
                )}

                <View
                  style={styles.rangeRow}
                >
                  {[
                    [
                      '1–5 tonnes',
                      '1_5',
                    ],
                    [
                      '5–10 tonnes',
                      '5_10',
                    ],
                    [
                      '10–20 tonnes',
                      '10_20',
                    ],
                  ].map(
                    ([rangeLabel, range]) => (
                      <ChoiceButton
                        key={range}
                        label={rangeLabel}
                        compact
                        selected={checked(
                          `${key}_${range}`
                        )}
                        onPress={() =>
                          setWasteRange(
                            key,
                            range
                          )
                        }
                      />
                    )
                  )}
                </View>
              </View>
            )
          )}

          <YesNoQuestion
            number="4.4"
            label="Do you treat your waste in your facility?"
            yes={checked(
              'treat_waste_yes'
            )}
            no={checked('treat_waste_no')}
            onYes={() =>
              setYesNo(
                'treat_waste',
                'yes'
              )
            }
            onNo={() =>
              setYesNo(
                'treat_waste',
                'no'
              )
            }
          />

          {checked('treat_waste_yes') && (
            <>
              <HealthcareSubTitle
                number="4.5.1"
                title="WASTE TREATMENT METHOD"
              />

              <View
                style={styles.choiceGrid}
              >
                {[
                  [
                    'On-site Incinerator',
                    'onsite_incinerator',
                  ],
                  [
                    'Open Air Burning',
                    'open_air_burning',
                  ],
                  [
                    'Chemical Disinfestation',
                    'chemical_disinfestation',
                  ],
                  [
                    'Burial on Site',
                    'burial_on_site',
                  ],
                ].map(([label, key]) => (
                  <ChoiceButton
                    key={key}
                    label={label}
                    selected={checked(key)}
                    onPress={() =>
                      selectOne(key, [
                        'onsite_incinerator',
                        'open_air_burning',
                        'chemical_disinfestation',
                        'burial_on_site',
                      ])
                    }
                  />
                ))}
              </View>

              <HealthcareSubTitle
                number="4.5"
                title="DISPOSAL OF TREATED WASTE"
              />

              <View
                style={styles.choiceGrid}
              >
                {[
                  [
                    'Municipal Landfill',
                    'municipal_landfill',
                  ],
                  [
                    'Sewage Treatment Facility',
                    'sewage_treatment',
                  ],
                  [
                    'Off-site Incinerator',
                    'offsite_incinerator',
                  ],
                  [
                    'Soak Away',
                    'soak_away',
                  ],
                ].map(([label, key]) => (
                  <ChoiceButton
                    key={key}
                    label={label}
                    selected={checked(key)}
                    onPress={() =>
                      selectOne(key, [
                        'municipal_landfill',
                        'sewage_treatment',
                        'offsite_incinerator',
                        'soak_away',
                      ])
                    }
                  />
                ))}
              </View>

              <HealthcareField
                label="Others — Specify"
                value={value(
                  'other_treated_waste_disposal'
                )}
                onChangeText={(text) =>
                  onChange(
                    'other_treated_waste_disposal',
                    text
                  )
                }
                placeholder="Specify other disposal method"
              />
            </>
          )}

          {checked('treat_waste_no') && (
            <HealthcareField
              label="4.5.2  If No, how do you dispose of the waste?"
              value={value(
                'no_treatment_disposal'
              )}
              onChangeText={(text) =>
                onChange(
                  'no_treatment_disposal',
                  text
                )
              }
              placeholder="Describe disposal method"
              multiline
            />
          )}
        </>
      )}

      {/* =================================================
          STEP 5 — COMMENTS
      ================================================= */}

      {step === 5 && (
        <>
          <HealthcareSectionTitle
            number="05"
            title="COMMENTS & OBSERVATIONS"
          />

          <Text style={styles.helperText}>
            Consider housekeeping, location of
            treatment plants and generators,
            parking lots, adequate entrance and
            exit, and other relevant site
            observations.
          </Text>

          <HealthcareField
            label="Any Other Comments"
            value={value(
              'other_comments_1'
            )}
            onChangeText={(text) =>
              onChange(
                'other_comments_1',
                text
              )
            }
            placeholder="Enter comments and observations"
            multiline
          />
        </>
      )}

      {/* =================================================
          STEP 6 — RECOMMENDATIONS
      ================================================= */}

      {step === 6 && (
        <>
          <HealthcareSectionTitle
            number="06"
            title="RECOMMENDATIONS"
          />

          <Text style={styles.helperText}>
            Select the recommendation that
            reflects the outcome of the site
            verification.
          </Text>

          <View style={styles.choiceStack}>
            <RecommendationButton
              label="Environmental Permit could be granted"
              selected={checked(
                'permit_granted'
              )}
              onPress={() =>
                selectOne(
                  'permit_granted',
                  [
                    'permit_granted',
                    'certificate_granted',
                    'further_assessment',
                  ]
                )
              }
            />

            <RecommendationButton
              label="Environmental Certificate could be granted"
              selected={checked(
                'certificate_granted'
              )}
              onPress={() =>
                selectOne(
                  'certificate_granted',
                  [
                    'permit_granted',
                    'certificate_granted',
                    'further_assessment',
                  ]
                )
              }
            />

            <RecommendationButton
              label="Further Environmental Assessment required"
              selected={checked(
                'further_assessment'
              )}
              onPress={() =>
                selectOne(
                  'further_assessment',
                  [
                    'permit_granted',
                    'certificate_granted',
                    'further_assessment',
                  ]
                )
              }
            />
          </View>
        </>
      )}

      {showDatePicker &&
        Platform.OS === 'android' && (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="default"
            maximumDate={new Date()}
            onChange={handleDateChange}
          />
        )}

      <Modal
        visible={
          showDatePicker &&
          Platform.OS === 'ios'
        }
        transparent
        animationType="fade"
        onRequestClose={() =>
          setShowDatePicker(false)
        }
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>
                Select inspection date
              </Text>

              <Pressable
                onPress={() =>
                  setShowDatePicker(false)
                }
              >
                <Ionicons
                  name="close"
                  size={24}
                  color="#94a3b8"
                />
              </Pressable>
            </View>

            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="spinner"
              maximumDate={new Date()}
              onChange={handleDateChange}
              themeVariant="dark"
            />

            <Pressable
              style={styles.confirmButton}
              onPress={confirmIOSDate}
            >
              <Ionicons
                name="checkmark"
                size={20}
                color="#020617"
              />

              <Text
                style={styles.confirmText}
              >
                USE THIS DATE
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

/* =====================================================
   REUSABLE HEALTHCARE CONTROLS
===================================================== */

type HealthcareFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?:
    | 'default'
    | 'phone-pad'
    | 'numeric'
    | 'email-address';
  multiline?: boolean;
};

function HealthcareField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
}: HealthcareFieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#475569"
        keyboardType={keyboardType}
        multiline={multiline}
        textAlignVertical={
          multiline ? 'top' : 'center'
        }
        style={[
          styles.input,
          multiline &&
            styles.multilineInput,
        ]}
      />
    </View>
  );
}

function HealthcareSectionTitle({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionNumberBox}>
        <Text style={styles.sectionNumber}>
          {number}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        {title}
      </Text>
    </View>
  );
}

function HealthcareSubTitle({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <View style={styles.subSectionHeader}>
      <Text style={styles.subSectionNumber}>
        {number}
      </Text>

      <Text style={styles.subSectionTitle}>
        {title}
      </Text>
    </View>
  );
}

function QuestionText({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Text style={styles.questionText}>
      {children}
    </Text>
  );
}

function ChoiceButton({
  label,
  selected,
  onPress,
  compact = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.choiceButton,
        compact && styles.compactChoice,
        selected &&
          styles.choiceButtonSelected,
      ]}
    >
      <Text
        style={[
          styles.choiceButtonText,
          selected &&
            styles.choiceButtonTextSelected,
        ]}
      >
        {label}
      </Text>

      {selected && (
        <Ionicons
          name="checkmark-circle"
          size={18}
          color="#020617"
        />
      )}
    </Pressable>
  );
}

function ToggleRow({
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
      style={[
        styles.toggleRow,
        selected && styles.toggleRowSelected,
      ]}
    >
      <Text
        style={[
          styles.toggleLabel,
          selected && {
            color: '#ffffff',
          },
        ]}
      >
        {label}
      </Text>

      <Ionicons
        name={
          selected
            ? 'checkbox'
            : 'square-outline'
        }
        size={23}
        color={
          selected ? ACCENT : '#64748b'
        }
      />
    </Pressable>
  );
}

function YesNoQuestion({
  number,
  label,
  yes,
  no,
  onYes,
  onNo,
}: {
  number: string;
  label: string;
  yes: boolean;
  no: boolean;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <View style={styles.yesNoCard}>
      <Text style={styles.yesNoNumber}>
        {number}
      </Text>

      <Text style={styles.yesNoLabel}>
        {label}
      </Text>

      <View style={styles.yesNoActions}>
        <ChoiceButton
          label="Yes"
          selected={yes}
          onPress={onYes}
          compact
        />

        <ChoiceButton
          label="No"
          selected={no}
          onPress={onNo}
          compact
        />
      </View>
    </View>
  );
}

function RecommendationButton({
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
      style={[
        styles.recommendationButton,
        selected &&
          styles.recommendationSelected,
      ]}
    >
      <View style={styles.recommendationText}>
        <Text
          style={[
            styles.recommendationLabel,
            selected && {
              color: '#ffffff',
            },
          ]}
        >
          {label}
        </Text>
      </View>

      <Ionicons
        name={
          selected
            ? 'checkmark-circle'
            : 'ellipse-outline'
        }
        size={24}
        color={
          selected ? ACCENT : '#64748b'
        }
      />
    </Pressable>
  );
}

/* =====================================================
   HEALTHCARE DESIGN
===================================================== */

const styles = StyleSheet.create({
progressCard: {
  borderRadius: 24,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.35)',
  backgroundColor: '#071724',
  padding: 20,
  marginBottom: 26,
},

progressTopRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  marginBottom: 14,
},

progressIcon: {
  width: 52,
  height: 52,
  borderRadius: 17,
  backgroundColor: '#083344',
  alignItems: 'center',
  justifyContent: 'center',
},

  progressLabel: {
    color: ACCENT,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  progressTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 5,
  },

  progressSubtitle: {
  color: '#A5F3FC',
  fontSize: 12,
  marginTop: 4,
},

progressBadge: {
  minWidth: 64,
  borderRadius: 17,
  backgroundColor: '#0E7490',
  paddingHorizontal: 12,
  paddingVertical: 10,
  alignItems: 'center',
  justifyContent: 'center',
},

progressBadgeText: {
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: '900',
},


  progressTrack: {
    height: 6,
    borderRadius: 6,
    backgroundColor: '#172033',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: ACCENT,
  },

  sectionHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  marginTop: 15,
  marginBottom: 18,
  padding: 14,
  backgroundColor: '#071724',
  borderRadius: 18,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.32)',
},

sectionNumberBox: {
  minWidth: 48,
  minHeight: 38,
  borderRadius: 12,
  paddingHorizontal: 8,
  backgroundColor: '#083344',
  alignItems: 'center',
  justifyContent: 'center',
},

sectionNumber: {
  color: ACCENT,
  fontSize: 12,
  fontWeight: '900',
},

sectionTitle: {
  color: '#ffffff',
  fontSize: 15,
  fontWeight: '900',
  flex: 1,
},

  subSectionHeader: {
    borderRadius: 17,
    borderWidth: 1,
    borderColor:
      'rgba(34, 211, 238, 0.26)',
    backgroundColor:
      'rgba(8, 145, 178, 0.10)',
    padding: 14,
    marginTop: 10,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },

  subSectionNumber: {
    color: ACCENT,
    fontSize: 11,
    fontWeight: '900',
    marginRight: 10,
  },

  subSectionTitle: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
    flex: 1,
  },

  fieldGroup: {
    marginBottom: 16,
  },

  fieldLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },

  input: {
    minHeight: 54,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#164e63',
    backgroundColor: '#07111f',
    color: '#ffffff',
    fontSize: 14,
    paddingHorizontal: 15,
  },

  multilineInput: {
    minHeight: 120,
    paddingTop: 15,
    paddingBottom: 15,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },

  half: {
    flex: 1,
  },

  twoColumnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  smallField: {
    width: '48%',
  },

  dateInput: {
    minHeight: 54,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#164e63',
    backgroundColor: '#07111f',
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dateInputText: {
    color: '#ffffff',
    fontSize: 14,
  },

  placeholder: {
    color: '#475569',
  },

  locationCard: {
    minHeight: 86,
    borderRadius: 20,
    borderWidth: 1,
    borderColor:
      'rgba(34, 211, 238, 0.30)',
    backgroundColor: '#071724',
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  locationIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor:
      'rgba(34, 211, 238, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  locationTextContainer: {
    flex: 1,
  },

  locationTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },

  locationText: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 4,
  },

  captureButton: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor:
      'rgba(34, 211, 238, 0.12)',
  },

  captureText: {
    color: ACCENT,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  questionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 14,
  },

  helperText: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 20,
  },

  choiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 20,
  },

  choiceStack: {
    gap: 12,
  },

  choiceButton: {
    minHeight: 46,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#1e3a4a',
    backgroundColor: '#07111f',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  compactChoice: {
    minHeight: 42,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  choiceButtonSelected: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },

  choiceButtonText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '800',
  },

  choiceButtonTextSelected: {
    color: '#020617',
  },

  toggleRow: {
    minHeight: 58,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#1e3a4a',
    backgroundColor: '#07111f',
    paddingHorizontal: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  toggleRowSelected: {
    borderColor: ACCENT_DARK,
    backgroundColor:
      'rgba(8, 145, 178, 0.10)',
  },

  toggleLabel: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '800',
  },

  yesNoCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#1e3a4a',
    backgroundColor: '#071724',
    padding: 15,
    marginBottom: 16,
  },

  yesNoNumber: {
    color: ACCENT,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  yesNoLabel: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
    marginTop: 7,
  },

  yesNoActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 14,
  },

  wasteCard: {
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#1e3a4a',
    backgroundColor: '#071724',
    padding: 15,
    marginBottom: 12,
  },

  wasteTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 12,
  },

  rangeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  recommendationButton: {
    minHeight: 70,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#1e3a4a',
    backgroundColor: '#071724',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  recommendationSelected: {
    borderColor: ACCENT,
    backgroundColor:
      'rgba(8, 145, 178, 0.13)',
  },

  recommendationText: {
    flex: 1,
    paddingRight: 10,
  },

  recommendationLabel: {
    color: '#cbd5e1',
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 19,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor:
      'rgba(2, 6, 23, 0.78)',
    justifyContent: 'flex-end',
  },

  modalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: '#164e63',
    backgroundColor: '#07111f',
    padding: 22,
    paddingBottom: 36,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  modalTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
  },

  confirmButton: {
    minHeight: 54,
    borderRadius: 17,
    backgroundColor: ACCENT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },

  confirmText: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});