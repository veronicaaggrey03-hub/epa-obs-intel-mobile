import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import {
    Image,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import SignatureScreen from 'react-native-signature-canvas';

const AGRO_BROWN = '#5B3A1E';
const AGRO_DARK = '#24170D';
const AGRO_LIME = '#A3E635';
const INPUT_BG = '#0B1220';

const STEP_TITLES = [
  'Company & Employees',
  'Siting & Structure',
  'Storage & Spillage',
  'Ventilation & Safety',
  'Disposal & Recommendations',
  'Team & Sign',
];

type Props = {
  answers: Record<string, any>;
  onChange: (key: string, value: any) => void;
  latitude: number | null;
  longitude: number | null;
  capturingLocation: boolean;
  onCaptureLocation: () => void;
  currentStep: number;
};

const checklist: Record<
  string,
  { key: string; label: string }[]
> = {
  C: [
    {
      key: 'c1',
      label:
        'Pesticides storage / retail premises located at least 10–15m from sensitive areas such as playgrounds, watercourses, feedlots, animal shelters, schools, food markets, flammable materials and explosives?',
    },
    {
      key: 'c2',
      label: 'Site subject or prone to flooding?',
    },
    {
      key: 'c3',
      label:
        'Possibility of run-off from site contaminating surface or groundwater?',
    },
    {
      key: 'c4',
      label:
        'Easy access for pesticides delivery vehicles, fire-fighting vehicles and equipment?',
    },
  ],

  D: [
    { key: 'd1', label: 'Structure made of metal?' },
    { key: 'd2', label: 'Structure made of sandcrete?' },
    { key: 'd3', label: 'Structure made of wood?' },
    {
      key: 'd4',
      label: 'Presence of drainage system to contain run-off?',
    },
    {
      key: 'd5',
      label:
        'Storage structure fireproof, child-proof, animal-proof and burglar-proof?',
    },
    {
      key: 'd6',
      label: 'Storage floor resistant to chemical attack?',
    },
    {
      key: 'd7',
      label:
        'Storekeeper’s office separate from storage area?',
    },
    {
      key: 'd8',
      label:
        'Internal walls smooth and free from cracks to allow easy cleaning?',
    },
    {
      key: 'd9',
      label: 'Provision made for washing facilities?',
    },
    {
      key: 'd10',
      label: 'Protective clothing and respiratory masks?',
    },
    {
      key: 'd11',
      label:
        'Where store is a wooden structure, is there concrete bunding?',
    },
    {
      key: 'd12',
      label:
        'Store marked with 1-metre wide gangways between shelves or stacks that permit easy inspection and airflow?',
    },
    {
      key: 'd13',
      label: 'Timber or brick used as pallets on floor?',
    },
  ],

  E: [
    {
      key: 'e1',
      label:
        'Storage capacity adequate for easy access, movement and stacking of pesticides?',
    },
    {
      key: 'e2',
      label: 'Need to move containers to select pesticides?',
    },
    {
      key: 'e3',
      label:
        'Sufficient space for storing out-of-date stocks?',
    },
    {
      key: 'e4',
      label:
        'Sufficient space for storing empty containers awaiting disposal?',
    },
    {
      key: 'e5',
      label:
        'Stocks arranged to use the oldest first (first-in, first-out principle)?',
    },
  ],

  F: [
    {
      key: 'f1',
      label: 'Ramp at entrance to contain leakage or spills?',
    },
    {
      key: 'f2',
      label:
        'Absorbent material such as sand, sawdust, activated charcoal or absorptive clay available for emergency spills?',
    },
    {
      key: 'f3',
      label:
        'Floor concrete bunding available where structure is wooden?',
    },
  ],

  G: [
    { key: 'g1', label: 'Building well ventilated?' },
    {
      key: 'g2',
      label: 'Pesticides stored away from direct sunlight?',
    },
    {
      key: 'g3',
      label:
        'Working area for dispensing and repacking pesticides well ventilated and some distance from store entrance?',
    },
    { key: 'g4', label: 'Store well illuminated?' },
  ],

  H: [
    {
      key: 'h1',
      label:
        'Fire-fighting equipment such as fire extinguisher or fire-proof blanket available?',
    },
    {
      key: 'h2',
      label:
        'Containers arranged to minimise handling and mechanical damage?',
    },
    {
      key: 'h3',
      label:
        'Fire-fighting and decontamination equipment positioned at strategic, well-lit and clearly indicated points?',
    },
    {
      key: 'h4',
      label: 'Soap and water readily available for washing?',
    },
    {
      key: 'h5',
      label: 'Drum spanners and metal funnels available?',
    },
    {
      key: 'h6',
      label:
        'Area well marked and secured with weatherproof bright warning signs?',
    },
    {
      key: 'h7',
      label:
        'No Smoking, No Eating and No Drinking signs displayed inside and outside stores?',
    },
    {
      key: 'h8',
      label:
        'Warning signs such as Danger and Keep Off adequate and visible?',
    },
    { key: 'h9', label: 'Stock cards available?' },
    {
      key: 'h10',
      label:
        'Pesticide containers adequately and legibly labelled?',
    },
    { key: 'h11', label: 'Container labels intact?' },
    {
      key: 'h12',
      label: 'Personal protective equipment available?',
    },
    { key: 'h13', label: 'First Aid box available?' },
  ],

  I: [
    {
      key: 'i1',
      label: 'Premise has direct access to outside?',
    },
    {
      key: 'i2',
      label:
        'Sufficient emergency exits without passing through another room or building?',
    },
    {
      key: 'i3',
      label:
        'Doors and windows have secured locks to prevent unauthorised entry?',
    },
    {
      key: 'i4',
      label:
        'All access doors open outward in the direction of escape?',
    },
    { key: 'i5', label: 'Security guard present?' },
  ],

  J: [
    {
      key: 'j1',
      label: 'Existence of pesticide disposal system?',
    },
  ],
};

function padDate(value: number) {
  return String(value).padStart(2, '0');
}

function formatInspectionDateTime(date: Date) {
  return `${date.getFullYear()}-${padDate(
    date.getMonth() + 1
  )}-${padDate(date.getDate())}T${padDate(
    date.getHours()
  )}:${padDate(date.getMinutes())}`;
}

function parseInspectionDateTime(value?: string) {
  if (!value) {
    return new Date();
  }

  const parsed = new Date(value.replace(' ', 'T'));

  return Number.isNaN(parsed.getTime())
    ? new Date()
    : parsed;
}

export default function AgrochemicalExistingForm({
  answers,
  onChange,
  latitude,
  longitude,
  capturingLocation,
  onCaptureLocation,
  currentStep,
}: Props) {
  const step = Math.min(Math.max(currentStep, 1), 6);
  const [showInspectionDatePicker, setShowInspectionDatePicker] =
  useState(false);

  useEffect(() => {
  if (!answers.inspection_date_time) {
    onChange(
      'inspection_date_time',
      formatInspectionDateTime(new Date())
    );
  }
}, [answers.inspection_date_time]);

function handleInspectionDateChange(
  event: DateTimePickerEvent,
  selectedDate?: Date
) {
  setShowInspectionDatePicker(false);

  if (event.type === 'dismissed' || !selectedDate) {
    return;
  }

  const currentDateTime =
    parseInspectionDateTime(
      answers.inspection_date_time
    );

  currentDateTime.setFullYear(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate()
  );

  onChange(
    'inspection_date_time',
    formatInspectionDateTime(currentDateTime)
  );
}

const [showFacilitySignature, setShowFacilitySignature] =
  useState(false);

const facilitySignatureRef = useRef<any>(null);

function saveFacilitySignature(signatureData: string) {
  onChange('facility_signature', signatureData);
  onChange('facility_signature_confirmed', true);
  setShowFacilitySignature(false);
}

function clearFacilitySignature() {
  onChange('facility_signature', '');
  onChange('facility_signature_confirmed', false);
}

  return (
    <View>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="leaf-outline"
              size={27}
              color={AGRO_LIME}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>
              AGROCHEMICAL SITE VERIFICATION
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

        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              {
                width: `${(step / 6) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      {step === 1 && (
        <>
          <Section number="A" title="BACKGROUND INFORMATION" />

          <Field
            label="Company Name"
            value={answers.company_name}
            onChange={(value) =>
              onChange('company_name', value)
            }
          />

          <Field
            label="Owner of Company"
            value={answers.owner_name}
            onChange={(value) =>
              onChange('owner_name', value)
            }
          />

          <Field
            label="Contact Person"
            value={answers.contact_person}
            onChange={(value) =>
              onChange('contact_person', value)
            }
          />

          <Field
            label="Position"
            value={answers.contact_position}
            onChange={(value) =>
              onChange('contact_position', value)
            }
          />

          <Field
            label="Location of Premise"
            value={answers.premise_location}
            onChange={(value) =>
              onChange('premise_location', value)
            }
          />

          <Field
            label="Postal Address"
            value={answers.postal_address}
            onChange={(value) =>
              onChange('postal_address', value)
            }
          />

          <Field
            label="Reference Number"
            value={answers.reference_number}
            onChange={(value) =>
              onChange('reference_number', value)
            }
          />

          <Field
            label="License Number"
            value={answers.license_number}
            onChange={(value) =>
              onChange('license_number', value)
            }
          />

          <Field
            label="District"
            value={answers.district}
            onChange={(value) =>
              onChange('district', value)
            }
          />

          <Field
            label="Region"
            value={answers.region}
            onChange={(value) =>
              onChange('region', value)
            }
          />

          <Field
            label="Town"
            value={answers.town}
            onChange={(value) =>
              onChange('town', value)
            }
          />

          <Field
            label="Telephone / Fax"
            value={answers.telephone_fax}
            keyboardType="phone-pad"
            onChange={(value) =>
              onChange('telephone_fax', value)
            }
          />

          <Field
            label="Contact Number"
            value={answers.contact_number}
            keyboardType="phone-pad"
            onChange={(value) =>
              onChange('contact_number', value)
            }
          />

          <Field
            label="Email"
            value={answers.email}
            keyboardType="email-address"
            onChange={(value) =>
              onChange('email', value)
            }
          />
<View style={styles.fieldWrap}>
  <Text style={styles.fieldLabel}>
    Inspection Date / Time
  </Text>

  <Pressable
    style={styles.inspectionDateField}
    onPress={() =>
      setShowInspectionDatePicker(true)
    }
  >
    <View style={{ flex: 1 }}>
      <Text style={styles.inspectionDateValue}>
        {answers.inspection_date_time
  ? String(answers.inspection_date_time).replace('T', ' ')
  : 'Automatically setting date and time...'}
      </Text>

      <Text style={styles.inspectionDateHint}>
        Time is recorded automatically • Tap to change date
      </Text>
    </View>

    <Ionicons
      name="calendar-outline"
      size={21}
      color={AGRO_LIME}
    />
  </Pressable>

  {showInspectionDatePicker && (
    <DateTimePicker
      value={parseInspectionDateTime(
        answers.inspection_date_time
      )}
      mode="date"
      display="default"
      onChange={handleInspectionDateChange}
    />
  )}
</View>

          <View style={styles.gpsCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.gpsLabel}>
                GPS LOCATION
              </Text>

              <Text style={styles.gpsValue}>
                {latitude !== null &&
                longitude !== null
                  ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                  : 'Not captured'}
              </Text>
            </View>

            <Pressable
              onPress={onCaptureLocation}
              disabled={capturingLocation}
              style={styles.gpsButton}
            >
              <Ionicons
                name="location-outline"
                size={18}
                color={AGRO_LIME}
              />

              <Text style={styles.gpsButtonText}>
                {capturingLocation
                  ? 'CAPTURING...'
                  : 'CAPTURE'}
              </Text>
            </Pressable>
          </View>

          <Section number="B" title="EMPLOYEE INFORMATION" />

          <Field
            label="Number of Persons Employed"
            value={answers.number_of_employees}
            keyboardType="number-pad"
            onChange={(value) =>
              onChange('number_of_employees', value)
            }
          />

          {[1, 2, 3].map((employee) => (
            <View
              key={employee}
              style={styles.employeeCard}
            >
              <Text style={styles.employeeTitle}>
                EMPLOYEE {employee}
              </Text>

              <Field
                label="Name"
                value={
                  answers[`employee${employee}_name`]
                }
                onChange={(value) =>
                  onChange(
                    `employee${employee}_name`,
                    value
                  )
                }
              />

              <Field
                label="Sex"
                value={
                  answers[`employee${employee}_sex`]
                }
                placeholder="Male / Female"
                onChange={(value) =>
                  onChange(
                    `employee${employee}_sex`,
                    value
                  )
                }
              />

              <Field
                label="Age"
                value={
                  answers[`employee${employee}_age`]
                }
                keyboardType="number-pad"
                onChange={(value) =>
                  onChange(
                    `employee${employee}_age`,
                    value
                  )
                }
              />

              <Field
                label="Position"
                value={
                  answers[
                    `employee${employee}_position`
                  ]
                }
                onChange={(value) =>
                  onChange(
                    `employee${employee}_position`,
                    value
                  )
                }
              />

              <Field
                label="Qualification / Training"
                value={
                  answers[
                    `employee${employee}_qualification`
                  ]
                }
                onChange={(value) =>
                  onChange(
                    `employee${employee}_qualification`,
                    value
                  )
                }
              />
            </View>
          ))}
        </>
      )}

      {step === 2 && (
        <>
          <ChecklistSection
            number="C"
            title="SITING OF PREMISE"
            questions={checklist.C}
            answers={answers}
            onChange={onChange}
          />

          {answers.c1 === 'Yes' && (
            <Field
              label="C1 — If Yes, comments"
              value={answers.c1_comment}
              multiline
              onChange={(value) =>
                onChange('c1_comment', value)
              }
            />
          )}

          <ChecklistSection
            number="D"
            title="STORAGE / RETAIL STRUCTURE AND AREA"
            questions={checklist.D}
            answers={answers}
            onChange={onChange}
          />
        </>
      )}

      {step === 3 && (
        <>
          <ChecklistSection
            number="E"
            title="STORAGE CAPACITY"
            questions={checklist.E}
            answers={answers}
            onChange={onChange}
          />

          <ChecklistSection
            number="F"
            title="SPILLAGE CONTAINMENT"
            questions={checklist.F}
            answers={answers}
            onChange={onChange}
          />
        </>
      )}

      {step === 4 && (
        <>
          <ChecklistSection
            number="G"
            title="VENTILATION & LIGHT"
            questions={checklist.G}
            answers={answers}
            onChange={onChange}
          />

          <ChecklistSection
            number="H"
            title="ENVIRONMENTAL HEALTH AND SAFETY"
            questions={checklist.H}
            answers={answers}
            onChange={onChange}
          />
        </>
      )}

      {step === 5 && (
        <>
          <ChecklistSection
            number="I"
            title="ENTRANCE AND EXIT"
            questions={checklist.I}
            answers={answers}
            onChange={onChange}
          />

          <ChecklistSection
            number="J"
            title="PESTICIDES DISPOSAL OPTIONS"
            questions={checklist.J}
            answers={answers}
            onChange={onChange}
          />

          <Section
            number="K"
            title="OTHER INFORMATION AND COMMENTS"
          />

          <Field
            label="Other Information / Inspection Comments"
            value={answers.other_information}
            multiline
            onChange={(value) =>
              onChange('other_information', value)
            }
          />

          <Section number="L" title="RECOMMENDATIONS" />

          <Field
            label="Recommendations"
            value={answers.recommendations}
            multiline
            onChange={(value) =>
              onChange('recommendations', value)
            }
          />

          <Section
            number="M"
            title="FACILITY REPRESENTATIVE"
          />

          <Field
            label="Facility Representative"
            value={answers.facility_representative}
            onChange={(value) =>
              onChange(
                'facility_representative',
                value
              )
            }
          />

          <Field
            label="Representative Position"
            value={answers.representative_position}
            onChange={(value) =>
              onChange(
                'representative_position',
                value
              )
            }
          />

          <View style={styles.facilitySignatureCard}>
  <Text style={styles.facilitySignatureLabel}>
    FACILITY REPRESENTATIVE SIGNATURE
  </Text>

  <Text style={styles.facilitySignatureHelp}>
    The facility representative should sign here before the
    inspection team leaves the site.
  </Text>

  {answers.facility_signature ? (
    <View style={styles.signaturePreview}>
      <Image
        source={{ uri: answers.facility_signature }}
        style={styles.signatureImage}
        resizeMode="contain"
      />
    </View>
  ) : (
    <View style={styles.signatureEmpty}>
      <Ionicons
        name="create-outline"
        size={26}
        color={AGRO_LIME}
      />

      <Text style={styles.signatureEmptyText}>
        No signature captured
      </Text>
    </View>
  )}

  {answers.facility_signature_confirmed ? (
  <View style={styles.signatureLockedCard}>
    <Ionicons
      name="checkmark-circle"
      size={21}
      color={AGRO_LIME}
    />

    <View style={{ flex: 1 }}>
      <Text style={styles.signatureLockedTitle}>
        SIGNATURE CONFIRMED
      </Text>

      <Text style={styles.signatureLockedText}>
        Facility representative signature has been saved and is locked.
      </Text>
    </View>

    <Ionicons
      name="lock-closed-outline"
      size={19}
      color={AGRO_LIME}
    />
  </View>
) : (
  <View style={styles.signatureActions}>
    <Pressable
      onPress={() => setShowFacilitySignature(true)}
      style={styles.signButton}
    >
      <Ionicons
        name="pencil-outline"
        size={18}
        color={AGRO_DARK}
      />

      <Text style={styles.signButtonText}>
        {answers.facility_signature
          ? 'SIGN AGAIN'
          : 'SIGN NOW'}
      </Text>
    </Pressable>

    {!!answers.facility_signature && (
      <Pressable
        onPress={clearFacilitySignature}
        style={styles.removeSignatureButton}
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color="#FCA5A5"
        />

        <Text style={styles.removeSignatureText}>
          REMOVE
        </Text>
      </Pressable>
    )}
  </View>
)}
</View>
        </>
      )}

      {step === 6 && (
        <View style={styles.finalNotice}>
          <Ionicons
            name="people-outline"
            size={26}
            color={AGRO_LIME}
          />

          <Text style={styles.finalTitle}>
            Inspection Team & Signatures
          </Text>

          <Text style={styles.finalText}>
            Add collaborating officers and complete
            officer signatures below.
          </Text>
        </View>
      )}
      
<Modal
  visible={showFacilitySignature}
  animationType="slide"
  presentationStyle="fullScreen"
  onRequestClose={() =>
    setShowFacilitySignature(false)
  }
>
  <View style={styles.signatureModal}>
    <View style={styles.signatureModalHeader}>
      <Pressable
        onPress={() =>
          setShowFacilitySignature(false)
        }
        style={styles.signatureCloseButton}
      >
        <Ionicons
          name="close"
          size={24}
          color="#FFFFFF"
        />
      </Pressable>

      <View style={{ flex: 1 }}>
        <Text style={styles.signatureModalTitle}>
          Facility Representative Signature
        </Text>

        <Text style={styles.signatureModalSubtitle}>
          {answers.facility_representative ||
            'Facility Representative'}
        </Text>
      </View>
    </View>

    <View style={styles.signatureCanvas}>
      <SignatureScreen
        ref={facilitySignatureRef}
        onOK={saveFacilitySignature}
        onEmpty={() => {}}
        descriptionText="Sign inside the box"
        clearText="Clear"
        confirmText="Use Signature"
        autoClear={false}
        imageType="image/png"
        webStyle={`
          .m-signature-pad {
            box-shadow: none;
            border: none;
            margin: 0;
          }

          .m-signature-pad--body {
            border: 2px solid #A3E635;
            border-radius: 14px;
            background-color: #ffffff;
          }

          .m-signature-pad--body canvas {
            width: 100% !important;
            height: 100% !important;
          }

          body, html {
            background-color: #24170D;
          }
        `}
      />
    </View>
    <View style={styles.signatureModalActions}>
  <Pressable
    style={styles.removeSignatureButton}
    onPress={() =>
      facilitySignatureRef.current?.clearSignature()
    }
  >
    <Ionicons
      name="trash-outline"
      size={19}
      color="#FCA5A5"
    />

    <Text style={styles.removeSignatureText}>
      CLEAR
    </Text>
  </Pressable>

  <Pressable
    style={styles.signButton}
    onPress={() =>
      facilitySignatureRef.current?.readSignature()
    }
  >
    <Ionicons
      name="checkmark"
      size={20}
      color={AGRO_DARK}
    />

    <Text style={styles.signButtonText}>
      SAVE SIGNATURE
    </Text>
  </Pressable>
</View>
  </View>
</Modal>

    </View>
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

function ChecklistSection({
  number,
  title,
  questions,
  answers,
  onChange,
}: {
  number: string;
  title: string;
  questions: { key: string; label: string }[];
  answers: Record<string, any>;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <>
      <Section number={number} title={title} />

      {questions.map((question) => (
        <Question
          key={question.key}
          label={question.label}
          value={answers[question.key]}
          onChange={(value) =>
            onChange(question.key, value)
          }
        />
      ))}
    </>
  );
}

function Question({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.questionCard}>
      <Text style={styles.questionText}>
        {label}
      </Text>

      <View style={styles.answerRow}>
        {['Yes', 'No', 'N/A'].map((option) => {
          const selected = value === option;

          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={[
                styles.answerButton,
                selected &&
                  styles.answerButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.answerText,
                  selected &&
                    styles.answerTextSelected,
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

function Field({
  label,
  value,
  onChange,
  placeholder = '',
  multiline = false,
  keyboardType = 'default',
}: {
  label: string;
  value?: any;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: any;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <TextInput
        value={
          value === null || value === undefined
            ? ''
            : String(value)
        }
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          styles.input,
          multiline && styles.textArea,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.32)',
    backgroundColor: AGRO_DARK,
    padding: 20,
    marginBottom: 26,
  },

  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },

  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: AGRO_BROWN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  eyebrow: {
    color: AGRO_LIME,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 5,
  },

  heroSubtitle: {
    color: '#D9F99D',
    fontSize: 12,
    marginTop: 4,
  },

  stepBadge: {
    minWidth: 64,
    borderRadius: 17,
    backgroundColor: AGRO_BROWN,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepBadgeText: {
    color: AGRO_LIME,
    fontSize: 14,
    fontWeight: '900',
  },

  track: {
    height: 7,
    borderRadius: 999,
    backgroundColor: '#3F2B1C',
    overflow: 'hidden',
  },

  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: AGRO_LIME,
  },

  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 15,
    marginBottom: 18,
    padding: 14,
    backgroundColor: AGRO_DARK,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.30)',
  },

  sectionNumber: {
    minWidth: 48,
    minHeight: 38,
    borderRadius: 12,
    paddingHorizontal: 8,
    backgroundColor: AGRO_BROWN,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionNumberText: {
    color: AGRO_LIME,
    fontSize: 12,
    fontWeight: '900',
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    flex: 1,
  },

  fieldWrap: {
    marginBottom: 15,
  },

  fieldLabel: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 7,
  },

  input: {
    minHeight: 50,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: INPUT_BG,
    color: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },

  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },

  gpsCard: {
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.28)',
    backgroundColor: '#111827',
    padding: 15,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  gpsLabel: {
    color: AGRO_LIME,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  gpsValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 5,
  },

  gpsButton: {
    minHeight: 42,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: AGRO_LIME,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  gpsButtonText: {
    color: AGRO_LIME,
    fontSize: 9,
    fontWeight: '900',
  },

  employeeCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#07111F',
    padding: 15,
    marginBottom: 18,
  },

  employeeTitle: {
    color: AGRO_LIME,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginBottom: 14,
  },

  questionCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#07111F',
    padding: 15,
    marginBottom: 13,
  },

  questionText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },

  answerRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 13,
  },

  answerButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#475569',
    backgroundColor: INPUT_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },

  answerButtonSelected: {
    backgroundColor: AGRO_BROWN,
    borderColor: AGRO_LIME,
  },

  answerText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '900',
  },

  answerTextSelected: {
    color: AGRO_LIME,
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.30)',
    backgroundColor: AGRO_DARK,
    padding: 14,
    marginBottom: 18,
  },

  noticeText: {
    flex: 1,
    color: '#D9F99D',
    fontSize: 11,
    lineHeight: 17,
  },

  finalNotice: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.30)',
    backgroundColor: AGRO_DARK,
    padding: 20,
    alignItems: 'center',
  },

  finalTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 10,
  },

  finalText: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
  },

  facilitySignatureCard: {
  borderRadius: 18,
  borderWidth: 1,
  borderColor: 'rgba(163, 230, 53, 0.35)',
  backgroundColor: AGRO_DARK,
  padding: 16,
  marginBottom: 18,
},

facilitySignatureLabel: {
  color: AGRO_LIME,
  fontSize: 11,
  fontWeight: '900',
  letterSpacing: 1,
},

facilitySignatureHelp: {
  color: '#D9F99D',
  fontSize: 11,
  lineHeight: 17,
  marginTop: 7,
  marginBottom: 14,
},

signaturePreview: {
  height: 130,
  borderRadius: 14,
  backgroundColor: '#FFFFFF',
  overflow: 'hidden',
  marginBottom: 14,
},

signatureImage: {
  width: '100%',
  height: '100%',
},

signatureEmpty: {
  height: 120,
  borderRadius: 14,
  borderWidth: 1,
  borderStyle: 'dashed',
  borderColor: '#64748B',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 14,
},

signatureEmptyText: {
  color: '#94A3B8',
  fontSize: 11,
  fontWeight: '700',
  marginTop: 7,
},

signatureActions: {
  flexDirection: 'row',
  gap: 10,
},

signButton: {
  flex: 1,
  minHeight: 48,
  borderRadius: 14,
  backgroundColor: AGRO_LIME,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
},

signButtonText: {
  color: AGRO_DARK,
  fontSize: 11,
  fontWeight: '900',
},

removeSignatureButton: {
  minHeight: 48,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: '#7F1D1D',
  paddingHorizontal: 16,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
},

removeSignatureText: {
  color: '#FCA5A5',
  fontSize: 10,
  fontWeight: '900',
},

signatureModal: {
  flex: 1,
  backgroundColor: AGRO_DARK,
  paddingTop: 55,
},

signatureModalHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 14,
  paddingHorizontal: 18,
  paddingBottom: 18,
},

signatureCloseButton: {
  width: 44,
  height: 44,
  borderRadius: 14,
  backgroundColor: AGRO_BROWN,
  alignItems: 'center',
  justifyContent: 'center',
},

signatureModalTitle: {
  color: '#FFFFFF',
  fontSize: 18,
  fontWeight: '900',
},

signatureModalSubtitle: {
  color: AGRO_LIME,
  fontSize: 12,
  marginTop: 4,
},

signatureCanvas: {
  flex: 1,
  marginHorizontal: 18,
  marginBottom: 25,
  borderRadius: 18,
  overflow: 'hidden',
},
signatureModalActions: {
  flexDirection: 'row',
  gap: 10,
  paddingHorizontal: 18,
  paddingBottom: 45,
  paddingTop: 10,
},

signatureLockedCard: {
  minHeight: 58,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: 'rgba(163, 230, 53, 0.35)',
  backgroundColor: 'rgba(163, 230, 53, 0.08)',
  paddingHorizontal: 14,
  paddingVertical: 11,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
},

signatureLockedTitle: {
  color: AGRO_LIME,
  fontSize: 10,
  fontWeight: '900',
  letterSpacing: 0.8,
},

signatureLockedText: {
  color: '#D9F99D',
  fontSize: 10,
  lineHeight: 15,
  marginTop: 3,
},

inspectionDateField: {
  minHeight: 62,
  borderRadius: 15,
  borderWidth: 1,
  borderColor: 'rgba(163, 230, 53, 0.35)',
  backgroundColor: INPUT_BG,
  paddingHorizontal: 14,
  paddingVertical: 11,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
},

inspectionDateValue: {
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: '800',
},

inspectionDateHint: {
  color: '#94A3B8',
  fontSize: 10,
  marginTop: 4,
},

});