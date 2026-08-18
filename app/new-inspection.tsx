import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { decode } from 'base64-arraybuffer';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import SignatureScreen from 'react-native-signature-canvas';
import AgrochemicalExistingForm from '../components/AgrochemicalExistingForm';
import CarWashExistingForm from '../components/CarWashExistingForm';
import FuelStationExistingForm from '../components/FuelStationExistingForm';
import HealthcareExistingForm from '../components/HealthcareExistingForm';
import HospitalityExistingForm from '../components/HospitalityExistingForm';
import InfrastructureExistingForm from '../components/InfrastructureExistingForm';
import LPGExistingForm from '../components/LPGExistingForm';
import MastExistingForm from '../components/MastExistingForm';
import {
  getSectorTheme,
  TOP_LEVEL_SCREENING_SECTORS,
} from '../utils/sectorThemes';


import {
  buildMobileComplianceAnswers,
  loadComplianceTemplateForMobile,
  persistMobileComplianceResponses,
  type MobileComplianceAnswerDraft,
  type MobileComplianceTemplate,
} from '../utils/complianceChecklist';
import {
  formTypeForInspectionType,
  getSubtypeOptionsForSector,
  normalizeInspectionType,
  normalizeSectorKey,
  normalizeSubtypeKey,
  WORKFLOW_SCHEMA_VERSION
} from '../utils/inspectionContract';
import {
  saveMobileInspectionSignature
} from '../utils/inspectionRepository';
import {
  createStableInspectionId,
  enqueueInspectionDraft,
  enqueueOfflineAction,
  enqueueOfflineSubmissionIntent,
  getDeterministicQuestionEvidencePath,
  getDeterministicSignaturePath,
  loadOfflineDraft
} from '../utils/offlineSync';
import {
  flattenSectorAnswers,
  getMobileSectorFormSchema,
  mergeSectorAnswersIntoWorkflowData,
} from '../utils/sectorFormSchemas';
import { supabase } from '../utils/supabase';

type InspectionPhoto = {
  id: string;
  uri: string;
  fileName: string;
  mimeType: string;
};

type FormValues = {
  // Basic inspection details
  registrationFileNo: string;
  receiptDate: string;
  inspectionDate: string;
  siteName: string;
  operatorName: string;
  companyName: string;
  contactNumber: string;

  // Undertaking details
  undertakingType: string;
  component1: string;
  component2: string;
  component3: string;
  component4: string;
  component5: string;
  capacity: string;
  landTake: string;
  liquidWaste: string;
  solidWaste: string;
  gaseousWaste: string;
  undertakingComments: string;

  // Site information
  plotNo: string;
  streetArea: string;
  town: string;
  district: string;
  region: string;
  majorLandmark: string;
  currentZoning: string;
  adjacentLandUse: string;
  north: string;
  south: string;
  east: string;
  west: string;
  existingInfrastructure: string;
  siteInfoComments: string;

  // Environmental impacts
  constructionImpacts: string;
  operationalImpacts: string;
  impactsAddressed: string;
  mitigationMeasures: string;

  // Consultations
  consultName1: string;
  consultContact1: string;
  consultLocation1: string;
  consultComment1: string;

  consultName2: string;
  consultContact2: string;
  consultLocation2: string;
  consultComment2: string;

  consultName3: string;
  consultContact3: string;
  consultLocation3: string;
  consultComment3: string;

  // Findings and recommendations
  observations: string;
  officerComments: string;
  recommendations: string;
  permitRecommended: string;
  additionalInfoRequired: string;
  perRecommended: string;
  eiaRecommended: string;
  permitDeclined: string;
  permitDeclineReason: string;

  // Officer declaration
  officer1Name: string;
  officer1Date: string;
  officer2Name: string;
  officer2Date: string;

  // Other workflows
  existingOperations: string;
  complianceFindings: string;
  correctiveAction: string;
  complaintSource: string;
  complaintDetails: string;
};

type DateFieldName =
  | 'receiptDate'
  | 'inspectionDate'
  | 'officer1Date'
  | 'officer2Date';

  type SignatureOfficer = 'officer1' | 'officer2';

type OfficerSignature = {
  uri: string;
  fileName: string;
  mimeType: string;
  storagePath?: string;
};

type StoredOfficerSignature = {
  storagePath: string;
  fileName: string;
  mimeType: string;
};

type OfficerProfile = {
  id: string;
  full_name: string;
  email: string;
  staff_id: string | null;
  role: string | null;
  office: string | null;
};

type InspectionCollaborator = {
  id: string;
  officer_id: string;
  role: string;
  can_sign: boolean;
  signature_data: string | null;
  signed_at: string | null;
  participation_status: string;
  officer_profiles: OfficerProfile | null;
};


const initialValues: FormValues = {
  registrationFileNo: '',
  receiptDate: '',
  inspectionDate: '',
  siteName: '',
  operatorName: '',
  companyName: '',
  contactNumber: '',

  undertakingType: '',
  component1: '',
  component2: '',
  component3: '',
  component4: '',
  component5: '',
  capacity: '',
  landTake: '',
  liquidWaste: '',
  solidWaste: '',
  gaseousWaste: '',
  undertakingComments: '',

  plotNo: '',
  streetArea: '',
  town: '',
  district: '',
  region: '',
  majorLandmark: '',
  currentZoning: '',
  adjacentLandUse: '',
  north: '',
  south: '',
  east: '',
  west: '',
  existingInfrastructure: '',
  siteInfoComments: '',

  constructionImpacts: '',
  operationalImpacts: '',
  impactsAddressed: '',
  mitigationMeasures: '',

  consultName1: '',
  consultContact1: '',
  consultLocation1: '',
  consultComment1: '',

  consultName2: '',
  consultContact2: '',
  consultLocation2: '',
  consultComment2: '',

  consultName3: '',
  consultContact3: '',
  consultLocation3: '',
  consultComment3: '',

  observations: '',
  officerComments: '',
  recommendations: '',
  permitRecommended: '',
  additionalInfoRequired: '',
  perRecommended: '',
  eiaRecommended: '',
  permitDeclined: '',
  permitDeclineReason: '',

  officer1Name: '',
  officer1Date: '',
  officer2Name: '',
  officer2Date: '',

  existingOperations: '',
  complianceFindings: '',
  correctiveAction: '',
  complaintSource: '',
  complaintDetails: '',
};

const SCREENING_SECTOR_OPTIONS = [
  ...TOP_LEVEL_SCREENING_SECTORS,
];

const SCREENING_SUBTYPE_OPTIONS: Record<
  string,
  { label: string; value: string }[]
> = {
  healthcare: [
    { label: 'Hospital', value: 'hospital' },
    { label: 'Clinic', value: 'clinic' },
    { label: 'Maternity', value: 'maternity' },
    { label: 'Health Centre', value: 'healthCentre' },
    { label: 'Diagnostic Centre', value: 'diagnosticCentre' },
    { label: 'Medical Laboratory', value: 'medicalLaboratory' },
    { label: 'Dental Clinic', value: 'dentalClinic' },
    { label: 'Specialist Facility', value: 'specialistFacility' },
    { label: 'Mortuary', value: 'mortuary' },
  ],

  hospitality: [
    { label: 'Hotel', value: 'Hotel' },
    { label: 'Guest House', value: 'Guest House' },
    { label: 'Lodge', value: 'Lodge' },
    { label: 'Resort', value: 'Resort' },
    { label: 'Restaurant', value: 'Restaurant' },
    { label: 'Event Centre', value: 'Event Centre' },
    { label: 'Catering Facility', value: 'Catering Facility' },
  ],

  fuel_service_station: [
    { label: 'Fuel Filling Station', value: 'fuelFillingStation' },
    { label: 'Fuel Service Station', value: 'fuelServiceStation' },
    { label: 'Fuel Depot', value: 'fuelDepot' },
  ],

  lpg: [
    { label: 'LPG Filling Plant', value: 'lpgFillingPlant' },
    { label: 'LPG Refilling Station', value: 'lpgRefillingStation' },
    { label: 'Cylinder Retail / Cage', value: 'cylinderRetail' },
    { label: 'Bulk LPG Storage', value: 'bulkStorage' },
    { label: 'LPG Distribution Depot', value: 'distributionDepot' },
  ],

  mining_support: [
    { label: 'Laboratory / Assay Services', value: 'laboratoryAssay' },
    { label: 'Equipment Maintenance', value: 'equipmentMaintenance' },
    { label: 'Mine Operations Contractor', value: 'mineOperationsContractor' },
    { label: 'Civil / Construction Support', value: 'civilConstructionSupport' },
    { label: 'Drilling / Blasting Services', value: 'drillingBlasting' },
    { label: 'Haulage / Logistics', value: 'haulageLogistics' },
    { label: 'Manpower Services', value: 'manpowerServices' },
    { label: 'Engineering / Technical Services', value: 'engineeringTechnical' },
    { label: 'Explosives / Consumables Supply', value: 'explosivesConsumables' },
  ],

  actual_mining: [
    { label: 'Surface Hard-Rock Mining', value: 'surfaceHardRock' },
    { label: 'Underground Mining', value: 'undergroundMining' },
    { label: 'Alluvial Mining', value: 'alluvialMining' },
    { label: 'Quarrying', value: 'quarrying' },
    { label: 'Sand Winning', value: 'sandWinning' },
    { label: 'Clay Winning', value: 'clayWinning' },
    { label: 'Crusher / Aggregate Processing', value: 'crusherAggregate' },
    { label: 'Mineral Processing', value: 'mineralProcessing' },
    { label: 'Tailings / Mine Waste Facility', value: 'tailingsMineWaste' },
  ],

  manufacturing: [
    { label: 'Wood / Sawmill', value: 'woodSawmill' },
    { label: 'Furniture / Joinery', value: 'furnitureJoinery' },
    { label: 'Pure / Sachet Water', value: 'pureWater' },
    { label: 'Bottled Water', value: 'bottledWater' },
    { label: 'Food Processing', value: 'foodProcessing' },
    { label: 'Cereal / Tombrown Processing', value: 'cerealProcessing' },
    { label: 'Palm Oil Processing', value: 'palmOilProcessing' },
    { label: 'Charcoal Production', value: 'charcoalProduction' },
    { label: 'Metal Fabrication', value: 'metalFabrication' },
    { label: 'Textile / Garment', value: 'textileGarment' },
    { label: 'Plastic Manufacturing / Recycling', value: 'plasticManufacturing' },
    { label: 'Chemical / Blending', value: 'chemicalBlending' },
    { label: 'Soap / Detergent Production', value: 'soapDetergent' },
    { label: 'Paint Production', value: 'paintProduction' },
    { label: 'Block / Concrete Products', value: 'blockConcrete' },
    { label: 'Commercial Bakery', value: 'commercialBakery' },
  ],

  infrastructure: [
    { label: 'Residential Apartments', value: 'residentialApartments' },
    { label: 'Hostel / Student Accommodation', value: 'hostelAccommodation' },
    { label: 'Office Building', value: 'officeBuilding' },
    { label: 'Retail Store', value: 'retailStore' },
    { label: 'Warehouse', value: 'warehouse' },
    { label: 'Church / Religious Facility', value: 'religiousFacility' },
    { label: 'School / Educational Facility', value: 'educationalFacility' },
    { label: 'Garage / Workshop', value: 'garageWorkshop' },
    { label: 'Shopping / Commercial Complex', value: 'commercialComplex' },
    { label: 'Supermarket', value: 'supermarket' },
    { label: 'Funeral Home', value: 'funeralHome' },
    { label: 'Printing Press', value: 'printingPress' },
    { label: 'Commercial Laundry / Dry Cleaning', value: 'commercialLaundry' },
    { label: 'Cold Store', value: 'coldStore' },
    { label: 'Mixed Use Development', value: 'mixedUse' },
    { label: 'Road / Drainage Works', value: 'roadDrainage' },
    { label: 'Bridge / Culvert Works', value: 'bridgeCulvert' },
  ],

  agrochemical: [
    { label: 'Retail', value: 'retail' },
    { label: 'Warehouse / Storage', value: 'warehouseStorage' },
    { label: 'Wholesale / Distribution', value: 'wholesaleDistribution' },
    { label: 'Fertiliser Storage / Distribution', value: 'fertiliserStorage' },
    { label: 'Combined Retail + Storage', value: 'combinedRetailStorage' },
  ],

  gold_buying: [
    { label: 'Buying Office', value: 'buyingOffice' },
    { label: 'Buying + Assay', value: 'buyingAssay' },
    { label: 'Buying + Smelting', value: 'buyingSmelting' },
    { label: 'Refinery', value: 'refinery' },
    { label: 'Processing / Recovery', value: 'processingRecovery' },
    { label: 'Precious Minerals Laboratory', value: 'preciousMineralsLab' },
    { label: 'Combined Operation', value: 'combinedOperation' },
  ],

  mast: [
    { label: 'New Telecom Mast', value: 'newTelecomMast' },
    { label: 'Rooftop Installation', value: 'rooftopInstallation' },
    { label: 'Co-location', value: 'colocation' },
    { label: 'Tower Upgrade', value: 'towerUpgrade' },
    { label: 'Communication Equipment Site', value: 'communicationEquipmentSite' },
  ],

  car_wash: [
    { label: 'Conventional Car Wash', value: 'conventionalCarWash' },
    { label: 'Automated Car Wash', value: 'automatedCarWash' },
    { label: 'Vehicle Detailing', value: 'vehicleDetailing' },
    { label: 'Car Wash + Vulcanising', value: 'carWashVulcanising' },
    { label: 'Car Wash + Minor Servicing', value: 'carWashMinorServicing' },
  ],

  agriculture: [
    { label: 'Poultry Farm', value: 'poultryFarm' },
    { label: 'Piggery', value: 'piggery' },
    { label: 'Livestock Farm', value: 'livestockFarm' },
    { label: 'Fish Farm', value: 'fishFarm' },
    { label: 'Feed Mill', value: 'feedMill' },
    { label: 'Crop Production', value: 'cropProduction' },
    { label: 'Abattoir / Slaughterhouse', value: 'abattoir' },
    { label: 'Other Agriculture', value: 'otherAgriculture' },
  ],
};

function inferSectorFromRoute(
  categoryName?: string,
  inspectionTypeName?: string
) {
  const direct = normalizeSectorKey(`${categoryName ?? ''} ${inspectionTypeName ?? ''}`, false);
  if (direct) return direct;

  const source = `${categoryName ?? ''} ${inspectionTypeName ?? ''}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ');

  return (
    SCREENING_SECTOR_OPTIONS.find((option) =>
      source.includes(option.value.replace(/_/g, ' '))
    )?.value ??
    SCREENING_SECTOR_OPTIONS.find((option) =>
      option.label
        .toLowerCase()
        .split(/[\/()]+/)
        .some((part) => part.trim() && source.includes(part.trim()))
    )?.value ??
    ''
  );
}

export default function NewInspectionScreen() {
const {
  categoryId,
  categoryName,
  inspectionTypeId,
  inspectionTypeName,
  draftId,
} = useLocalSearchParams<{
  categoryId?: string;
  categoryName?: string;
  inspectionTypeId?: string;
  inspectionTypeName?: string;
  draftId?: string;
}>();

const [currentUserId, setCurrentUserId] = useState<string | null>(null);
const [leadOfficerId, setLeadOfficerId] = useState<string | null>(null);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [selectedSector, setSelectedSector] = useState(() =>
    inferSectorFromRoute(categoryName, inspectionTypeName)
  );
  const [selectedSubtype, setSelectedSubtype] = useState('');
  const [sectorFormAnswers, setSectorFormAnswers] = useState<Record<string, unknown>>({});
  const [sectorQuestionEvidence, setSectorQuestionEvidence] = useState<Record<string, InspectionPhoto[]>>({});
  const [activeSectorSectionIndex, setActiveSectorSectionIndex] = useState(0);
  const [complianceTemplate, setComplianceTemplate] = useState<MobileComplianceTemplate | null>(null);
  const [complianceTemplateLoading, setComplianceTemplateLoading] = useState(false);
  const [complianceAnswers, setComplianceAnswers] = useState<Record<string, string>>({});
  const [complianceNotes, setComplianceNotes] = useState<Record<string, string>>({});
  const [complianceQuestionEvidence, setComplianceQuestionEvidence] = useState<Record<string, InspectionPhoto[]>>({});
  const [activeComplianceSectionIndex, setActiveComplianceSectionIndex] = useState(0);
const contractSubtypeOptions =
  getSubtypeOptionsForSector(
    selectedSector
  );

const screeningSubtypeOptions =
  selectedSector ===
  'manufacturing'
    ? SCREENING_SUBTYPE_OPTIONS[
        'manufacturing'
      ] ?? []
    : contractSubtypeOptions.length > 0
      ? contractSubtypeOptions
      : SCREENING_SUBTYPE_OPTIONS[
          selectedSector
        ] ?? [];
  const [activeDraftId, setActiveDraftId] = useState<string | null>(
  draftId ?? null
);


const [currentStep, setCurrentStep] = useState(1);

const workflow = inspectionTypeName ?? 'Inspection';

const activeSectorFormSchema =
  workflow === 'Existing Undertaking Screening'
    ? getMobileSectorFormSchema(selectedSector)
    : null;
const activeSectorQuestions =
  activeSectorFormSchema?.sections.flatMap((section) => section.questions) ?? [];
const answeredSectorQuestionCount = activeSectorQuestions.filter((question) => {
  const value = sectorFormAnswers[question.key];
  return value !== null && value !== undefined && String(value).trim() !== '';
}).length;
const sectorQuestionSections =
  activeSectorFormSchema?.sections ?? [];

const activeSectorQuestionSection =
  sectorQuestionSections[Math.min(activeSectorSectionIndex, Math.max(0, sectorQuestionSections.length - 1))];
const complianceSections = complianceTemplate?.sections ?? [];
const complianceQuestions = complianceTemplate?.questions ?? [];
const activeComplianceSection =
  complianceSections[Math.min(activeComplianceSectionIndex, Math.max(0, complianceSections.length - 1))];
const activeComplianceQuestions = activeComplianceSection
  ? complianceQuestions.filter(
      (question) => String(question.section_id) === String(activeComplianceSection.id)
    )
  : [];
const answeredComplianceQuestionCount = complianceQuestions.filter((question) => {
  const key = String(question.question_key || question.id);
  return Boolean(complianceAnswers[key] || complianceNotes[key] || complianceQuestionEvidence[key]?.length);
}).length;

const totalSteps =
  workflow === 'New Undertaking Screening'
    ? 7
    : workflow === 'Existing Undertaking Screening' &&
        selectedSector === 'healthcare'
      ? 6
      : workflow === 'Existing Undertaking Screening' &&
          selectedSector === 'hospitality'
        ? 10
        : workflow === 'Existing Undertaking Screening' &&
            selectedSector === 'fuel_service_station'
          ? 6
          : workflow === 'Existing Undertaking Screening' &&
              selectedSector === 'lpg'
            ? 6
            : workflow === 'Existing Undertaking Screening' &&
                selectedSector === 'agrochemical'
              ? 6
              : workflow ===
    'Existing Undertaking Screening' &&
    (
      selectedSector ===
        'infrastructure' ||
      selectedSector ===
        'mining_support'
    )
  ? 6
                : workflow === 'Existing Undertaking Screening' &&
                    selectedSector === 'car_wash'
                  ? 6
                  : workflow === 'Existing Undertaking Screening' &&
                      selectedSector === 'mast'
                    ? 6
                    : workflow === 'Existing Undertaking Screening'
                      ? 7
                      : 3;

    const screeningStepTitles = [
  'Basic Details',
  'Undertaking',
  'Site Information',
  'Environmental Impacts',
  'Consultations',
  'Recommendation',
  'Review and Submit',
];

const currentStepTitle =
  screeningStepTitles[currentStep - 1] ?? 'Inspection Details';

  const workflowConfig = useMemo(() => {
    return {
      isNewScreening: workflow === 'New Undertaking Screening',
      isExistingScreening: workflow === 'Existing Undertaking Screening',
      isCompliance: workflow === 'Compliance Monitoring',
      isEnforcement: workflow === 'Enforcement Follow-up',
      isComplaint: workflow === 'Complaint Investigation',
    };
  }, [workflow]);

 const isHealthcareExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'healthcare';

const isHospitalityExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'hospitality';

const isFuelStationExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'fuel_service_station';

const isLpgExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'lpg';

const isAgrochemicalExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'agrochemical';

const isInfrastructureExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'infrastructure';
  const isMiningSupportExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'mining_support';

const isCarWashExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'car_wash';

const isMastExisting =
  workflowConfig.isExistingScreening &&
  selectedSector === 'mast';

const isCustomExisting =
  isHealthcareExisting ||
  isHospitalityExisting ||
  isFuelStationExisting ||
  isLpgExisting ||
  isAgrochemicalExisting ||
  isInfrastructureExisting ||
  isMiningSupportExisting ||
  isCarWashExisting ||
  isMastExisting;

const isStandardExistingTemplate =
  workflowConfig.isExistingScreening &&
  [
    'actual_mining',
    'manufacturing',
    'gold_buying',
    'agriculture',
  ].includes(selectedSector);

const usesStandardScreeningTemplate =
  workflowConfig.isNewScreening ||
  isStandardExistingTemplate;

const activeSectorTheme =
  getSectorTheme(selectedSector);

const activeFormAccent =
  activeSectorTheme.accent;

const activeFormHighlight =
  activeSectorTheme.highlight;


  const [latitude, setLatitude] = useState<number | null>(null);
const [longitude, setLongitude] = useState<number | null>(null);
const [capturingLocation, setCapturingLocation] = useState(false);


const [isSubmitting, setIsSubmitting] = useState(false);
const [activeDateField, setActiveDateField] =
  useState<DateFieldName | null>(null);

const [selectedDate, setSelectedDate] = useState(new Date());

const [activeSectorDateKey, setActiveSectorDateKey] =
  useState<string | null>(null);

const [selectedSectorDate, setSelectedSectorDate] =
  useState(new Date());

const signatureRef = useRef<any>(null);

const [activeSignatureOfficer, setActiveSignatureOfficer] =
  useState<SignatureOfficer | null>(null);

const [officer1Signature, setOfficer1Signature] =
  useState<OfficerSignature | null>(null);

const [officer2Signature, setOfficer2Signature] =
  useState<OfficerSignature | null>(null);

  const [showCollaboratorModal, setShowCollaboratorModal] =
  useState(false);



const [officerSearch, setOfficerSearch] = useState('');

const [officerResults, setOfficerResults] = useState<
  OfficerProfile[]
>([]);

const [collaborators, setCollaborators] = useState<
  InspectionCollaborator[]
>([]);

 const requiredCollaborators = collaborators.filter(
  (collaborator) =>
    collaborator.can_sign === true &&
    collaborator.participation_status !== 'declined' &&
    collaborator.participation_status !== 'removed'
);

const pendingRequiredCollaborators = requiredCollaborators.filter(
  (collaborator) =>
    !collaborator.signed_at
);

const canSubmitForReview =
  Boolean(officer1Signature) &&
  pendingRequiredCollaborators.length === 0;

const isFinalSubmissionStep =
  workflowConfig.isNewScreening &&
  currentStep === totalSteps;

   const isLeadOfficer =
  Boolean(currentUserId) &&
  Boolean(leadOfficerId) &&
  currentUserId === leadOfficerId;

  const currentUserCollaborator = collaborators.find(
  (collaborator) =>
    collaborator.officer_id === currentUserId
);

const canCurrentUserSignAsCollaborator =
  currentUserCollaborator?.can_sign === true &&
  currentUserCollaborator.participation_status === 'accepted';

const [loadingOfficers, setLoadingOfficers] =
  useState(false);

const [addingCollaboratorId, setAddingCollaboratorId] =
  useState<string | null>(null);





useEffect(() => {
  if (activeDraftId) {
    loadDraft();
  }
}, [activeDraftId]);

useEffect(() => {
  let mounted = true;

  async function loadCurrentUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (mounted) {
      setCurrentUserId(user?.id ?? null);
    }
  }

  loadCurrentUser();

  return () => {
    mounted = false;
  };
}, []);

useEffect(() => {
  setActiveSectorSectionIndex(0);

  if (
    workflow ===
    'Existing Undertaking Screening'
  ) {
    setCurrentStep(1);
  }
}, [selectedSector, workflow]);

useEffect(() => {
  let mounted = true;

  async function loadComplianceTemplate() {
    if (!workflowConfig.isCompliance || !selectedSector) {
      setComplianceTemplate(null);
      return;
    }

    try {
      setComplianceTemplateLoading(true);
      const template = await loadComplianceTemplateForMobile({
        sector: selectedSector,
        inspectionType: 'compliance_monitoring',
      });
      if (mounted) {
        setComplianceTemplate(template);
        setActiveComplianceSectionIndex(0);
      }
    } catch (error) {
      console.warn('Compliance template load failed:', error);
      if (mounted) {
        setComplianceTemplate(null);
      }
    } finally {
      if (mounted) {
        setComplianceTemplateLoading(false);
      }
    }
  }

  loadComplianceTemplate();

  return () => {
    mounted = false;
  };
}, [selectedSector, workflowConfig.isCompliance]);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

async function loadDraft() {
  try {
    let data: Record<string, any> | null = null;

    try {
      const { data: serverDraft, error } = await supabase
        .from('inspections')
        .select(`
        inspection_id,
        user_id,
        officer_id,
        site_name,
        operator_name,
        sector,
        inspection_type,
        district,
        town,
        contact_number,
        gps_latitude,
gps_longitude,
photos,
        notes,
        recommendations,
        workflow_data
      `)
        .eq('inspection_id', activeDraftId)
        .single();

      if (error) {
        throw error;
      }

      data = serverDraft;
    } catch (serverError) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const localDraft =
        user && activeDraftId
          ? await loadOfflineDraft(user.id, activeDraftId)
          : null;

      if (!localDraft) {
        throw serverError;
      }

      data = localDraft.payload as Record<string, any>;
    }

    if (!data) {
      throw new Error('Draft not found.');
    }

const workflowData = data.workflow_data ?? {};
setSectorFormAnswers(flattenSectorAnswers(workflowData));
setSectorQuestionEvidence(workflowData.screening_question_evidence || {});
const complianceChecklist = workflowData.compliance_checklist || {};
const restoredComplianceResponses = Array.isArray(complianceChecklist.responses)
  ? complianceChecklist.responses
  : [];
setComplianceAnswers(
  Object.fromEntries(
    restoredComplianceResponses.map((response: Record<string, unknown>) => [
      String(response.question_key || response.question_id),
      String(response.answer || ''),
    ])
  )
);
setComplianceNotes(
  Object.fromEntries(
    restoredComplianceResponses.map((response: Record<string, unknown>) => [
      String(response.question_key || response.question_id),
      String(response.note || ''),
    ])
  )
);
setComplianceQuestionEvidence(
  Object.fromEntries(
    restoredComplianceResponses.map((response: Record<string, unknown>) => [
      String(response.question_key || response.question_id),
      (Array.isArray(response.evidence_ids) ? response.evidence_ids : []).map((evidenceId) => ({
        id: String(evidenceId),
        uri: '',
        fileName: String(evidenceId).split('/').pop() || 'evidence.jpg',
        mimeType: 'image/jpeg',
      })),
    ])
  )
);

// Restore the lead officer for this saved inspection.
setLeadOfficerId(data.officer_id ?? data.user_id ?? null);

const restoredSector = normalizeSectorKey(
  workflowData.sector ||
    data.sector ||
    inferSectorFromRoute(categoryName, data.inspection_type)
);

setSelectedSector(restoredSector);

setSelectedSubtype(
  normalizeSubtypeKey(restoredSector, workflowData.undertaking_subtype || '')
);


    const storedOfficer1Signature =
  workflowData.officer1Signature as
    | StoredOfficerSignature
    | null
    | undefined;

const storedOfficer2Signature =
  workflowData.officer2Signature as
    | StoredOfficerSignature
    | null
    | undefined;

if (storedOfficer1Signature?.storagePath) {
  const { data: publicUrlData } = supabase.storage
    .from('inspection_photos')
    .getPublicUrl(storedOfficer1Signature.storagePath);

  setOfficer1Signature({
    uri: publicUrlData.publicUrl,
    fileName: storedOfficer1Signature.fileName,
    mimeType: storedOfficer1Signature.mimeType,
    storagePath: storedOfficer1Signature.storagePath,
  });
} else {
  setOfficer1Signature(null);
}

if (storedOfficer2Signature?.storagePath) {
  const { data: publicUrlData } = supabase.storage
    .from('inspection_photos')
    .getPublicUrl(storedOfficer2Signature.storagePath);

  setOfficer2Signature({
    uri: publicUrlData.publicUrl,
    fileName: storedOfficer2Signature.fileName,
    mimeType: storedOfficer2Signature.mimeType,
    storagePath: storedOfficer2Signature.storagePath,
  });
} else {
  setOfficer2Signature(null);
}
    setLatitude(data.gps_latitude ?? null);
setLongitude(data.gps_longitude ?? null);



   setValues({
  ...initialValues,

  registrationFileNo:
    workflowData.registrationFileNo ?? '',

  receiptDate:
    workflowData.receiptDate ?? '',

  inspectionDate:
    workflowData.inspectionDate ?? '',

  siteName:
    data.site_name ?? '',

  operatorName:
    data.operator_name ?? '',

  companyName:
    workflowData.companyName ?? '',

  contactNumber:
    data.contact_number ?? '',

  undertakingType:
    workflowData.undertakingType ?? '',

  component1:
    workflowData.component1 ?? '',

  component2:
    workflowData.component2 ?? '',

  component3:
    workflowData.component3 ?? '',

  component4:
    workflowData.component4 ?? '',

  component5:
    workflowData.component5 ?? '',

  capacity:
    workflowData.capacity ?? '',

  landTake:
    workflowData.landTake ?? '',

  liquidWaste:
    workflowData.liquidWaste ?? '',

  solidWaste:
    workflowData.solidWaste ?? '',

  gaseousWaste:
    workflowData.gaseousWaste ?? '',

  undertakingComments:
    workflowData.undertakingComments ?? '',

  plotNo:
    workflowData.plotNo ?? '',

  streetArea:
    workflowData.streetArea ?? '',

  town:
    data.town ?? '',

  district:
    data.district ?? '',

  region:
    workflowData.region ?? '',

  majorLandmark:
    workflowData.majorLandmark ?? '',

  currentZoning:
    workflowData.currentZoning ?? '',

  adjacentLandUse:
    workflowData.adjacentLandUse ?? '',

  north:
    workflowData.north ?? '',

  south:
    workflowData.south ?? '',

  east:
    workflowData.east ?? '',

  west:
    workflowData.west ?? '',

  existingInfrastructure:
    workflowData.existingInfrastructure ?? '',

  siteInfoComments:
    workflowData.siteInfoComments ?? '',

  constructionImpacts:
    workflowData.constructionImpacts ?? '',

  operationalImpacts:
    workflowData.operationalImpacts ?? '',

  impactsAddressed:
    workflowData.impactsAddressed ?? '',

  mitigationMeasures:
    workflowData.mitigationMeasures ?? '',

  consultName1:
    workflowData.consultName1 ?? '',

  consultContact1:
    workflowData.consultContact1 ?? '',

  consultLocation1:
    workflowData.consultLocation1 ?? '',

  consultComment1:
    workflowData.consultComment1 ?? '',

  consultName2:
    workflowData.consultName2 ?? '',

  consultContact2:
    workflowData.consultContact2 ?? '',

  consultLocation2:
    workflowData.consultLocation2 ?? '',

  consultComment2:
    workflowData.consultComment2 ?? '',

  consultName3:
    workflowData.consultName3 ?? '',

  consultContact3:
    workflowData.consultContact3 ?? '',

  consultLocation3:
    workflowData.consultLocation3 ?? '',

  consultComment3:
    workflowData.consultComment3 ?? '',

  observations:
    data.notes ?? '',

  officerComments:
    workflowData.officerComments ?? '',

  recommendations:
    data.recommendations ?? '',

  permitRecommended:
    workflowData.permitRecommended ?? '',

  additionalInfoRequired:
    workflowData.additionalInfoRequired ?? '',

  perRecommended:
    workflowData.perRecommended ?? '',

  eiaRecommended:
    workflowData.eiaRecommended ?? '',

  permitDeclined:
    workflowData.permitDeclined ?? '',

  permitDeclineReason:
    workflowData.permitDeclineReason ?? '',

  officer1Name:
    workflowData.officer1Name ?? '',

  officer1Date:
    workflowData.officer1Date ?? '',

  officer2Name:
    workflowData.officer2Name ?? '',

  officer2Date:
    workflowData.officer2Date ?? '',

  existingOperations:
    workflowData.existingOperations ?? '',

  complianceFindings:
    workflowData.complianceFindings ?? '',

  correctiveAction:
    workflowData.correctiveAction ?? '',

  complaintSource:
    workflowData.complaintSource ?? '',

  complaintDetails:
    workflowData.complaintDetails ?? '',
});

if (activeDraftId) {
  await loadCollaborators(activeDraftId);
}

  } catch (error) {
    console.error('Error loading inspection draft:', error);

    Alert.alert(
      'Could not load draft',
      error instanceof Error
        ? error.message
        : 'The saved inspection draft could not be loaded.'
    );
  }
}

function goToNextStep() {
  if (currentStep < totalSteps) {
    setCurrentStep((step) => step + 1);
  }
}

function goToPreviousStep() {
  if (currentStep > 1) {
    setCurrentStep((step) => step - 1);
  }
}

function handlePrimaryAction() {
  if (
    (workflowConfig.isNewScreening ||
      workflowConfig.isExistingScreening) &&
    currentStep < totalSteps
  ) {
    goToNextStep();
    return;
  }

  submitInspection();
}

async function captureLocation() {
  try {
    setCapturingLocation(true);

    const { status } =
      await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(
        'Location permission required',
        'Allow location access so the inspection site coordinates can be captured.'
      );
      return;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    setLatitude(position.coords.latitude);
    setLongitude(position.coords.longitude);

    if (isHealthcareExisting) {
  updateSectorFormAnswer(
    'gps',
    `${position.coords.latitude}, ${position.coords.longitude}`
  );
}

if (isHospitalityExisting) {
  updateSectorFormAnswer(
    'geo_coordinates',
    `${position.coords.latitude}, ${position.coords.longitude}`
  );

  updateSectorFormAnswer(
    'gps_latitude',
    position.coords.latitude
  );

  updateSectorFormAnswer(
    'gps_longitude',
    position.coords.longitude
  );
}

if (isFuelStationExisting) {
  updateSectorFormAnswer(
    'gps_latitude',
    position.coords.latitude
  );

  updateSectorFormAnswer(
    'gps_longitude',
    position.coords.longitude
  );
}

if (isLpgExisting) {
  updateSectorFormAnswer(
    'gps_latitude',
    position.coords.latitude
  );

  updateSectorFormAnswer(
    'gps_longitude',
    position.coords.longitude
  );
}

if (isAgrochemicalExisting) {
  updateSectorFormAnswer(
    'gps_location',
    `${position.coords.latitude}, ${position.coords.longitude}`
  );

  updateSectorFormAnswer(
    'gps_latitude',
    position.coords.latitude
  );

  updateSectorFormAnswer(
    'gps_longitude',
    position.coords.longitude
  );
}

if (isInfrastructureExisting) {
  updateSectorFormAnswer(
    'geo_coordinates',
    `${position.coords.latitude}, ${position.coords.longitude}`
  );

  updateSectorFormAnswer(
    'gps_latitude',
    position.coords.latitude
  );

  updateSectorFormAnswer(
    'gps_longitude',
    position.coords.longitude
  );
}

if (isCarWashExisting) {
  updateSectorFormAnswer(
    'geo_coordinates',
    `${position.coords.latitude}, ${position.coords.longitude}`
  );

  updateSectorFormAnswer(
    'gps_latitude',
    position.coords.latitude
  );

  updateSectorFormAnswer(
    'gps_longitude',
    position.coords.longitude
  );
}

    Alert.alert(
      'Location captured',
      `Latitude: ${position.coords.latitude.toFixed(6)}\nLongitude: ${position.coords.longitude.toFixed(6)}`
    );
  } catch (error) {
    console.error('Location capture error:', error);

    Alert.alert(
      'Could not capture location',
      error instanceof Error
        ? error.message
        : 'Please check that location services are enabled.'
    );
  } finally {
    setCapturingLocation(false);
  }
}


function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getStoredDate(value: string) {
  if (!value.trim()) {
    return new Date();
  }

  const normalizedValue = value.replace(/\//g, '-');
  const parts = normalizedValue.split('-');

  if (parts.length === 3) {
    const first = Number(parts[0]);
    const second = Number(parts[1]);
    const third = Number(parts[2]);

    // YYYY-MM-DD
    if (parts[0].length === 4) {
      const parsedDate = new Date(first, second - 1, third);

      if (!Number.isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    }

    // DD-MM-YYYY
    if (parts[2].length === 4) {
      const parsedDate = new Date(third, second - 1, first);

      if (!Number.isNaN(parsedDate.getTime())) {
        return parsedDate;
      }
    }
  }

  return new Date();
}

function openDatePicker(field: DateFieldName) {
  setActiveDateField(field);
  setSelectedDate(getStoredDate(values[field]));
}

function closeDatePicker() {
  setActiveDateField(null);
}

function handleDateChange(
  event: DateTimePickerEvent,
  date?: Date
) {
  if (event.type === 'dismissed') {
    closeDatePicker();
    return;
  }

  if (!date || !activeDateField) {
    return;
  }

  setSelectedDate(date);

  if (Platform.OS === 'android') {
    updateField(activeDateField, formatDate(date));
    closeDatePicker();
  }
}

function confirmIOSDate() {
  if (!activeDateField) {
    return;
  }

  updateField(activeDateField, formatDate(selectedDate));
  closeDatePicker();
}

function openSectorDatePicker(questionKey: string) {
  const currentValue = sectorFormAnswers[questionKey];

  setActiveSectorDateKey(questionKey);
  setSelectedSectorDate(
    getStoredDate(
      currentValue === null || currentValue === undefined
        ? ''
        : String(currentValue)
    )
  );
}

function closeSectorDatePicker() {
  setActiveSectorDateKey(null);
}

function handleSectorDateChange(
  event: DateTimePickerEvent,
  date?: Date
) {
  if (event.type === 'dismissed') {
    closeSectorDatePicker();
    return;
  }

  if (!date || !activeSectorDateKey) {
    return;
  }

  setSelectedSectorDate(date);

  if (Platform.OS === 'android') {
    updateSectorFormAnswer(
      activeSectorDateKey,
      formatDate(date)
    );
    closeSectorDatePicker();
  }
}

function confirmIOSSectorDate() {
  if (!activeSectorDateKey) {
    return;
  }

  updateSectorFormAnswer(
    activeSectorDateKey,
    formatDate(selectedSectorDate)
  );
  closeSectorDatePicker();
}



function setOfficerSignature(
  officer: SignatureOfficer,
  signature: OfficerSignature | null
) {
  if (officer === 'officer1') {
    setOfficer1Signature(signature);
  } else {
    setOfficer2Signature(signature);
  }
}

async function selectSignature(officer: SignatureOfficer) {
  try {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Photo permission required',
        'Please allow photo access to select a signature.'
      );
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: false,
        quality: 0.9,
      });

    if (result.canceled) {
      return;
    }

    const asset = result.assets[0];

    setOfficerSignature(officer, {
      uri: asset.uri,
      fileName:
        asset.fileName ??
        `${officer}-signature-${Date.now()}.png`,
      mimeType: asset.mimeType ?? 'image/png',
    });
  } catch (error) {
    console.error('Signature selection error:', error);

    Alert.alert(
      'Could not select signature',
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred.'
    );
  }
}

function openSignaturePad(officer: SignatureOfficer) {
  setActiveSignatureOfficer(officer);
}

function closeSignaturePad() {
  setActiveSignatureOfficer(null);
}

function handleDrawnSignature(signatureData: string) {
  if (!activeSignatureOfficer) {
    return;
  }

  setOfficerSignature(activeSignatureOfficer, {
    uri: signatureData,
    fileName:
      `${activeSignatureOfficer}-signature-${Date.now()}.png`,
    mimeType: 'image/png',
  });

  closeSignaturePad();
}

function handleEmptySignature() {
  Alert.alert(
    'Signature required',
    'Please draw a signature before saving.'
  );
}

function removeSignature(officer: SignatureOfficer) {
  Alert.alert(
    'Remove signature?',
    'This signature will be removed from the inspection.',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () =>
          setOfficerSignature(officer, null),
      },
    ]
  );
}

async function uploadOfficerSignature(
  inspectionId: string,
  officer: SignatureOfficer,
  signature: OfficerSignature | null
): Promise<StoredOfficerSignature | null> {
  if (!signature) {
    return null;
  }

  // Already uploaded when the draft was previously saved.
  if (signature.storagePath) {
    return {
      storagePath: signature.storagePath,
      fileName: signature.fileName,
      mimeType: signature.mimeType,
    };
  }

  const extension =
    signature.fileName.split('.').pop()?.toLowerCase() || 'png';

  const storagePath = `${inspectionId}/signatures/${officer}.${extension}`;

  let base64: string;

  if (signature.uri.startsWith('data:')) {
    base64 = signature.uri.split(',')[1];
  } else {
    const signatureFile = new File(signature.uri);
    base64 = await signatureFile.base64();
  }

  const { error } = await supabase.storage
    .from('inspection_photos')
    .upload(storagePath, decode(base64), {
      contentType: signature.mimeType || 'image/png',
      upsert: true,
    });

  if (error) {
    throw error;
  }

  return {
    storagePath,
    fileName: signature.fileName,
    mimeType: signature.mimeType || 'image/png',
  };
}

async function searchOfficers() {
  try {
    setLoadingOfficers(true);

    let query = supabase
      .from('officer_profiles')
      .select(`
        id,
        full_name,
        email,
        staff_id,
        role,
        office
      `)
      .eq('active', true)
      .order('full_name');

    const searchText = officerSearch.trim();

    if (searchText) {
      query = query.or(
        `full_name.ilike.%${searchText}%,email.ilike.%${searchText}%,staff_id.ilike.%${searchText}%`
      );
    }

    const { data, error } = await query.limit(20);

    if (error) {
      throw error;
    }

    const collaboratorOfficerIds = collaborators.map(
      (item) => item.officer_id
    );

    setOfficerResults(
      (data ?? []).filter(
        (officer) =>
          !collaboratorOfficerIds.includes(officer.id)
      ) as OfficerProfile[]
    );
  } catch (error) {
    console.error('Officer search error:', error);

    Alert.alert(
      'Could not load officers',
      error instanceof Error
        ? error.message
        : 'Unable to search the officer directory.'
    );
  } finally {
    setLoadingOfficers(false);
  }
}

async function loadCollaborators(
  inspectionId: string
) {
  try {
    const { data, error } = await supabase
      .from('inspection_collaborators')
      .select(`
        id,
        officer_id,
        role,
        can_sign,
        signature_data,
        signed_at,
        participation_status,
       officer_profiles!inspection_collaborators_officer_id_fkey (
  id,
  full_name,
  email,
  staff_id,
  role,
  office
)
      `)
      .eq('inspection_id', inspectionId)
      .order('invited_at');

    if (error) {
      throw error
    }

    const normalizedCollaborators = (data ?? []).map((item) => ({
  ...item,
  officer_profiles: Array.isArray(item.officer_profiles)
    ? item.officer_profiles[0] ?? null
    : item.officer_profiles ?? null,
}));

setCollaborators(
  normalizedCollaborators as InspectionCollaborator[]
);
  } catch (error) {
    console.error('Could not load collaborators:', error);
  }
}

async function addCollaborator(
  officer: OfficerProfile
) {
  if (!activeDraftId) {
    Alert.alert(
      'Save draft first',
      'Please save the inspection before adding another officer.'
    );
    return;
  }

  try {
    setAddingCollaboratorId(officer.id);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user) {
      throw new Error('Officer session not found.');
    }

    const { error } = await supabase
      .from('inspection_collaborators')
      .insert({
        inspection_id: activeDraftId,
        officer_id: officer.id,
        role: 'supporting_officer',
        can_edit: false,
        can_sign: true,
        participation_status: 'invited',
        invited_by: user.id,
      });

    if (error) {
      throw error;
    }

    await loadCollaborators(activeDraftId);
    setShowCollaboratorModal(false);
    setOfficerSearch('');
    setOfficerResults([]);

    Alert.alert(
      'Officer added',
      `${officer.full_name} has been added to this inspection.`
    );
  } catch (error) {
    console.error('Add collaborator error:', error);

    Alert.alert(
      'Could not add officer',
      error instanceof Error
        ? error.message
        : 'Unable to add the selected officer.'
    );
  } finally {
    setAddingCollaboratorId(null);
  }
}

async function removeCollaborator(
  collaborator: InspectionCollaborator
) {
  Alert.alert(
    'Remove officer?',
    `Remove ${
      collaborator.officer_profiles?.full_name ??
      'this officer'
    } from the inspection?`,
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            const { error } = await supabase
              .from('inspection_collaborators')
              .delete()
              .eq('id', collaborator.id);

            if (error) {
              throw error;
            }

            if (activeDraftId) {
              await loadCollaborators(activeDraftId);
            }
          } catch (error) {
            Alert.alert(
              'Could not remove officer',
              error instanceof Error
                ? error.message
                : 'Unable to remove the officer.'
            );
          }
        },
      },
    ]
  );
}

 async function saveDraft() {
  let offlineDraftPayload: Record<string, unknown> | null = null;
  let offlineDraftInspectionId = activeDraftId || '';
  let offlineUserId = '';
  let pendingComplianceResponses: MobileComplianceAnswerDraft[] = [];

  try {
    if (
      (workflowConfig.isNewScreening ||
        workflowConfig.isExistingScreening ||
        workflowConfig.isCompliance) &&
      !selectedSector
    ) {
      Alert.alert(
        'Select sector',
        workflowConfig.isCompliance
          ? 'Choose the compliance sector so the mobile app loads the matching desktop checklist template.'
          : 'Choose the undertaking sector so the desktop portal opens the correct EPA screening form.'
      );
      return;
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      throw userError;
    }

    if (!user) {
      Alert.alert(
        'Not signed in',
        'Please sign in before saving an inspection draft.'
      );
      return;
    }

    offlineUserId = user.id;
    const draftInspectionId =
      activeDraftId || createStableInspectionId();
    offlineDraftInspectionId = draftInspectionId;
    const canonicalSector = normalizeSectorKey(selectedSector);
    const canonicalSubtype = normalizeSubtypeKey(
      canonicalSector,
      selectedSubtype
    );
    const canonicalInspectionType = normalizeInspectionType(
      inspectionTypeName ?? workflow
    );
    const canonicalFormType =
      formTypeForInspectionType(canonicalInspectionType) ||
      (workflow === 'New Undertaking Screening'
        ? 'new_undertaking_screening'
        : workflow === 'Existing Undertaking Screening'
          ? 'existing_undertaking_screening'
          : '');
      const resolvedSiteName =
  canonicalSector === 'agrochemical'
    ? String(
        sectorFormAnswers.company_name ??
          values.siteName ??
          ''
      ).trim()
    : canonicalSector === 'car_wash'
      ? String(
          sectorFormAnswers.car_wash_name ??
            values.siteName ??
            ''
        ).trim()
      : canonicalSector === 'infrastructure'
        ? String(
            sectorFormAnswers.facility_name ??
              values.siteName ??
              ''
          ).trim()
        : canonicalSector === 'fuel_service_station' ||
            canonicalSector === 'lpg'
          ? String(
              sectorFormAnswers.service_station_name ??
                values.siteName ??
                ''
            ).trim()
          : canonicalSector === 'hospitality'
            ? String(
                sectorFormAnswers.hospitality_name ??
                  values.siteName ??
                  ''
              ).trim()
            : canonicalSector === 'healthcare'
              ? String(
                  sectorFormAnswers.healthcare_name ??
                    values.siteName ??
                    ''
                ).trim()
              : values.siteName.trim();

const resolvedOperatorName =
  canonicalSector === 'car_wash'
    ? String(
        sectorFormAnswers.management_company ??
          sectorFormAnswers.contact_person ??
          values.operatorName ??
          ''
      ).trim()
    : canonicalSector === 'infrastructure'
      ? String(
          sectorFormAnswers.management_company ??
            sectorFormAnswers.contact_person ??
            values.operatorName ??
            ''
        ).trim()
      : canonicalSector === 'fuel_service_station' ||
          canonicalSector === 'lpg' ||
          canonicalSector === 'hospitality' ||
          canonicalSector === 'healthcare' ||
          canonicalSector === 'agrochemical'
        ? String(
            sectorFormAnswers.contact_person ??
              values.operatorName ??
              ''
          ).trim()
        : values.operatorName.trim();

const resolvedContactNumber =
  canonicalSector === 'car_wash'
    ? String(
        sectorFormAnswers.tel ??
          values.contactNumber ??
          ''
      ).trim()
    : canonicalSector === 'infrastructure'
      ? String(
          sectorFormAnswers.tel ??
            values.contactNumber ??
            ''
        ).trim()
      : canonicalSector === 'agrochemical'
        ? String(
            sectorFormAnswers.contact_number ??
              sectorFormAnswers.telephone_fax ??
              values.contactNumber ??
              ''
          ).trim()
        : canonicalSector === 'fuel_service_station' ||
            canonicalSector === 'lpg'
          ? String(
              sectorFormAnswers.telephone ??
                values.contactNumber ??
                ''
            ).trim()
          : canonicalSector === 'hospitality' ||
              canonicalSector === 'healthcare'
            ? String(
                sectorFormAnswers.tel ??
                  values.contactNumber ??
                  ''
              ).trim()
            : values.contactNumber.trim();

const resolvedDistrict =
  canonicalSector === 'car_wash'
    ? String(
        sectorFormAnswers.district ??
          values.district ??
          ''
      ).trim()
    : canonicalSector === 'infrastructure'
      ? String(
          sectorFormAnswers.municipality_district ??
            values.district ??
            ''
        ).trim()
      : canonicalSector === 'agrochemical'
        ? String(
            sectorFormAnswers.district ??
              values.district ??
              ''
          ).trim()
        : canonicalSector === 'fuel_service_station' ||
            canonicalSector === 'hospitality' ||
            canonicalSector === 'lpg'
          ? String(
              sectorFormAnswers.location ??
                values.district ??
                ''
            ).trim()
          : canonicalSector === 'healthcare'
            ? String(
                sectorFormAnswers.facility_district ??
                  values.district ??
                  ''
              ).trim()
            : values.district.trim();

const resolvedTown =
  canonicalSector === 'car_wash'
    ? String(
        sectorFormAnswers.town ??
          sectorFormAnswers.facility_location ??
          values.town ??
          ''
      ).trim()
    : canonicalSector === 'infrastructure'
      ? String(
          sectorFormAnswers.town ??
            values.town ??
            ''
        ).trim()
      : canonicalSector === 'agrochemical'
        ? String(
            sectorFormAnswers.town ??
              values.town ??
              ''
          ).trim()
        : canonicalSector === 'fuel_service_station' ||
            canonicalSector === 'hospitality' ||
            canonicalSector === 'lpg'
          ? String(
              sectorFormAnswers.location ??
                values.town ??
                ''
            ).trim()
          : canonicalSector === 'healthcare'
            ? String(
                sectorFormAnswers.town ??
                  values.town ??
                  ''
              ).trim()
            : values.town.trim();

const screeningCodeNumber =
  Array.from(draftInspectionId).reduce(
    (hash, character) =>
      (hash * 31 + character.charCodeAt(0)) %
      10000,
    0
  );

const resolvedInspectionCode =
  `EPA-SCR-${new Date().getFullYear()}-${String(
    screeningCodeNumber
  ).padStart(4, '0')}`;

    const sectorEvidenceIdsByQuestion = Object.fromEntries(
      Object.entries(sectorQuestionEvidence).map(([questionKey, evidenceItems]) => [
        questionKey,
        evidenceItems.map((item) =>
          getDeterministicQuestionEvidencePath({
            inspectionId: draftInspectionId,
            questionKey,
            assetId: item.id,
            extension: item.fileName.split('.').pop()?.toLowerCase() || 'jpg',
          })
        ),
      ])
    );
    const complianceEvidenceIdsByQuestion = Object.fromEntries(
      Object.entries(complianceQuestionEvidence).map(([questionKey, evidenceItems]) => [
        questionKey,
        evidenceItems.map((item) =>
          getDeterministicQuestionEvidencePath({
            inspectionId: draftInspectionId,
            questionKey,
            assetId: item.id,
            extension: item.fileName.split('.').pop()?.toLowerCase() || 'jpg',
          })
        ),
      ])
    );
    const complianceResponses =
      complianceTemplate && workflowConfig.isCompliance
        ? buildMobileComplianceAnswers({
            template: complianceTemplate,
            answers: complianceAnswers,
            notes: complianceNotes,
            evidenceByQuestion: complianceEvidenceIdsByQuestion,
            capturedBy: user.id,
          })
        : [];
    pendingComplianceResponses = complianceResponses;


    const draftPayload = {
     inspection_id: draftInspectionId,
inspection_code: resolvedInspectionCode,

category_id: categoryId ?? null,
inspection_type_id: inspectionTypeId ?? null,
inspection_type: inspectionTypeName ?? null,

sector: canonicalSector || null,

site_name: resolvedSiteName || null,
operator_name: resolvedOperatorName || null,
district: resolvedDistrict || null,
town: resolvedTown || null,
contact_number: resolvedContactNumber || null,

      gps_latitude: latitude,
gps_longitude: longitude,
      status: 'draft',
      user_id: user.id,
      officer_id: user.id,
      notes: values.observations.trim() || null,
      recommendations: values.recommendations.trim() || null,
      workflow_data: mergeSectorAnswersIntoWorkflowData({
  schema_version: WORKFLOW_SCHEMA_VERSION,
  sector: canonicalSector,
  undertaking_subtype: canonicalSubtype,
  form_type: canonicalFormType,
  screening_type: canonicalInspectionType,
  inspection_type: canonicalInspectionType,
  inspection_type_label: inspectionTypeName ?? null,
  registrationFileNo: values.registrationFileNo,
  receiptDate: values.receiptDate,
  inspectionDate: values.inspectionDate,
  siteName: values.siteName,
  operatorName: values.operatorName,
  companyName: values.companyName,
  contactNumber: values.contactNumber,

  undertakingType: values.undertakingType,
  component1: values.component1,
  component2: values.component2,
  component3: values.component3,
  component4: values.component4,
  component5: values.component5,
  capacity: values.capacity,
  landTake: values.landTake,
  liquidWaste: values.liquidWaste,
  solidWaste: values.solidWaste,
  gaseousWaste: values.gaseousWaste,
  undertakingComments: values.undertakingComments,

  plotNo: values.plotNo,
  streetArea: values.streetArea,
  town: values.town,
  district: values.district,
  region: values.region,
  majorLandmark: values.majorLandmark,
  currentZoning: values.currentZoning,
  adjacentLandUse: values.adjacentLandUse,
  north: values.north,
  south: values.south,
  east: values.east,
  west: values.west,
  existingInfrastructure: values.existingInfrastructure,
  siteInfoComments: values.siteInfoComments,

  constructionImpacts: values.constructionImpacts,
  operationalImpacts: values.operationalImpacts,
  impactsAddressed: values.impactsAddressed,
  mitigationMeasures: values.mitigationMeasures,

  consultName1: values.consultName1,
  consultContact1: values.consultContact1,
  consultLocation1: values.consultLocation1,
  consultComment1: values.consultComment1,

  consultName2: values.consultName2,
  consultContact2: values.consultContact2,
  consultLocation2: values.consultLocation2,
  consultComment2: values.consultComment2,

  consultName3: values.consultName3,
  consultContact3: values.consultContact3,
  consultLocation3: values.consultLocation3,
  consultComment3: values.consultComment3,

  officerComments: values.officerComments,
  permitRecommended: values.permitRecommended,
  additionalInfoRequired: values.additionalInfoRequired,
  perRecommended: values.perRecommended,
  eiaRecommended: values.eiaRecommended,
  permitDeclined: values.permitDeclined,
  permitDeclineReason: values.permitDeclineReason,

  officer1Name: values.officer1Name,
  officer1Date: values.officer1Date,


  existingOperations: values.existingOperations,
  complianceFindings: values.complianceFindings,
  correctiveAction: values.correctiveAction,
  complaintSource: values.complaintSource,
  complaintDetails: values.complaintDetails,
  screening_question_evidence: sectorEvidenceIdsByQuestion,
  compliance_checklist: complianceTemplate
    ? {
        template_id: complianceTemplate.templateId,
        template_version: complianceTemplate.templateVersion,
        cache_key: complianceTemplate.cacheKey,
        sector: complianceTemplate.sector,
        inspection_type: complianceTemplate.inspectionType,
        source: complianceTemplate.source,
        responses: complianceResponses,
      }
    : null,
}, sectorFormAnswers),
      updated_at: new Date().toISOString(),
    };

    offlineDraftPayload = draftPayload;

   let savedInspectionId = activeDraftId || draftInspectionId;
let saveError = null;

if (activeDraftId) {
  const {
    status: _status,
    user_id: _userId,
    officer_id: _officerId,
    ...existingInspectionUpdate
  } = draftPayload;
  const { error } = await supabase
    .from('inspections')
    .update(existingInspectionUpdate)
    .eq('inspection_id', activeDraftId);

  saveError = error;
} else {
  const { data, error } = await supabase
    .from('inspections')
    .insert(draftPayload)
    .select('inspection_id')
    .single();

  saveError = error;

  if (data?.inspection_id) {
  savedInspectionId = data.inspection_id;
  setActiveDraftId(data.inspection_id);
  setLeadOfficerId(user.id);
}
}

if (saveError) {
  throw saveError;
}


if (!savedInspectionId) {
  throw new Error('The inspection draft ID could not be created.');
}

const uploadedOfficer1Signature =
  await uploadOfficerSignature(
    savedInspectionId,
    'officer1',
    officer1Signature
  );

const uploadedOfficer2Signature =
  await uploadOfficerSignature(
    savedInspectionId,
    'officer2',
    officer2Signature
  );

const updatedWorkflowData = {
  ...draftPayload.workflow_data,

  officer1Signature: uploadedOfficer1Signature,
  officer2Signature: uploadedOfficer2Signature,
};

const { error: signatureSaveError } = await supabase
  .from('inspections')
  .update({
    workflow_data: updatedWorkflowData,
    updated_at: new Date().toISOString(),
  })
  .eq('inspection_id', savedInspectionId);

if (signatureSaveError) {
  throw signatureSaveError;
}

if (isLeadOfficer && uploadedOfficer1Signature) {
  const { data: publicUrlData } = supabase.storage
    .from('inspection_photos')
    .getPublicUrl(uploadedOfficer1Signature.storagePath);

  await saveMobileInspectionSignature({
    inspectionId: savedInspectionId,
    signatureData: publicUrlData.publicUrl,
    signatureAsset: uploadedOfficer1Signature,
  });

  setOfficer1Signature({
    uri: publicUrlData.publicUrl,
    fileName: uploadedOfficer1Signature.fileName,
    mimeType: uploadedOfficer1Signature.mimeType,
    storagePath: uploadedOfficer1Signature.storagePath,
  });
}

if (uploadedOfficer2Signature) {
  const { data: publicUrlData } = supabase.storage
    .from('inspection_photos')
    .getPublicUrl(uploadedOfficer2Signature.storagePath);

  const currentUserCanSignAsCollaborator = collaborators.some(
    (collaborator) =>
      collaborator.officer_id === user.id &&
      collaborator.can_sign === true &&
      collaborator.participation_status !== 'declined'
  );

 if (
  currentUserCanSignAsCollaborator &&
  uploadedOfficer2Signature
) {
  const { data: collaboratorPublicUrlData } =
    supabase.storage
      .from('inspection_photos')
      .getPublicUrl(
        uploadedOfficer2Signature.storagePath
      );

  await saveMobileInspectionSignature({
    inspectionId: savedInspectionId,
    signatureData:
      collaboratorPublicUrlData.publicUrl,
    signatureAsset: uploadedOfficer2Signature,
  });

  setOfficer2Signature({
    uri: collaboratorPublicUrlData.publicUrl,
    fileName: uploadedOfficer2Signature.fileName,
    mimeType: uploadedOfficer2Signature.mimeType,
    storagePath:
      uploadedOfficer2Signature.storagePath,
  });
}

  setOfficer2Signature({
    uri: publicUrlData.publicUrl,
    fileName: uploadedOfficer2Signature.fileName,
    mimeType: uploadedOfficer2Signature.mimeType,
    storagePath: uploadedOfficer2Signature.storagePath,
  });
}

await queueQuestionEvidenceForSync({
  userId: user.id,
  inspectionId: savedInspectionId,
  evidenceByQuestion: {
    ...sectorQuestionEvidence,
    ...complianceQuestionEvidence,
  },
});

await queueComplianceResponsesForSync({
  userId: user.id,
  inspectionId: savedInspectionId,
  responses: pendingComplianceResponses,
});

    Alert.alert(
      'Draft saved',
      activeDraftId
        ? 'Your inspection draft has been updated successfully.'
        : 'Your inspection draft has been saved successfully.'
    );
  } catch (error) {
    console.error('Error saving inspection draft:', error);

    if (offlineDraftPayload && offlineUserId && offlineDraftInspectionId) {
      try {
        await enqueueInspectionDraft({
          userId: offlineUserId,
          inspectionId: offlineDraftInspectionId,
          payload: offlineDraftPayload,
        });

        await queueQuestionEvidenceForSync({
          userId: offlineUserId,
          inspectionId: offlineDraftInspectionId,
          evidenceByQuestion: {
            ...sectorQuestionEvidence,
            ...complianceQuestionEvidence,
          },
        });

        await queueComplianceResponsesForSync({
          userId: offlineUserId,
          inspectionId: offlineDraftInspectionId,
          responses: pendingComplianceResponses,
        });

        const signaturesToQueue = [
          {
            officerLabel: 'lead_officer',
            officerId: offlineUserId,
            signature: officer1Signature,
            canSaveMetadata: true,
          },
          {
            officerLabel: 'collaborator',
            officerId: offlineUserId,
            signature: officer2Signature,
            canSaveMetadata: collaborators.some(
              (collaborator) =>
                collaborator.officer_id === offlineUserId &&
                collaborator.can_sign === true &&
                collaborator.participation_status !== 'declined'
            ),
          },
        ].filter((item) => item.signature && item.canSaveMetadata);

        for (const item of signaturesToQueue) {
            const signature = item.signature!;
            const extension =
              signature.fileName.split('.').pop()?.toLowerCase() || 'png';
            const signaturePath = getDeterministicSignaturePath({
              inspectionId: offlineDraftInspectionId,
              officerId: item.officerId,
              extension,
            });
            const { data: publicUrlData } = supabase.storage
              .from('inspection_photos')
              .getPublicUrl(signaturePath);
            const signatureAsset = {
              bucket: 'inspection_photos',
              path: signaturePath,
              storagePath: signaturePath,
              fileName: signature.fileName,
              mimeType: signature.mimeType,
              officerId: item.officerId,
              role: item.officerLabel,
            };

            await enqueueOfflineAction({
                userId: offlineUserId,
                inspectionId: offlineDraftInspectionId,
                action: 'UPLOAD_SIGNATURE',
                payload: {
                  officerId: item.officerId,
                  localUri: signature.uri.startsWith('data:')
                    ? undefined
                    : signature.uri,
                  signatureData: signature.uri.startsWith('data:')
                    ? signature.uri
                    : undefined,
                  mimeType: signature.mimeType,
                  extension,
                  path: signaturePath,
                },
                idempotencyKey: `${offlineDraftInspectionId}:UPLOAD_SIGNATURE:${item.officerId}`,
              });
            await enqueueOfflineAction({
                userId: offlineUserId,
                inspectionId: offlineDraftInspectionId,
                action: 'SAVE_SIGNATURE_METADATA',
                payload: {
                  signatureData: publicUrlData.publicUrl,
                  signatureAsset,
                },
                idempotencyKey: `${offlineDraftInspectionId}:SAVE_SIGNATURE_METADATA:${item.officerId}`,
              });
        }

        setActiveDraftId(offlineDraftInspectionId);
        Alert.alert(
          'Offline — changes saved on this device',
          'This inspection could not reach Supabase, so it has been saved locally and will sync when you are online.'
        );
        return;
      } catch (offlineError) {
        console.error('Offline draft queue failed:', offlineError);
      }
    }

    Alert.alert(
      'Could not save draft',
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred while saving the draft.'
    );
  }
}

function validateNewUndertakingSubmission() {
  if (!values.registrationFileNo.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the registration or file number.'
    );
    setCurrentStep(1);
    return false;
  }

  if (!values.receiptDate.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the EA1 receipt date.'
    );
    setCurrentStep(1);
    return false;
  }

  if (!values.inspectionDate.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the inspection date.'
    );
    setCurrentStep(1);
    return false;
  }

  if (!values.siteName.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the site or facility name.'
    );
    setCurrentStep(1);
    return false;
  }

  if (!values.companyName.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the company name.'
    );
    setCurrentStep(1);
    return false;
  }

  if (!values.operatorName.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the proponent or contact person.'
    );
    setCurrentStep(1);
    return false;
  }

if (
  selectedSector &&
  screeningSubtypeOptions.length > 0 &&
  !selectedSubtype
) {
  Alert.alert(
    'Missing information',
    'Please select the undertaking subtype.'
  );
  setCurrentStep(1);
  return false;
}

  if (!values.undertakingType.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the type of undertaking.'
    );
    setCurrentStep(2);
    return false;
  }

  if (!values.town.trim() || !values.district.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the town and district.'
    );
    setCurrentStep(3);
    return false;
  }

  if (latitude === null || longitude === null) {
    Alert.alert(
      'GPS required',
      'Please capture the inspection site coordinates.'
    );
    setCurrentStep(3);
    return false;
  }

  if (!values.observations.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the field observations.'
    );
    setCurrentStep(6);
    return false;
  }

  if (!values.recommendations.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter the recommendation.'
    );
    setCurrentStep(6);
    return false;
  }

  if (!values.officer1Name.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter Officer 1 name.'
    );
    setCurrentStep(7);
    return false;
  }

  if (!values.officer1Date.trim()) {
    Alert.alert(
      'Missing information',
      'Please enter Officer 1 date.'
    );
    setCurrentStep(7);
    return false;
  }

  return true;
}

function validateHealthcareExistingSubmission() {
  const text = (key: string) =>
    String(
      sectorFormAnswers[key] ?? ''
    ).trim();

  if (!text('healthcare_name')) {
    Alert.alert(
      'Missing information',
      'Please enter the name of the healthcare facility.'
    );

    setCurrentStep(1);
    return false;
  }

  if (!text('inspection_date')) {
    Alert.alert(
      'Missing information',
      'Please enter the inspection date.'
    );

    setCurrentStep(1);
    return false;
  }

  if (!text('contact_person')) {
    Alert.alert(
      'Missing information',
      'Please enter the contact person.'
    );

    setCurrentStep(1);
    return false;
  }

  if (
    !text('location') &&
    !text('town')
  ) {
    Alert.alert(
      'Missing information',
      'Please enter the healthcare facility location.'
    );

    setCurrentStep(1);
    return false;
  }

  const healthcareTypes = [
    'hospital',
    'veterinary',
    'clinic',
    'polyclinic',
    'medical_lab',
    'traditional_healthcare',
    'midwifery',
    'health_post',
    'mortuary',
  ];

  const typeSelected =
    healthcareTypes.some(
      (key) =>
        sectorFormAnswers[key] === true
    ) ||
    Boolean(
      text('other_healthcare_type')
    );

  if (!typeSelected) {
    Alert.alert(
      'Missing information',
      'Please select the type of healthcare facility.'
    );

    setCurrentStep(2);
    return false;
  }

  const recommendationSelected =
    sectorFormAnswers.permit_granted ===
      true ||
    sectorFormAnswers
      .certificate_granted === true ||
    sectorFormAnswers
      .further_assessment === true;

  if (!recommendationSelected) {
    Alert.alert(
      'Missing information',
      'Please select a recommendation.'
    );

    setCurrentStep(6);
    return false;
  }

  return true;
}

function getMissingRequiredSignatures() {
  const missing: string[] = [];

  if (!officer1Signature) {
    missing.push('Lead officer');
  }

  collaborators
    .filter(
      (collaborator) =>
        collaborator.can_sign === true &&
        collaborator.participation_status !== 'declined'
    )
    .forEach((collaborator) => {
      if (!collaborator.signature_data && !collaborator.signed_at) {
        missing.push(
          collaborator.officer_profiles?.full_name ||
            'Supporting officer'
        );
      }
    });

  return missing;
}

function updateSectorFormAnswer(
  questionKey: string,
  value: unknown
) {
  setSectorFormAnswers((current) => ({
    ...current,
    [questionKey]: value,
  }));

  const textValue =
    typeof value === 'string'
      ? value
      : '';

  // HEALTHCARE
  if (isHealthcareExisting) {
    if (questionKey === 'healthcare_name') {
      setValues((current) => ({
        ...current,
        siteName: textValue,
      }));
    }

    if (questionKey === 'contact_person') {
      setValues((current) => ({
        ...current,
        operatorName: textValue,
      }));
    }

    if (questionKey === 'tel') {
      setValues((current) => ({
        ...current,
        contactNumber: textValue,
      }));
    }

    if (questionKey === 'facility_district') {
      setValues((current) => ({
        ...current,
        district: textValue,
      }));
    }

    if (questionKey === 'town') {
      setValues((current) => ({
        ...current,
        town: textValue,
      }));
    }

    if (questionKey === 'inspection_date') {
      setValues((current) => ({
        ...current,
        inspectionDate: textValue,
      }));
    }
  }

  // HOSPITALITY
  if (isHospitalityExisting) {
    if (questionKey === 'hospitality_name') {
      setValues((current) => ({
        ...current,
        siteName: textValue,
      }));
    }

    if (questionKey === 'management_company') {
      setValues((current) => ({
        ...current,
        companyName: textValue,
      }));
    }

    if (questionKey === 'contact_person') {
      setValues((current) => ({
        ...current,
        operatorName: textValue,
      }));
    }

    if (questionKey === 'tel') {
      setValues((current) => ({
        ...current,
        contactNumber: textValue,
      }));
    }

    if (questionKey === 'location') {
      setValues((current) => ({
        ...current,
        district: textValue,
        town: textValue,
      }));
    }
  }

  //FUELSTATION
  if (isFuelStationExisting) {
  const textValue =
    typeof value === 'string'
      ? value
      : '';

  if (questionKey === 'service_station_name') {
    setValues((current) => ({
      ...current,
      siteName: textValue,
    }));
  }

  if (questionKey === 'parent_oil_company') {
    setValues((current) => ({
      ...current,
      companyName: textValue,
    }));
  }

  if (questionKey === 'contact_person') {
    setValues((current) => ({
      ...current,
      operatorName: textValue,
    }));
  }

  if (questionKey === 'telephone') {
    setValues((current) => ({
      ...current,
      contactNumber: textValue,
    }));
  }

  if (questionKey === 'location') {
    setValues((current) => ({
      ...current,
      district: textValue,
      town: textValue,
    }));
  }

  if (questionKey === 'inspection_date') {
    setValues((current) => ({
      ...current,
      inspectionDate: textValue,
    }));
  }
}

// LPG
if (isLpgExisting) {
  if (questionKey === 'service_station_name') {
    setValues((current) => ({
      ...current,
      siteName: textValue,
    }));
  }

  if (questionKey === 'parent_oil_company') {
    setValues((current) => ({
      ...current,
      companyName: textValue,
    }));
  }

  if (questionKey === 'contact_person') {
    setValues((current) => ({
      ...current,
      operatorName: textValue,
    }));
  }

  if (questionKey === 'telephone') {
    setValues((current) => ({
      ...current,
      contactNumber: textValue,
    }));
  }

  if (questionKey === 'location') {
    setValues((current) => ({
      ...current,
      district: textValue,
      town: textValue,
    }));
  }

  if (questionKey === 'inspection_date') {
    setValues((current) => ({
      ...current,
      inspectionDate: textValue,
    }));
  }
}

//AGROCHEMICALS
if (isAgrochemicalExisting) {
  const textValue =
    value === null || value === undefined
      ? ''
      : String(value);

  if (questionKey === 'company_name') {
    setValues((current) => ({
      ...current,
      siteName: textValue,
      companyName: textValue,
    }));
  }

  if (questionKey === 'contact_person') {
    setValues((current) => ({
      ...current,
      operatorName: textValue,
    }));
  }

  if (
    questionKey === 'contact_number' ||
    questionKey === 'telephone_fax'
  ) {
    setValues((current) => ({
      ...current,
      contactNumber: textValue,
    }));
  }

  if (questionKey === 'district') {
    setValues((current) => ({
      ...current,
      district: textValue,
    }));
  }

  if (questionKey === 'town') {
    setValues((current) => ({
      ...current,
      town: textValue,
    }));
  }

  if (questionKey === 'inspection_date_time') {
    setValues((current) => ({
      ...current,
      inspectionDate: textValue,
    }));
  }
}

}

function updateComplianceAnswer(questionKey: string, value: string) {
  setComplianceAnswers((current) => ({
    ...current,
    [questionKey]: value,
  }));
}

function updateComplianceNote(questionKey: string, value: string) {
  setComplianceNotes((current) => ({
    ...current,
    [questionKey]: value,
  }));
}

async function addQuestionEvidence(
  questionKey: string,
  target: 'sector' | 'compliance'
) {
  try {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Photo permission required',
        'Please allow photo access to attach question evidence.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 0.82,
    });

    if (result.canceled) {
      return;
    }

    const asset = result.assets[0];
    const evidence: InspectionPhoto = {
      id: `${questionKey}-${Date.now()}`,
      uri: asset.uri,
      fileName: asset.fileName ?? `${questionKey}-${Date.now()}.jpg`,
      mimeType: asset.mimeType ?? 'image/jpeg',
    };

    const setter =
      target === 'sector'
        ? setSectorQuestionEvidence
        : setComplianceQuestionEvidence;

    setter((current) => ({
      ...current,
      [questionKey]: [...(current[questionKey] || []), evidence],
    }));
  } catch (error) {
    console.error('Question evidence selection error:', error);
    Alert.alert(
      'Could not attach evidence',
      error instanceof Error ? error.message : 'An unexpected error occurred.'
    );
  }
}

function removeQuestionEvidence(
  questionKey: string,
  evidenceId: string,
  target: 'sector' | 'compliance'
) {
  const setter =
    target === 'sector'
      ? setSectorQuestionEvidence
      : setComplianceQuestionEvidence;

  setter((current) => ({
    ...current,
    [questionKey]: (current[questionKey] || []).filter(
      (item) => item.id !== evidenceId
    ),
  }));
}

async function queueQuestionEvidenceForSync({
  userId,
  inspectionId,
  evidenceByQuestion,
}: {
  userId: string;
  inspectionId: string;
  evidenceByQuestion: Record<string, InspectionPhoto[]>;
}) {
  for (const [questionKey, evidenceItems] of Object.entries(evidenceByQuestion)) {
    for (const evidence of evidenceItems) {
      if (!evidence.uri) continue;
      const extension = evidence.fileName.split('.').pop()?.toLowerCase() || 'jpg';
      const path = getDeterministicQuestionEvidencePath({
        inspectionId,
        questionKey,
        assetId: evidence.id,
        extension,
      });
      await enqueueOfflineAction({
        userId,
        inspectionId,
        action: 'UPLOAD_PHOTO',
        payload: {
          assetId: evidence.id,
          localUri: evidence.uri,
          mimeType: evidence.mimeType,
          extension,
          bucket: 'inspection_photos',
          path,
          questionKey,
        },
        idempotencyKey: `${inspectionId}:UPLOAD_QUESTION_EVIDENCE:${questionKey}:${evidence.id}`,
      });
    }
  }
}

async function queueComplianceResponsesForSync({
  userId,
  inspectionId,
  responses,
}: {
  userId: string;
  inspectionId: string;
  responses: MobileComplianceAnswerDraft[];
}) {
  if (responses.length === 0) return;
  await persistMobileComplianceResponses({
    userId,
    inspectionId,
    responses,
  });
}

 async function submitInspection() {
  if (isSubmitting) {
    return;
  }

  if (
    workflowConfig.isNewScreening &&
    !validateNewUndertakingSubmission()
  ) {
    return;
  }

  if (
  isHealthcareExisting &&
  !validateHealthcareExistingSubmission()
) {
  return;
}

  if (
    (workflowConfig.isNewScreening ||
      workflowConfig.isExistingScreening ||
      workflowConfig.isCompliance) &&
    !selectedSector
  ) {
    Alert.alert(
      'Select sector',
      workflowConfig.isCompliance
        ? 'Choose the compliance sector before completing this field inspection.'
        : 'Choose the undertaking sector before completing this field inspection.'
    );
    return;
  }

  if (!activeDraftId) {
    Alert.alert(
      'Save required',
      'Please save the inspection as a draft before completing the field inspection.'
    );
    return;
  }

  const missingSignatures =
    getMissingRequiredSignatures();

  if (missingSignatures.length > 0) {
    Alert.alert(
      'Waiting for required signature',
      `The field inspection cannot be completed until all required officers sign.\n\nWaiting for: ${missingSignatures.join(
        ', '
      )}`
    );
    return;
  }

  if (!isLeadOfficer) {
    Alert.alert(
      'Lead officer required',
      'Only the lead officer can complete the field inspection.'
    );
    return;
  }

  try {
    setIsSubmitting(true);

    // Save the latest field information and signatures first.
    await saveDraft();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('You must be signed in.');
    }

    const { error } = await supabase
      .from('inspections')
      .update({
        status: 'field_complete',
        updated_at: new Date().toISOString(),
      })
      .eq('inspection_id', activeDraftId);

    if (error) {
      throw error;
    }

    Alert.alert(
      'Field inspection complete',
      'The field inspection has been completed and synced. Final review, photo evidence and submission to the supervisor will be done from the desktop portal.',
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]
    );
  } catch (error) {
    console.error(
      'Field inspection completion error:',
      error
    );

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && activeDraftId) {
        await enqueueOfflineSubmissionIntent({
          userId: user.id,
          inspectionId: activeDraftId,
        });

        Alert.alert(
          'Ready to submit when online',
          'The completion request was saved on this device. It will be submitted once the offline queue syncs successfully.'
        );
        return;
      }
    } catch (offlineError) {
      console.error(
        'Offline submit intent queue failed:',
        offlineError
      );
    }

    Alert.alert(
      'Could not complete field inspection',
      error instanceof Error
        ? error.message
        : 'Unable to complete the field inspection.'
    );
  } finally {
    setIsSubmitting(false);
  }
}
  return (
  <>
    <Stack.Screen options={{ headerShown: false }} />
    <KeyboardAvoidingView
  style={styles.screen}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={0}
>
  <ScrollView
  contentContainerStyle={styles.content}
  showsVerticalScrollIndicator={false}
  keyboardShouldPersistTaps="handled"
  keyboardDismissMode="interactive"
  automaticallyAdjustKeyboardInsets
>
        <View style={styles.topRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#ffffff" />
          </Pressable>

          <View style={styles.draftBadge}>
            <View style={styles.draftDot} />
            <Text style={styles.draftText}>NEW DRAFT</Text>
          </View>
        </View>

        <Text style={styles.kicker}>
          {(categoryName ?? 'FIELD OPERATIONS').toUpperCase()}
        </Text>

        <Text style={styles.title}>{workflow}</Text>

        <Text style={styles.subtitle}>
          Complete the field information below. The form changes according to
          the selected inspection workflow.
        </Text>

{(workflowConfig.isNewScreening ||
  workflowConfig.isExistingScreening ||
  workflowConfig.isCompliance) && (
  <View
    style={[
      styles.sectorSelectorCard,
      isCustomExisting && {
        borderColor: `${activeFormAccent}88`,
      },
    ]}
  >
    <Text style={styles.sectorSelectorLabel}>
      {workflowConfig.isCompliance ? 'Compliance sector / facility type' : 'Undertaking sector'}
    </Text>
    <Text style={styles.sectorSelectorHelp}>
      {workflowConfig.isCompliance
        ? 'This loads the active desktop compliance checklist template for the selected sector.'
        : 'This links the mobile screening to the exact desktop sector form and permit library.'}
    </Text>
    <View style={styles.sectorChipGrid}>
      {SCREENING_SECTOR_OPTIONS.map((sector) => {
        const isSelected = selectedSector === sector.value;
        return (
          <Pressable
            key={sector.value}
            onPress={() => {
  setSelectedSector(sector.value);
  setSelectedSubtype('');
}}
            style={[
  styles.sectorChip,

  isSelected && {
    borderColor:
      activeSectorTheme.highlight,

    backgroundColor:
      `${activeSectorTheme.accent}24`,
  },
]}
          >

       <Text
  style={[
    styles.sectorChipText,

    isSelected && {
      color:
        activeSectorTheme.highlight,
    },
  ]}
>
  {sector.label}
</Text>
          </Pressable>
        );
      })}
    </View>
    {!workflowConfig.isCompliance && selectedSector && screeningSubtypeOptions.length > 0 && (
  <View style={{ marginTop: 16 }}>
    <Text style={styles.sectorSelectorLabel}>
  Type / Subtype of Undertaking
</Text>

    <View style={styles.sectorChipGrid}>
      {screeningSubtypeOptions.map((subtype) => {
        const isSelected =
          selectedSubtype === subtype.value;

        return (
          <Pressable
            key={subtype.value}
           onPress={() => {
  setSelectedSubtype(subtype.value);
  updateField('undertakingType', subtype.label);
}}
            style={[
              styles.sectorChip,
              isSelected && styles.sectorChipSelected,
              isSelected &&
                isCustomExisting && {
                  borderColor: activeFormHighlight,
                  backgroundColor: `${activeFormAccent}33`,
                },
            ]}
          >
           <Text
  style={[
    styles.sectorChipText,

    isSelected && {
      color:
        activeSectorTheme.highlight,
    },
  ]}
>
  {subtype.label}
</Text>
          </Pressable>
        );
      })}
    </View>
  </View>
)}
 {!workflowConfig.isCompliance &&
  activeSectorFormSchema &&
  !isCustomExisting && (
      <View style={{ marginTop: 18 }}>
      <Text
  style={{
    color:
      activeFormHighlight,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.4,
    textTransform:
      'uppercase',
  }}
>
  {activeSectorTheme.label}{' '}
  Site Verification
</Text>
        <Text style={styles.sectorSelectorHelp}>
          {answeredSectorQuestionCount} of {activeSectorQuestions.length} answered. These answers use the same keys as the desktop official form.
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          {sectorQuestionSections.map((section, sectionIndex) => {
            const sectionAnswered = section.questions.filter((question) => {
              const value = sectorFormAnswers[question.key];
              return value !== null && value !== undefined && String(value).trim() !== '';
            }).length;
            const selected = activeSectorSectionIndex === sectionIndex;
            return (
              <Pressable
                key={section.title}
                onPress={() => setActiveSectorSectionIndex(sectionIndex)}
                style={{
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: selected ? '#059669' : '#cbd5e1',
                  backgroundColor: selected ? '#ecfdf5' : '#ffffff',
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                  marginRight: 8,
                }}
              >
                <Text style={{ color: selected ? '#047857' : '#334155', fontWeight: '800', fontSize: 12 }}>
                  {section.title} · {sectionAnswered}/{section.questions.length}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Pressable
            onPress={() => setActiveSectorSectionIndex((index) => Math.max(0, index - 1))}
            disabled={activeSectorSectionIndex === 0}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#f1f5f9',
              opacity: activeSectorSectionIndex === 0 ? 0.45 : 1,
            }}
          >
            <Text style={{ color: '#334155', fontWeight: '800' }}>Previous</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              const incompleteIndex = sectorQuestionSections.findIndex((section) =>
                section.questions.some((question) => {
                  const value = sectorFormAnswers[question.key];
                  return value === null || value === undefined || String(value).trim() === '';
                })
              );
              if (incompleteIndex >= 0) setActiveSectorSectionIndex(incompleteIndex);
            }}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#fffbeb',
            }}
          >
            <Text style={{ color: '#92400e', fontWeight: '800' }}>Jump to incomplete</Text>
          </Pressable>
          <Pressable
            onPress={() =>
              setActiveSectorSectionIndex((index) =>
                Math.min(sectorQuestionSections.length - 1, index + 1)
              )
            }
            disabled={activeSectorSectionIndex >= sectorQuestionSections.length - 1}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#f1f5f9',
              opacity: activeSectorSectionIndex >= sectorQuestionSections.length - 1 ? 0.45 : 1,
            }}
          >
            <Text style={{ color: '#334155', fontWeight: '800' }}>Next</Text>
          </Pressable>
        </View>

        <View
  style={{
    marginTop: 16,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#bae6fd',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  }}
>
        {(activeSectorQuestionSection?.questions || []).map((question) => {
          const currentValue = sectorFormAnswers[question.key];
          const isChoice = question.type === 'yes_no_na';
          const isDateQuestion = question.type === 'date';
          const evidenceItems = sectorQuestionEvidence[question.key] || [];

          return (
           <View
  key={question.key}
  style={{
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  }}
>
              <Text style={{ color: '#0f172a', fontWeight: '700', marginBottom: 10 }}>
                {question.shortLabel}
              </Text>

              {isChoice ? (
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                  {['Yes', 'No', 'N/A'].map((option) => {
                    const selected = currentValue === option;
                    return (
                      <Pressable
                        key={option}
                        onPress={() => updateSectorFormAnswer(question.key, option)}
                        style={{
                          minHeight: 44,
                          minWidth: 78,
                          borderRadius: 999,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: selected ? '#059669' : '#f8fafc',
                          borderWidth: 1,
                          borderColor: selected ? '#059669' : '#cbd5e1',
                        }}
                      >
                        <Text style={{ color: selected ? '#ffffff' : '#334155', fontWeight: '800' }}>
                          {option}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : isDateQuestion ? (
                <Pressable
                  onPress={() => openSectorDatePicker(question.key)}
                  style={({ pressed }) => ({
                    minHeight: 50,
                    borderWidth: 1,
                    borderColor: '#cbd5e1',
                    borderRadius: 14,
                    paddingHorizontal: 14,
                    backgroundColor: pressed ? '#f1f5f9' : '#f8fafc',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  })}
                >
                  <Text
                    style={{
                      flex: 1,
                      color: currentValue ? '#0f172a' : '#94a3b8',
                      fontWeight: currentValue ? '700' : '600',
                    }}
                  >
                    {currentValue
                      ? String(currentValue)
                      : 'Select date'}
                  </Text>

                  <Ionicons
                    name="calendar-outline"
                    size={21}
                    color="#059669"
                  />
                </Pressable>
              ) : (
                <TextInput
                  value={String(currentValue ?? '')}
                  onChangeText={(text) => updateSectorFormAnswer(question.key, text)}
                  placeholder="Officer observation"
                  multiline={question.type === 'textarea'}
                  keyboardType={question.type === 'number_text' ? 'numeric' : 'default'}
                  style={{
                    minHeight: question.type === 'textarea' ? 82 : 48,
                    borderWidth: 1,
                    borderColor: '#cbd5e1',
                    borderRadius: 14,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    color: '#0f172a',
                    backgroundColor: '#f8fafc',
                  }}
                />
              )}

            </View>
          );
        })}
      </View>
    </View>
    )}

    {workflowConfig.isCompliance && (
      <View style={{ marginTop: 18 }}>
        <Text style={styles.sectorSelectorLabel}>Compliance checklist</Text>
        <Text style={styles.sectorSelectorHelp}>
          {complianceTemplateLoading
            ? 'Loading the active checklist template...'
            : complianceTemplate
              ? `${answeredComplianceQuestionCount} of ${complianceQuestions.length} checklist items answered. Template ${complianceTemplate.templateId} v${complianceTemplate.templateVersion} (${complianceTemplate.source}).`
              : selectedSector
                ? 'No cached compliance template found yet for this sector. Connect once to load the active desktop checklist.'
                : 'Select a sector to load the matching active compliance checklist.'}
        </Text>

        {complianceTemplate && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
              {complianceSections.map((section, sectionIndex) => {
                const sectionQuestions = complianceQuestions.filter(
                  (question) => String(question.section_id) === String(section.id)
                );
                const sectionAnswered = sectionQuestions.filter((question) => {
                  const key = String(question.question_key || question.id);
                  return Boolean(complianceAnswers[key] || complianceNotes[key] || complianceQuestionEvidence[key]?.length);
                }).length;
                const selected = activeComplianceSectionIndex === sectionIndex;
                return (
                  <Pressable
                    key={String(section.id)}
                    onPress={() => setActiveComplianceSectionIndex(sectionIndex)}
                    style={{
                      borderRadius: 999,
                      borderWidth: 1,
                      borderColor: selected ? '#0891b2' : '#cbd5e1',
                      backgroundColor: selected ? '#ecfeff' : '#ffffff',
                      paddingHorizontal: 12,
                      paddingVertical: 9,
                      marginRight: 8,
                    }}
                  >
                    <Text style={{ color: selected ? '#0e7490' : '#334155', fontWeight: '800', fontSize: 12 }}>
                      {String(section.section_name || section.title || `Section ${sectionIndex + 1}`)} · {sectionAnswered}/{sectionQuestions.length}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <Pressable
                onPress={() => setActiveComplianceSectionIndex((index) => Math.max(0, index - 1))}
                disabled={activeComplianceSectionIndex === 0}
                style={{
                  flex: 1,
                  minHeight: 44,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f1f5f9',
                  opacity: activeComplianceSectionIndex === 0 ? 0.45 : 1,
                }}
              >
                <Text style={{ color: '#334155', fontWeight: '800' }}>Previous</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const incompleteIndex = complianceSections.findIndex((section) =>
                    complianceQuestions
                      .filter((question) => String(question.section_id) === String(section.id))
                      .some((question) => {
                        const key = String(question.question_key || question.id);
                        return !complianceAnswers[key] && !complianceNotes[key] && !complianceQuestionEvidence[key]?.length;
                      })
                  );
                  if (incompleteIndex >= 0) setActiveComplianceSectionIndex(incompleteIndex);
                }}
                style={{
                  flex: 1,
                  minHeight: 44,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#fffbeb',
                }}
              >
                <Text style={{ color: '#92400e', fontWeight: '800' }}>Jump to incomplete</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setActiveComplianceSectionIndex((index) =>
                    Math.min(complianceSections.length - 1, index + 1)
                  )
                }
                disabled={activeComplianceSectionIndex >= complianceSections.length - 1}
                style={{
                  flex: 1,
                  minHeight: 44,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f1f5f9',
                  opacity: activeComplianceSectionIndex >= complianceSections.length - 1 ? 0.45 : 1,
                }}
              >
                <Text style={{ color: '#334155', fontWeight: '800' }}>Next</Text>
              </Pressable>
            </View>

            {activeComplianceQuestions.map((question) => {
              const questionKey = String(question.question_key || question.id);
              const currentValue = complianceAnswers[questionKey] || '';
              const evidenceItems = complianceQuestionEvidence[questionKey] || [];
              return (
                <View
                  key={String(question.id)}
                  style={{
                    borderWidth: 1,
                    borderColor: '#dbe4ef',
                    borderRadius: 16,
                    padding: 14,
                    marginTop: 12,
                    backgroundColor: '#ffffff',
                  }}
                >
                  <Text style={{ color: '#0f172a', fontWeight: '700', marginBottom: 10 }}>
                    {String(question.question_text || questionKey)}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    {['Yes', 'No', 'N/A'].map((option) => {
                      const selected = currentValue === option;
                      return (
                        <Pressable
                          key={option}
                          onPress={() => updateComplianceAnswer(questionKey, option)}
                          style={{
                            minHeight: 44,
                            minWidth: 78,
                            borderRadius: 999,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: selected ? '#0891b2' : '#f8fafc',
                            borderWidth: 1,
                            borderColor: selected ? '#0891b2' : '#cbd5e1',
                          }}
                        >
                          <Text style={{ color: selected ? '#ffffff' : '#334155', fontWeight: '800' }}>
                            {option}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <TextInput
                    value={complianceNotes[questionKey] || ''}
                    onChangeText={(text) => updateComplianceNote(questionKey, text)}
                    placeholder="Observation / corrective note"
                    multiline
                    style={{
                      minHeight: 78,
                      borderWidth: 1,
                      borderColor: '#cbd5e1',
                      borderRadius: 14,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      color: '#0f172a',
                      backgroundColor: '#f8fafc',
                      marginTop: 12,
                    }}
                  />
                  <Pressable
                    onPress={() => addQuestionEvidence(questionKey, 'compliance')}
                    style={{
                      minHeight: 42,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: '#0891b2',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'row',
                      gap: 8,
                      marginTop: 10,
                    }}
                  >
                    <Ionicons name="camera-outline" size={17} color="#0e7490" />
                    <Text style={{ color: '#0e7490', fontWeight: '900' }}>
                      Add Photo {evidenceItems.length ? `(${evidenceItems.length})` : ''}
                    </Text>
                  </Pressable>
                  {evidenceItems.map((item) => (
                    <View key={item.id} style={{ marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                      <Text style={{ color: '#475569', fontSize: 11, flex: 1 }} numberOfLines={1}>
                        {item.fileName}
                      </Text>
                      <Pressable onPress={() => removeQuestionEvidence(questionKey, item.id, 'compliance')}>
                        <Text style={{ color: '#b91c1c', fontWeight: '800', fontSize: 11 }}>Remove</Text>
                      </Pressable>
                    </View>
                  ))}
                  <Text style={{ color: '#64748b', fontSize: 11, marginTop: 8 }}>
                    Question ID: {String(question.id)}
                  </Text>
                </View>
              );
            })}
          </>
        )}
      </View>
    )}
  </View>
)}

{isHealthcareExisting && (
  <HealthcareExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{isHospitalityExisting && (
  <HospitalityExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{isFuelStationExisting && (
  <FuelStationExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{isLpgExisting && (
  <LPGExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{isAgrochemicalExisting && (
  <AgrochemicalExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{(
  isInfrastructureExisting ||
  isMiningSupportExisting
) && (
  <InfrastructureExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={
      capturingLocation
    }
    onCaptureLocation={
      captureLocation
    }
    currentStep={currentStep}

    theme={activeSectorTheme}

    verificationLabel={
      isMiningSupportExisting
        ? 'MINE SUPPORT SERVICES SITE VERIFICATION'
        : 'INFRASTRUCTURE SITE VERIFICATION'
    }

    heroSubtitle={
      'Official Existing Undertaking Screening'
    }

    iconName={
      isMiningSupportExisting
        ? 'construct-outline'
        : 'business-outline'
    }

    finalTitle={
      'Field form completed'
    }
  />
)}

{isCarWashExisting && (
  <CarWashExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{isMastExisting && (
  <MastExistingForm
    answers={sectorFormAnswers}
    onChange={updateSectorFormAnswer}
    latitude={latitude}
    longitude={longitude}
    capturingLocation={capturingLocation}
    onCaptureLocation={captureLocation}
    currentStep={currentStep}
  />
)}

{isCustomExisting && currentStep === totalSteps && (
  <>
    <View
  style={[
    styles.healthcareTeamSection,
    {
      borderColor: activeFormHighlight,
    },
  ]}
>
      <View style={styles.collaboratorHeader}>
        <View style={{ flex: 1 }}>
          <Text
  style={[
    styles.healthcareSectionKicker,
    { color: activeFormHighlight },
  ]}
>
            INSPECTION TEAM
          </Text>

          <Text style={styles.healthcareSectionTitle}>
            Officers on this inspection
          </Text>

      <Text style={styles.collaboratorSubtitle}>
  Add supporting officers who participated in the{' '}
  {isFuelStationExisting
    ? 'fuel service / filling station'
    : isLpgExisting
      ? 'LPG'
      : isAgrochemicalExisting
        ? 'agrochemical'
        : isMiningSupportExisting
  ? 'mine support services'
  : isInfrastructureExisting
    ? 'infrastructure / general construction'
          : isCarWashExisting
            ? 'car washing bay'
            : isMastExisting
              ? 'telecommunications / mast'
              : isHospitalityExisting
                ? 'hospitality'
                : 'healthcare'}{' '}
  site verification.
</Text>
        </View>

        {isLeadOfficer && activeDraftId && (
          <Pressable
  style={[
    styles.healthcareAddOfficerButton,
    {
      borderColor: activeFormHighlight,
      backgroundColor: `${activeFormHighlight}14`,
    },
  ]}
            onPress={() => {
              setShowCollaboratorModal(true);
              searchOfficers();
            }}
          >
            <Ionicons
              name="person-add-outline"
              size={18}
              color={activeFormHighlight}
            />

            <Text
  style={[
    styles.healthcareAddOfficerText,
    { color: activeFormHighlight },
  ]}
>
  ADD
</Text>
          </Pressable>
        )}
      </View>

      {!activeDraftId && (
        <View
  style={[
    styles.healthcareNotice,
    {
      borderColor: `${activeFormHighlight}38`,
      backgroundColor: `${activeFormHighlight}0F`,
    },
  ]}
>
          <Ionicons
            name="save-outline"
            size={19}
            color={activeFormHighlight}
          />

          <Text style={styles.healthcareNoticeText}>
            Save this inspection as a draft first to add collaborating officers and signatures.
          </Text>
        </View>
      )}

      {activeDraftId && (
        <>
          <View style={styles.healthcareOfficerCard}>
           <View
  style={[
    styles.healthcareOfficerIcon,
    {
      backgroundColor: `${activeFormHighlight}1A`,
    },
  ]}
>
              <Ionicons
                name="shield-checkmark-outline"
                size={21}
               color={activeFormHighlight}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text
  style={[
    styles.healthcareOfficerRole,
    { color: activeFormHighlight },
  ]}
>
                LEAD OFFICER
              </Text>

              <Text style={styles.healthcareOfficerName}>
                {values.officer1Name ||
                  (isLeadOfficer ? 'You' : 'EPA Lead Officer')}
              </Text>
            </View>

          <Text
  style={[
    styles.healthcareLeadBadge,
    {
      backgroundColor: activeFormHighlight,
    },
  ]}
>
  LEAD
</Text>
          </View>

          {collaborators.length === 0 ? (
            <View style={styles.noCollaboratorsCard}>
              <Text style={styles.noCollaboratorsText}>
                No supporting officers added.
              </Text>
            </View>
          ) : (
            collaborators.map((collaborator) => (
              <View
                key={collaborator.id}
                style={styles.healthcareOfficerCard}
              >
                <View style={styles.healthcareOfficerIcon}>
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={activeFormHighlight}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.healthcareOfficerRole}>
                    SUPPORTING OFFICER
                  </Text>

                  <Text style={styles.healthcareOfficerName}>
                    {collaborator.officer_profiles?.full_name ??
                      'EPA Officer'}
                  </Text>

                  <Text style={styles.collaboratorMeta}>
                    {[
                      collaborator.officer_profiles?.staff_id,
                      collaborator.officer_profiles?.office,
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </Text>

                  <Text
  style={[
    styles.collaboratorStatus,
    { color: activeFormHighlight },
  ]}
>
                    {collaborator.signed_at
                      ? 'SIGNED'
                      : collaborator.participation_status
                          .replace('_', ' ')
                          .toUpperCase()}
                  </Text>
                </View>

                {isLeadOfficer && (
                  <Pressable
                    style={styles.removeCollaboratorButton}
                    onPress={() =>
                      removeCollaborator(collaborator)
                    }
                  >
                    <Ionicons
                      name="close"
                      size={18}
                      color="#f87171"
                    />
                  </Pressable>
                )}
              </View>
            ))
          )}
        </>
      )}
    </View>

    {activeDraftId && (
      <View
  style={[
    styles.healthcareSignatureSection,
    {
      borderColor: activeFormHighlight,
    },
  ]}
>
        <Text
  style={[
    styles.healthcareSectionKicker,
    { color: activeFormHighlight },
  ]}
>
          OFFICER DECLARATION
        </Text>

        <Text style={styles.healthcareSectionTitle}>
          Signatures
        </Text>

        <Text style={styles.collaboratorSubtitle}>
          Required officers must sign before the field inspection can be completed.
        </Text>

        {isLeadOfficer ? (
          <SignatureField
            label="Lead officer signature"
            signature={officer1Signature}
            onSelect={() => selectSignature('officer1')}
            onDraw={() => openSignaturePad('officer1')}
            onRemove={() => removeSignature('officer1')}
            accentColor={activeFormHighlight}
          />
        ) : (
          <View style={styles.declarationCard}>
            <Text
  style={[
    styles.declarationRole,
    { color: activeFormHighlight },
  ]}
>
              LEAD OFFICER
            </Text>

            <Text
  style={[
    styles.declarationStatus,
    { color: activeFormHighlight },
  ]}
>
              {officer1Signature
                ? '✓ SIGNED'
                : 'SIGNATURE PENDING'}
            </Text>

            <Text style={styles.declarationMeta}>
              Lead officer signature is read-only.
            </Text>
          </View>
        )}

        {collaborators
          .filter(
            (collaborator) =>
              collaborator.participation_status !== 'declined' &&
              collaborator.participation_status !== 'removed'
          )
          .map((collaborator) => {
            const isThisOfficer =
              collaborator.officer_id === currentUserId;

            const maySign =
              isThisOfficer &&
              collaborator.can_sign === true &&
              collaborator.participation_status === 'accepted';

            return (
              <View
                key={`healthcare-signer-${collaborator.id}`}
                style={styles.declarationCard}
              >
                <Text
  style={[
    styles.declarationRole,
    { color: activeFormHighlight },
  ]}
>
                  SUPPORTING OFFICER
                </Text>

                <Text style={styles.declarationName}>
                  {collaborator.officer_profiles?.full_name ??
                    'EPA Officer'}
                </Text>

                <Text
  style={[
    styles.declarationStatus,
    { color: activeFormHighlight },
  ]}
>
                  {collaborator.signed_at
                    ? '✓ SIGNED'
                    : collaborator.participation_status === 'invited'
                      ? 'INVITATION PENDING'
                      : collaborator.participation_status === 'accepted'
                        ? 'SIGNATURE PENDING'
                        : collaborator.participation_status.toUpperCase()}
                </Text>

                {maySign && !collaborator.signed_at && (
                  <SignatureField
                    label="Your signature"
                    signature={officer2Signature}
                    onSelect={() =>
                      selectSignature('officer2')
                    }
                    onDraw={() =>
                      openSignaturePad('officer2')
                    }
                    onRemove={() =>
                      removeSignature('officer2')
                    }
                    accentColor={activeFormHighlight}
                  />
                )}

                {!isThisOfficer &&
                  collaborator.participation_status === 'accepted' &&
                  !collaborator.signed_at && (
                    <Text style={styles.declarationMeta}>
                      Waiting for this officer to sign.
                    </Text>
                  )}

                {collaborator.signed_at && (
                  <Text style={styles.declarationMeta}>
                    Signature completed by this officer.
                  </Text>
                )}
              </View>
            );
          })}
      </View>
    )}
  </>
)}


{usesStandardScreeningTemplate && (
  <View
    style={[
      styles.progressCard,
      {
        borderColor:
          activeSectorTheme.accentBorder,
      },
    ]}
  >
    <View style={styles.progressTopRow}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          flex: 1,
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 15,
            alignItems: 'center',
            justifyContent: 'center',

            backgroundColor:
              `${activeSectorTheme.accent}28`,

            borderWidth: 1,

            borderColor:
              activeSectorTheme.highlight,
          }}
        >
          <Ionicons
            name={
              (activeSectorTheme.icon ||
                'document-text-outline') as any
            }
            size={25}
            color={
              activeSectorTheme.highlight
            }
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.progressLabel,
              {
                color:
                  activeSectorTheme.highlight,
              },
            ]}
          >
            STEP {currentStep} OF {totalSteps}
          </Text>

          <Text style={styles.progressTitle}>
            {currentStepTitle}
          </Text>
        </View>
      </View>

      <Text style={styles.progressPercent}>
        {Math.round(
          (currentStep / totalSteps) * 100
        )}
        %
      </Text>
    </View>

    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          {
            width:
              `${(currentStep / totalSteps) * 100}%`,

            backgroundColor:
              activeSectorTheme.highlight,
          },
        ]}
      />
    </View>
  </View>
)}

       {usesStandardScreeningTemplate ? (
  <>
    {currentStep === 1 && (
      <>
        <SectionTitle
  number="01"
  title="Basic inspection details"
  accentColor={
    activeSectorTheme.highlight
  }
/>

        <Field
          label="Registration or file number"
          value={values.registrationFileNo}
          onChangeText={(text) =>
            updateField('registrationFileNo', text)
          }
          placeholder="Enter registration or file number"
        />

        <View style={styles.row}>
          <View style={styles.halfField}>
    <CalendarField
  label="EA1 receipt date"
  value={values.receiptDate}
  onPress={() =>
    openDatePicker('receiptDate')
  }
  accentColor={
    activeSectorTheme.highlight
  }
/>
          </View>

          <View style={styles.halfField}>
       <CalendarField
  label="Inspection date"
  value={values.inspectionDate}
  onPress={() =>
    openDatePicker(
      'inspectionDate'
    )
  }
  accentColor={
    activeSectorTheme.highlight
  }
/>
          </View>
        </View>

        <Field
          label="Site or facility name"
          value={values.siteName}
          onChangeText={(text) =>
            updateField('siteName', text)
          }
          placeholder="Enter facility or project name"
        />

        <Field
          label="Company name"
          value={values.companyName}
          onChangeText={(text) =>
            updateField('companyName', text)
          }
          placeholder="Enter company name"
        />

        <Field
          label="Proponent or contact person"
          value={values.operatorName}
          onChangeText={(text) =>
            updateField('operatorName', text)
          }
          placeholder="Enter proponent or contact person"
        />

        <Field
          label="Contact number"
          value={values.contactNumber}
          onChangeText={(text) =>
            updateField('contactNumber', text)
          }
          placeholder="Enter phone number"
          keyboardType="phone-pad"
        />
      </>
    )}

    {currentStep === 2 && (
      <>
        <SectionTitle
  number="02"
  title={
    workflowConfig.isExistingScreening
      ? 'Existing undertaking'
      : 'Proposed undertaking'
  }
  accentColor={
    activeSectorTheme.highlight
  }
/>

        <Field
          label="Type of undertaking"
          value={values.undertakingType}
          onChangeText={(text) =>
            updateField('undertakingType', text)
          }
          placeholder="Mining, manufacturing, construction..."
        />

        <Field
          label="Component 1"
          value={values.component1}
          onChangeText={(text) =>
            updateField('component1', text)
          }
          placeholder="Enter first project component"
        />

        <Field
          label="Component 2"
          value={values.component2}
          onChangeText={(text) =>
            updateField('component2', text)
          }
          placeholder="Enter second project component"
        />

        <Field
          label="Component 3"
          value={values.component3}
          onChangeText={(text) =>
            updateField('component3', text)
          }
          placeholder="Enter third project component"
        />

        <Field
          label="Component 4"
          value={values.component4}
          onChangeText={(text) =>
            updateField('component4', text)
          }
          placeholder="Enter fourth project component"
        />

        <Field
          label="Component 5"
          value={values.component5}
          onChangeText={(text) =>
            updateField('component5', text)
          }
          placeholder="Enter fifth project component"
        />

        <Field
          label="Installed or production capacity"
          value={values.capacity}
          onChangeText={(text) =>
            updateField('capacity', text)
          }
          placeholder="Describe capacity, volumes or output"
          multiline
        />

        <Field
          label="Land take"
          value={values.landTake}
          onChangeText={(text) =>
            updateField('landTake', text)
          }
          placeholder="Enter land area and unit"
        />

        <Field
          label="Liquid waste"
          value={values.liquidWaste}
          onChangeText={(text) =>
            updateField('liquidWaste', text)
          }
          placeholder="Type, quantity and receiving medium"
          multiline
        />

        <Field
          label="Solid waste"
          value={values.solidWaste}
          onChangeText={(text) =>
            updateField('solidWaste', text)
          }
          placeholder="Type, quantity and receiving medium"
          multiline
        />

        <Field
          label="Gaseous waste"
          value={values.gaseousWaste}
          onChangeText={(text) =>
            updateField('gaseousWaste', text)
          }
          placeholder="Type, quantity and receiving medium"
          multiline
        />

        <Field
          label="Comments on the undertaking"
          value={values.undertakingComments}
          onChangeText={(text) =>
            updateField('undertakingComments', text)
          }
          placeholder="Add further description of the proposed undertaking"
          multiline
        />
      </>
    )}

    {currentStep === 3 && (
      <>
        <SectionTitle
  number="03"
  title="Site information"
  accentColor={
    activeSectorTheme.highlight
  }
/>

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Field
              label="Plot number"
              value={values.plotNo}
              onChangeText={(text) =>
                updateField('plotNo', text)
              }
              placeholder="Plot number"
            />
          </View>

          <View style={styles.halfField}>
            <Field
              label="Street or area"
              value={values.streetArea}
              onChangeText={(text) =>
                updateField('streetArea', text)
              }
              placeholder="Street or area"
            />
          </View>
        </View>

        <Field
          label="Town or community"
          value={values.town}
          onChangeText={(text) =>
            updateField('town', text)
          }
          placeholder="Enter town or community"
        />

        <Field
          label="District"
          value={values.district}
          onChangeText={(text) =>
            updateField('district', text)
          }
          placeholder="Enter district"
        />

        <Field
          label="Region"
          value={values.region}
          onChangeText={(text) =>
            updateField('region', text)
          }
          placeholder="Enter region"
        />

        <Field
          label="Major landmark"
          value={values.majorLandmark}
          onChangeText={(text) =>
            updateField('majorLandmark', text)
          }
          placeholder="Enter nearby landmark"
        />

        <Field
          label="Current zoning"
          value={values.currentZoning}
          onChangeText={(text) =>
            updateField('currentZoning', text)
          }
          placeholder="Residential, industrial, commercial..."
        />

        <Field
          label="Adjacent land use"
          value={values.adjacentLandUse}
          onChangeText={(text) =>
            updateField('adjacentLandUse', text)
          }
          placeholder="Describe surrounding land uses"
        />

        <Field
          label="North"
          value={values.north}
          onChangeText={(text) =>
            updateField('north', text)
          }
          placeholder="Land use or feature to the north"
        />

        <Field
          label="South"
          value={values.south}
          onChangeText={(text) =>
            updateField('south', text)
          }
          placeholder="Land use or feature to the south"
        />

        <Field
          label="East"
          value={values.east}
          onChangeText={(text) =>
            updateField('east', text)
          }
          placeholder="Land use or feature to the east"
        />

        <Field
          label="West"
          value={values.west}
          onChangeText={(text) =>
            updateField('west', text)
          }
          placeholder="Land use or feature to the west"
        />

        <Field
          label="Existing infrastructure and facilities"
          value={values.existingInfrastructure}
          onChangeText={(text) =>
            updateField('existingInfrastructure', text)
          }
          placeholder="Describe existing infrastructure on the site"
          multiline
        />
<View
  style={[
    styles.locationCard,
    {
      borderColor:
        activeSectorTheme.accentBorder,

      backgroundColor:
        `${activeSectorTheme.accentDark}55`,
    },
  ]}
>
  <View
  style={[
    styles.locationIcon,
    {
      backgroundColor:
        `${activeSectorTheme.accent}28`,
    },
  ]}
>
    <Ionicons
  name="location-outline"
  size={24}
  color={
    activeSectorTheme.highlight
  }
/>
  </View>

  <View style={styles.locationTextContainer}>
    <Text style={styles.locationTitle}>GPS location</Text>

    <Text style={styles.locationText}>
      {latitude !== null && longitude !== null
        ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        : 'No coordinates captured yet.'}
    </Text>
  </View>

 <Pressable
  style={[
    styles.captureButton,

    {
      backgroundColor:
        `${activeSectorTheme.accent}28`,
    },

    capturingLocation && {
      opacity: 0.6,
    },
  ]}

    onPress={captureLocation}
    disabled={capturingLocation}
  >
    <Text
  style={[
    styles.captureText,
    {
      color:
        activeSectorTheme.highlight,
    },
  ]}
>
      {capturingLocation ? 'CAPTURING...' : 'CAPTURE'}
    </Text>
  </Pressable>
</View>

        <Field
          label="Comments on site suitability"
          value={values.siteInfoComments}
          onChangeText={(text) =>
            updateField('siteInfoComments', text)
          }
          placeholder="Comment on sensitivity, compatibility and suitability"
          multiline
        />
      </>
    )}

    {currentStep === 4 && (
      <>
        <SectionTitle
  number="04"
  title="Environmental impacts"
  accentColor={
    activeSectorTheme.highlight
  }
/>

        <Field
          label="Construction phase impacts"
          value={values.constructionImpacts}
          onChangeText={(text) =>
            updateField('constructionImpacts', text)
          }
          placeholder="List likely construction impacts"
          multiline
        />

        <Field
          label="Operational phase impacts"
          value={values.operationalImpacts}
          onChangeText={(text) =>
            updateField('operationalImpacts', text)
          }
          placeholder="List likely operational impacts"
          multiline
        />

        <Field
          label="Have the impacts been addressed in Form EA1?"
          value={values.impactsAddressed}
          onChangeText={(text) =>
            updateField('impactsAddressed', text)
          }
          placeholder="Explain whether the impacts were adequately addressed"
          multiline
        />

        <Field
          label="Potential mitigation measures"
          value={values.mitigationMeasures}
          onChangeText={(text) =>
            updateField('mitigationMeasures', text)
          }
          placeholder="Describe measures required to manage the impacts"
          multiline
        />
      </>
    )}

    {currentStep === 5 && (
      <>
        <SectionTitle
  number="05"
  title="Consultations"
  accentColor={
    activeSectorTheme.highlight
  }
/>

        <ConsultationFields
          number={1}
          values={values}
          updateField={updateField}
          accentColor={
  activeSectorTheme.highlight
}
        />

        <ConsultationFields
          number={2}
          values={values}
          updateField={updateField}
          accentColor={
  activeSectorTheme.highlight
}
        />

        <ConsultationFields
          number={3}
          values={values}
          updateField={updateField}
          accentColor={
  activeSectorTheme.highlight
}
        />
      </>
    )}

    {currentStep === 6 && (
      <>
       <SectionTitle
  number="06"
  title="Findings and recommendation"
  accentColor={
    activeSectorTheme.highlight
  }
/>

        <Field
          label="Observations"
          value={values.observations}
          onChangeText={(text) =>
            updateField('observations', text)
          }
          placeholder="Enter the officers’ field observations"
          multiline
        />

        <Field
          label="Officer comments"
          value={values.officerComments}
          onChangeText={(text) =>
            updateField('officerComments', text)
          }
          placeholder="Enter comments on the undertaking"
          multiline
        />

        <Field
          label="General recommendations"
          value={values.recommendations}
          onChangeText={(text) =>
            updateField('recommendations', text)
          }
          placeholder="Enter recommendations and required actions"
          multiline
        />

        <Field
          label="Permit recommended"
          value={values.permitRecommended}
          onChangeText={(text) =>
            updateField('permitRecommended', text)
          }
          placeholder="Yes, No or Not Applicable"
        />

        <Field
          label="Additional information required"
          value={values.additionalInfoRequired}
          onChangeText={(text) =>
            updateField('additionalInfoRequired', text)
          }
          placeholder="State any additional information required"
          multiline
        />

        <Field
          label="PER recommended"
          value={values.perRecommended}
          onChangeText={(text) =>
            updateField('perRecommended', text)
          }
          placeholder="Yes, No or Not Applicable"
        />

        <Field
          label="EIA recommended"
          value={values.eiaRecommended}
          onChangeText={(text) =>
            updateField('eiaRecommended', text)
          }
          placeholder="Yes, No or Not Applicable"
        />

        <Field
          label="Permit declined"
          value={values.permitDeclined}
          onChangeText={(text) =>
            updateField('permitDeclined', text)
          }
          placeholder="Yes or No"
        />

        <Field
          label="Reason for permit decline"
          value={values.permitDeclineReason}
          onChangeText={(text) =>
            updateField('permitDeclineReason', text)
          }
          placeholder="Give reasons where applicable"
          multiline
        />
      </>
    )}

    {currentStep === 7 && (
      <>
        <SectionTitle
  number="07"
  title="Review and declaration"
  accentColor={
    activeSectorTheme.highlight
  }
/>

       <View
  style={[
    styles.reviewCard,
    {
      borderColor:
        activeSectorTheme.accentBorder,

      backgroundColor:
        `${activeSectorTheme.accentDark}55`,
    },
  ]}
>
  <Text style={styles.reviewLabel}>FACILITY</Text>
  <Text style={styles.reviewValue}>
    {values.siteName || 'Not entered'}
  </Text>

  <Text style={styles.reviewLabel}>COMPANY</Text>
  <Text style={styles.reviewValue}>
    {values.companyName || 'Not entered'}
  </Text>

  <Text style={styles.reviewLabel}>UNDERTAKING</Text>
  <Text style={styles.reviewValue}>
    {values.undertakingType || 'Not entered'}
  </Text>

  <Text style={styles.reviewLabel}>SUBTYPE</Text>
<Text style={styles.reviewValue}>
  {
    screeningSubtypeOptions.find(
      (item) => item.value === selectedSubtype
    )?.label || 'Not selected'
  }
</Text>

  <Text style={styles.reviewLabel}>LOCATION</Text>
  <Text style={styles.reviewValue}>
    {[values.town, values.district, values.region]
      .filter(Boolean)
      .join(', ') || 'Not entered'}
  </Text>

  <Text style={styles.reviewLabel}>RECOMMENDATION</Text>
  <Text style={styles.reviewValue}>
    {values.recommendations || 'Not entered'}
  </Text>
</View>

{isLeadOfficer && (
<View
  style={[
    styles.collaboratorSection,
    {
      borderColor:
        activeSectorTheme.accentBorder,

      backgroundColor:
        `${activeSectorTheme.accentDark}55`,
    },
  ]}
>
  <View style={styles.collaboratorHeader}>
    <View>
      <Text style={styles.collaboratorTitle}>
        Collaborating officers
      </Text>

      <Text style={styles.collaboratorSubtitle}>
        Add officers who participated in the inspection.
      </Text>
    </View>


  <Pressable
    style={[
  styles.addOfficerButton,
  {
    borderColor:
      `${activeSectorTheme.highlight}66`,

    backgroundColor:
      `${activeSectorTheme.accent}20`,
  },
]}
    onPress={() => {
      setShowCollaboratorModal(true);
      searchOfficers();
    }}
  >
      <Ionicons
        name="person-add-outline"
        size={18}
        color={
  activeSectorTheme.highlight
}
      />

      <Text
  style={[
    styles.addOfficerText,
    {
      color:
        activeSectorTheme.highlight,
    },
  ]}
>
        ADD
      </Text>
    </Pressable>
  </View>

  {collaborators.length === 0 ? (
    <View style={styles.noCollaboratorsCard}>
      <Text style={styles.noCollaboratorsText}>
        No collaborating officers added.
      </Text>
    </View>
  ) : (
    collaborators.map((collaborator) => (
      <View
        key={collaborator.id}
        style={styles.collaboratorCard}
      >
        <View
  style={[
    styles.collaboratorAvatar,
    {
      backgroundColor:
        `${activeSectorTheme.accent}28`,
    },
  ]}
>
          <Ionicons
            name="person-outline"
            size={20}
            color={activeFormHighlight}
          />
        </View>


        <View style={styles.collaboratorInfo}>
          <Text style={styles.collaboratorName}>
            {collaborator.officer_profiles
              ?.full_name ?? 'EPA Officer'}
          </Text>

          <Text style={styles.collaboratorMeta}>
            {[
              collaborator.officer_profiles
                ?.staff_id,
              collaborator.officer_profiles?.office,
            ]
              .filter(Boolean)
              .join(' • ')}
          </Text>

          <Text
  style={[
    styles.collaboratorStatus,
    {
      color:
        activeSectorTheme.highlight,
    },
  ]}
>
  {collaborator.participation_status
    .replace('_', ' ')
    .toUpperCase()}
</Text>
        </View>
{isLeadOfficer && (
        <Pressable
          style={styles.removeCollaboratorButton}
          onPress={() =>
            removeCollaborator(collaborator)
          }
        >
          <Ionicons
            name="close"
            size={18}
            color="#f87171"
          />
        </Pressable>
)}
      </View>
    ))
  )}
</View>
)}


{/* Lead officer declaration */}

{isLeadOfficer ? (
  <SignatureField
    label="Your signature"
    signature={officer1Signature}
    onSelect={() => selectSignature('officer1')}
    onDraw={() => openSignaturePad('officer1')}
    onRemove={() => removeSignature('officer1')}
    accentColor={
  activeSectorTheme.highlight
}
  />
) : (
  <View>
    <Text
  style={[
    styles.declarationStatus,
    { color: activeFormHighlight },
  ]}
>
      {officer1Signature ? '✓ SIGNED' : 'SIGNATURE PENDING'}
    </Text>

    <Text style={styles.declarationMeta}>
      Lead officer signature is read-only.
    </Text>
  </View>
)}

{/* Supporting officers */}
{collaborators
  .filter(
    (collaborator) =>
      collaborator.participation_status !== 'declined'
  )
  .map((collaborator) => {
    const isThisOfficer =
      collaborator.officer_id === currentUserId;

    const maySign =
      isThisOfficer &&
      collaborator.can_sign === true &&
      collaborator.participation_status === 'accepted';

    return (
      <View
        key={`signer-${collaborator.id}`}
        style={styles.declarationCard}
      >
        <Text
  style={[
    styles.declarationRole,
    { color: activeFormHighlight },
  ]}
>
          SUPPORTING OFFICER
        </Text>

        <Text style={styles.declarationName}>
          {collaborator.officer_profiles?.full_name ??
            'EPA Officer'}
        </Text>

        <Text style={styles.declarationMeta}>
          Inspection date: {values.inspectionDate || 'Not set'}
        </Text>

        <Text
  style={[
    styles.declarationStatus,
    { color: activeFormHighlight },
  ]}
>
          {collaborator.signed_at
            ? '✓ SIGNED'
            : collaborator.participation_status === 'invited'
              ? 'INVITATION PENDING'
              : collaborator.participation_status === 'accepted'
                ? 'SIGNATURE PENDING'
                : collaborator.participation_status.toUpperCase()}
        </Text>

        {collaborator.participation_status === 'invited' && (
          <Text style={styles.declarationMeta}>
            Waiting for this officer to accept the invitation.
          </Text>
        )}

        {maySign && !collaborator.signed_at && (
          <SignatureField
            label="Your signature"
            signature={officer2Signature}
            onSelect={() => selectSignature('officer2')}
            onDraw={() => openSignaturePad('officer2')}
            onRemove={() => removeSignature('officer2')}
            accentColor={
  activeSectorTheme.highlight
}
          />
        )}

        {!isThisOfficer &&
          collaborator.participation_status === 'accepted' &&
          !collaborator.signed_at && (
            <Text style={styles.declarationMeta}>
              Waiting for this officer to sign.
            </Text>
          )}

        {collaborator.signed_at && (
          <Text style={styles.declarationMeta}>
            Signature completed by this officer.
          </Text>
        )}
      </View>
    );
  })}
      </>
    )}
  </>
) : isCustomExisting ? null : (
  <>
    <SectionTitle number="01" title="Facility details" />

    <Field
      label="Site or facility name"
      value={values.siteName}
      onChangeText={(text) =>
        updateField('siteName', text)
      }
      placeholder="Enter facility or project name"
    />

    <Field
      label="Operator or proponent"
      value={values.operatorName}
      onChangeText={(text) =>
        updateField('operatorName', text)
      }
      placeholder="Enter operator or company name"
    />

    <View style={styles.row}>
      <View style={styles.halfField}>
        <Field
          label="District"
          value={values.district}
          onChangeText={(text) =>
            updateField('district', text)
          }
          placeholder="District"
        />
      </View>

      <View style={styles.halfField}>
        <Field
          label="Town or community"
          value={values.town}
          onChangeText={(text) =>
            updateField('town', text)
          }
          placeholder="Town"
        />
      </View>
    </View>

    <Field
      label="Contact number"
      value={values.contactNumber}
      onChangeText={(text) =>
        updateField('contactNumber', text)
      }
      placeholder="Enter phone number"
      keyboardType="phone-pad"
    />

    {workflowConfig.isExistingScreening && (
      <Field
        label="Existing operations"
        value={values.existingOperations}
        onChangeText={(text) =>
          updateField('existingOperations', text)
        }
        placeholder="Describe current operations and activities"
        multiline
      />
    )}

    {workflowConfig.isCompliance && (
      <Field
        label="Inspection findings"
        value={values.complianceFindings}
        onChangeText={(text) =>
          updateField('complianceFindings', text)
        }
        placeholder="Record compliance findings"
        multiline
      />
    )}

    {workflowConfig.isEnforcement && (
      <>
        <Field
          label="Previous non-compliance"
          value={values.complianceFindings}
          onChangeText={(text) =>
            updateField('complianceFindings', text)
          }
          placeholder="Describe the earlier non-compliance"
          multiline
        />

        <Field
          label="Corrective action status"
          value={values.correctiveAction}
          onChangeText={(text) =>
            updateField('correctiveAction', text)
          }
          placeholder="State corrective actions and deadlines"
          multiline
        />
      </>
    )}

    {workflowConfig.isComplaint && (
      <>
        <Field
          label="Complaint source"
          value={values.complaintSource}
          onChangeText={(text) =>
            updateField('complaintSource', text)
          }
          placeholder="Community, resident, institution..."
        />

        <Field
          label="Complaint description"
          value={values.complaintDetails}
          onChangeText={(text) =>
            updateField('complaintDetails', text)
          }
          placeholder="Describe the environmental complaint"
          multiline
        />
      </>
    )}

    <Field
      label="Observations"
      value={values.observations}
      onChangeText={(text) =>
        updateField('observations', text)
      }
      placeholder="Enter field observations"
      multiline
    />

    <Field
      label="Recommendations"
      value={values.recommendations}
      onChangeText={(text) =>
        updateField('recommendations', text)
      }
      placeholder="Enter recommendations"
      multiline
    />
  </>
)}

        <View style={styles.footerActions}>
          {(usesStandardScreeningTemplate ||
  isCustomExisting) &&
  currentStep > 1 && (
  <Pressable
    style={({ pressed }) => [
      styles.stepBackButton,
      pressed && styles.buttonPressed,
    ]}
    onPress={goToPreviousStep}
  >
    <Ionicons
      name="arrow-back"
      size={18}
      color="#94a3b8"
    />
  </Pressable>
)}
         <Pressable
  style={({ pressed }) => [
    styles.secondaryButton,

    {
      borderColor:
        activeSectorTheme.accentBorder,
    },

    pressed &&
      styles.buttonPressed,
  ]}
  onPress={saveDraft}
>
  <Ionicons
    name="save-outline"
    size={19}
    color={
      activeSectorTheme.highlight
    }
  />

  <Text
    style={[
      styles.secondaryButtonText,
      {
        color:
          activeSectorTheme.highlight,
      },
    ]}
  >
    Save Draft
  </Text>
</Pressable>

{isCustomExisting && currentStep === totalSteps ? (
  null
) : isFinalSubmissionStep ? (
  isLeadOfficer ? (
    <Pressable
      style={({ pressed }) => [
  styles.primaryButton,
  isHealthcareExisting && {
    backgroundColor:
      activeFormAccent,
  },
  pressed && styles.buttonPressed,
  isSubmitting && {
    opacity: 0.6,
  },
]}
      onPress={handlePrimaryAction}
      disabled={isSubmitting || !canSubmitForReview}
    >
      <Text style={styles.primaryButtonText}>
        {isSubmitting
          ? 'Completing...'
          : 'Complete Field Inspection'}
      </Text>

      <Ionicons
        name="checkmark-circle-outline"
        size={19}
        color="#020617"
      />
    </Pressable>
  ) : canCurrentUserSignAsCollaborator &&
    !currentUserCollaborator?.signed_at ? (
    <Pressable
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.buttonPressed,
      ]}
      onPress={saveDraft}
    >
      <Text
  style={[
    styles.secondaryButtonText,
    isHealthcareExisting && {
      color: activeFormAccent,
    },
  ]}
>
  Save Draft
</Text>

      <Ionicons
        name="save-outline"
        size={19}
        color="#020617"
      />
    </Pressable>
  ) : null
) : (
  <Pressable
  style={({ pressed }) => [
    styles.primaryButton,

    usesStandardScreeningTemplate && {
      backgroundColor:
        activeSectorTheme.accent,
    },

    pressed &&
      styles.buttonPressed,

    isSubmitting && {
      opacity: 0.6,
    },
  ]}
  onPress={handlePrimaryAction}
  disabled={isSubmitting}
>
  <Text
    style={[
      styles.primaryButtonText,

      usesStandardScreeningTemplate && {
        color:
          activeSectorTheme.textOnAccent,
      },
    ]}
  >
    Continue
  </Text>

  <Ionicons
    name="arrow-forward"
    size={19}
    color={
      usesStandardScreeningTemplate
        ? activeSectorTheme.textOnAccent
        : '#020617'
    }
  />
</Pressable>
)}
        </View>
     </ScrollView>

</KeyboardAvoidingView>

{activeDateField && Platform.OS === 'android' && (
  <DateTimePicker
    value={selectedDate}
    mode="date"
    display="default"
    maximumDate={new Date()}
    onChange={handleDateChange}
  />
)}

{activeSectorDateKey && Platform.OS === 'android' && (
  <DateTimePicker
    value={selectedSectorDate}
    mode="date"
    display="default"
    onChange={handleSectorDateChange}
  />
)}

<Modal
  visible={
    activeDateField !== null &&
    Platform.OS === 'ios'
  }
  transparent
  animationType="fade"
  onRequestClose={closeDatePicker}
>
  <View style={styles.dateModalOverlay}>
    <View style={styles.dateModalCard}>
      <View style={styles.dateModalHeader}>
        <Text style={styles.dateModalTitle}>
          Select date
        </Text>

        <Pressable onPress={closeDatePicker}>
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
        style={styles.confirmDateButton}
        onPress={confirmIOSDate}
      >
        <Ionicons
          name="checkmark"
          size={20}
          color="#020617"
        />

        <Text style={styles.confirmDateText}>
          USE THIS DATE
        </Text>
      </Pressable>
    </View>
  </View>
</Modal>

<Modal
  visible={
    activeSectorDateKey !== null &&
    Platform.OS === 'ios'
  }
  transparent
  animationType="fade"
  onRequestClose={closeSectorDatePicker}
>
  <View style={styles.dateModalOverlay}>
    <View style={styles.dateModalCard}>
      <View style={styles.dateModalHeader}>
        <Text style={styles.dateModalTitle}>
          Select date
        </Text>

        <Pressable onPress={closeSectorDatePicker}>
          <Ionicons
            name="close"
            size={24}
            color="#94a3b8"
          />
        </Pressable>
      </View>

      <DateTimePicker
        value={selectedSectorDate}
        mode="date"
        display="spinner"
        onChange={handleSectorDateChange}
        themeVariant="dark"
      />

      <Pressable
        style={styles.confirmDateButton}
        onPress={confirmIOSSectorDate}
      >
        <Ionicons
          name="checkmark"
          size={20}
          color="#020617"
        />

        <Text style={styles.confirmDateText}>
          USE THIS DATE
        </Text>
      </Pressable>
    </View>
  </View>
</Modal>

<Modal
  visible={activeSignatureOfficer !== null}
  animationType="slide"
  presentationStyle="fullScreen"
  onRequestClose={closeSignaturePad}
>
  <View style={styles.signatureModalScreen}>
    <View style={styles.signatureModalHeader}>
      <Pressable
        style={styles.signatureCloseButton}
        onPress={closeSignaturePad}
      >
        <Ionicons
          name="close"
          size={24}
          color="#ffffff"
        />
      </Pressable>

      <View style={styles.signatureModalHeading}>
        <Text style={styles.signatureModalTitle}>
          Draw signature
        </Text>

        <Text style={styles.signatureModalSubtitle}>
  {values.officer1Name || 'Lead officer'}
</Text>
      </View>
    </View>

    <View style={styles.signatureCanvasContainer}>
      <SignatureScreen
        ref={signatureRef}
        onOK={handleDrawnSignature}
        onEmpty={handleEmptySignature}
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
    border: 2px solid #cbd5e1;
    border-radius: 14px;
    background-color: #ffffff;
  }

  .m-signature-pad--body canvas {
    width: 100% !important;
    height: 100% !important;
}

  .m-signature-pad--footer {
    display: none;
  }

  body, html {
    background-color: #07111f;
  }
`}
      />
    </View>
    <View style={styles.signatureModalActions}>
  <Pressable
    style={styles.clearSignatureButton}
    onPress={() =>
      signatureRef.current?.clearSignature()
    }
  >
    <Ionicons
      name="trash-outline"
      size={19}
      color="#f87171"
    />

    <Text style={styles.clearSignatureText}>
      CLEAR
    </Text>
  </Pressable>

  <Pressable
    style={styles.saveSignatureButton}
    onPress={() =>
      signatureRef.current?.readSignature()
    }
  >
    <Ionicons
      name="checkmark"
      size={21}
      color="#020617"
    />

    <Text style={styles.saveSignatureText}>
      SAVE SIGNATURE
    </Text>
  </Pressable>
</View>
  </View>
</Modal>


<Modal
  visible={showCollaboratorModal}
  animationType="slide"
  presentationStyle="pageSheet"
  onRequestClose={() =>
    setShowCollaboratorModal(false)
  }
>
  <View style={styles.officerModalScreen}>
    <View style={styles.officerModalHeader}>
      <View>
        <Text style={styles.officerModalTitle}>
          Add collaborating officer
        </Text>

        <Text style={styles.officerModalSubtitle}>
          Search by name, email or staff ID.
        </Text>
      </View>

      <Pressable
        style={styles.officerModalClose}
        onPress={() =>
          setShowCollaboratorModal(false)
        }
      >
        <Ionicons
          name="close"
          size={22}
          color="#ffffff"
        />
      </Pressable>
    </View>

    <View style={styles.officerSearchContainer}>
      <Ionicons
        name="search-outline"
        size={20}
        color="#64748b"
      />

      <TextInput
        style={styles.officerSearchInput}
        value={officerSearch}
        onChangeText={setOfficerSearch}
        placeholder="Search officers..."
        placeholderTextColor="#475569"
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={searchOfficers}
      />

      <Pressable
        style={styles.officerSearchButton}
        onPress={searchOfficers}
      >
        <Text style={styles.officerSearchButtonText}>
          SEARCH
        </Text>
      </Pressable>
    </View>

    <ScrollView
      contentContainerStyle={styles.officerResults}
      showsVerticalScrollIndicator={false}
    >
      {loadingOfficers ? (
        <ActivityIndicator
          size="large"
          color="#34d399"
        />
      ) : officerResults.length === 0 ? (
        <Text style={styles.noOfficerResults}>
          No officers found.
        </Text>
      ) : (
        officerResults.map((officer) => (


          <Pressable
            key={officer.id}
            style={({ pressed }) => [
              styles.officerResultCard,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => addCollaborator(officer)}
            disabled={
              addingCollaboratorId === officer.id
            }
          >
            <View style={styles.officerResultIcon}>
              <Ionicons
                name="person-outline"
                size={21}
                color="#22d3ee"
              />
            </View>

            <View style={styles.officerResultInfo}>
              <Text style={styles.officerResultName}>
                {officer.full_name}
              </Text>

              <Text style={styles.officerResultEmail}>
                {officer.email}
              </Text>

              <Text style={styles.officerResultMeta}>
                {[officer.staff_id, officer.office]
                  .filter(Boolean)
                  .join(' • ')}
              </Text>
            </View>

            {addingCollaboratorId === officer.id ? (
              <ActivityIndicator
                size="small"
                color="#34d399"
              />
            ) : (
              <Ionicons
                name="add-circle-outline"
                size={24}
                color="#34d399"
              />
            )}
          </Pressable>
        ))
      )}
    </ScrollView>
  </View>
</Modal>
    </>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'phone-pad';
};

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = 'default',
}: FieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <TextInput
        style={[styles.input, multiline && styles.multilineInput]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#475569"
        multiline={multiline}
        keyboardType={keyboardType}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );
}

function SectionTitle({
  number,
  title,
  accentColor = '#34d399',
}: {
  number: string;
  title: string;
  accentColor?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text
        style={[
          styles.sectionNumber,
          {
            color: accentColor,
          },
        ]}
      >
        {number}
      </Text>

      <Text style={styles.sectionTitle}>
        {title}
      </Text>

      <View
        style={[
          styles.sectionLine,
          {
            backgroundColor:
              `${accentColor}40`,
          },
        ]}
      />
    </View>
  );
}

function ConsultationFields({
  number,
  values,
  updateField,
  accentColor = '#34d399',
}: {
  number: 1 | 2 | 3;
  values: FormValues;
  updateField: (
    field: keyof FormValues,
    value: string
  ) => void;
  accentColor?: string;
}) {
  const nameField = `consultName${number}` as keyof FormValues;
  const contactField = `consultContact${number}` as keyof FormValues;
  const locationField = `consultLocation${number}` as keyof FormValues;
  const commentField = `consultComment${number}` as keyof FormValues;

  return (
    <View style={styles.consultationCard}>
      <Text
  style={[
    styles.consultationTitle,
    {
      color: accentColor,
    },
  ]}
>
  Person consulted {number}
</Text>

      <Field
        label="Name"
        value={values[nameField]}
        onChangeText={(text) =>
          updateField(nameField, text)
        }
        placeholder="Enter name"
      />

      <Field
        label="Contact"
        value={values[contactField]}
        onChangeText={(text) =>
          updateField(contactField, text)
        }
        placeholder="Enter contact number"
        keyboardType="phone-pad"
      />

      <Field
        label="Location relative to project site"
        value={values[locationField]}
        onChangeText={(text) =>
          updateField(locationField, text)
        }
        placeholder="Describe the person’s location"
      />

      <Field
        label="Comments"
        value={values[commentField]}
        onChangeText={(text) =>
          updateField(commentField, text)
        }
        placeholder="Record the person’s views"
        multiline
      />
    </View>
  );
}

function CalendarField({
  label,
  value,
  onPress,
  accentColor = '#34d399',
}: {
  label: string;
  value: string;
  onPress: () => void;
  accentColor?: string;
}) {
  const displayValue = value
    ? value.includes('T')
      ? value.split('T')[0]
      : value
    : '';

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>
        {label}
      </Text>

      <Pressable
        style={({ pressed }) => [
          styles.dateInput,

          {
            borderColor:
              `${accentColor}55`,
          },

          pressed &&
            styles.buttonPressed,
        ]}
        onPress={onPress}
      >
        <Text
          style={[
            styles.dateInputText,
            !displayValue &&
              styles.datePlaceholder,
          ]}
        >
          {displayValue ||
            'Select date'}
        </Text>

        <Ionicons
          name="calendar-outline"
          size={21}
          color={accentColor}
        />
      </Pressable>
    </View>
  );
}



function SignatureField({
  label,
  signature,
  onSelect,
  onDraw,
  onRemove,
  accentColor = '#22d3ee',
}: {
  label: string;
  signature: OfficerSignature | null;
  onSelect: () => void;
  onDraw: () => void;
  onRemove: () => void;
  accentColor?: string;
}) {
  return (
    <View style={styles.signatureField}>
      <View style={styles.signatureHeader}>
        <View>
          <Text style={styles.fieldLabel}>{label}</Text>

          <Text style={styles.signatureStatus}>
            {signature
              ? 'Signature selected'
              : 'No signature added'}
          </Text>
        </View>

        {signature && (
          <Pressable
            style={styles.removeSignatureButton}
            onPress={onRemove}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color="#f87171"
            />
          </Pressable>
        )}
      </View>

      {signature && (
        <View style={styles.signaturePreviewContainer}>
          <Image
            source={{ uri: signature.uri }}
            style={styles.signaturePreview}
            resizeMode="contain"
          />
        </View>
      )}

      <View style={styles.signatureActions}>
        <Pressable
  style={[
    styles.signatureActionButton,
    {
      borderColor: `${accentColor}45`,
      backgroundColor: `${accentColor}0D`,
    },
  ]}
  onPress={onSelect}
>
  <Ionicons
    name="images-outline"
    size={18}
    color={accentColor}
  />

  <Text
    style={[
      styles.selectSignatureText,
      { color: accentColor },
    ]}
  >
    SELECT SIGNATURE
  </Text>
</Pressable>

        <Pressable
  style={[
    styles.signatureActionButton,
    {
      borderColor: `${accentColor}45`,
      backgroundColor: `${accentColor}0D`,
    },
  ]}
  onPress={onDraw}
>
  <Ionicons
    name="pencil-outline"
    size={18}
    color={accentColor}
  />

  <Text
    style={[
      styles.drawSignatureText,
      { color: accentColor },
    ]}
  >
    DRAW NEW
  </Text>
</Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  content: {
    paddingTop: 58,
    paddingHorizontal: 22,
    paddingBottom: 180,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 26,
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
  },
  draftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 30,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
  },
  draftDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34d399',
    marginRight: 7,
  },
  draftText: {
    color: '#34d399',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  kicker: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.1,
  },
  title: {
    color: '#ffffff',
    fontSize: 31,
    fontWeight: '900',
    lineHeight: 38,
    marginTop: 10,
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 30,
  },
  sectorSelectorCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
    backgroundColor: '#071724',
    padding: 16,
    marginBottom: 24,
  },
  sectorSelectorLabel: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
  sectorSelectorHelp: {
    color: '#94a3b8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 12,
  },
  sectorChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectorChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#1e293b',
    backgroundColor: '#020617',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  sectorChipSelected: {
    borderColor: '#34d399',
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
  },
  sectorChipText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '800',
  },
  sectorChipTextSelected: {
    color: '#34d399',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 18,
  },
  sectionNumber: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginRight: 10,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#172033',
    marginLeft: 12,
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
    borderColor: '#1e293b',
    backgroundColor: '#07111f',
    color: '#ffffff',
    fontSize: 14,
    paddingHorizontal: 15,
  },
  multilineInput: {
    minHeight: 118,
    paddingTop: 15,
    paddingBottom: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  locationCard: {
    minHeight: 86,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.25)',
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
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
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
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
  },
  captureText: {
    color: '#34d399',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  secondaryButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    backgroundColor: '#07111f',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#34d399',
    fontSize: 13,
    fontWeight: '900',
  },
  primaryButton: {
    flex: 1,
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: '#34d399',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '900',
  },
  buttonPressed: {
    opacity: 0.72,
  },

  progressCard: {
  borderRadius: 20,
  borderWidth: 1,
  borderColor: 'rgba(52, 211, 153, 0.25)',
  backgroundColor: '#071724',
  padding: 16,
  marginBottom: 26,
},
progressTopRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 14,
},
progressLabel: {
  color: '#34d399',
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
progressPercent: {
  color: '#94a3b8',
  fontSize: 13,
  fontWeight: '800',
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
  backgroundColor: '#34d399',
},
consultationCard: {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  padding: 16,
  marginBottom: 18,
},
consultationTitle: {
  color: '#22d3ee',
  fontSize: 13,
  fontWeight: '900',
  marginBottom: 16,
},
reviewCard: {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(52, 211, 153, 0.25)',
  backgroundColor: '#071724',
  padding: 18,
  marginBottom: 20,
},
reviewLabel: {
  color: '#64748b',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 1.4,
  marginTop: 13,
},
reviewValue: {
  color: '#ffffff',
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '700',
  marginTop: 4,
},
stepBackButton: {
  width: 56,
  minHeight: 56,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  alignItems: 'center',
  justifyContent: 'center',
},

photoSection: {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.25)',
  backgroundColor: '#07111f',
  padding: 16,
  marginBottom: 18,
},
photoHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},
photoTitle: {
  color: '#ffffff',
  fontSize: 14,
  fontWeight: '900',
},
photoSubtitle: {
  color: '#64748b',
  fontSize: 11,
  marginTop: 4,
},
photoActions: {
  flexDirection: 'row',
  gap: 10,
  marginTop: 16,
},
photoActionButton: {
  flex: 1,
  minHeight: 48,
  borderRadius: 15,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.3)',
  backgroundColor: 'rgba(34, 211, 238, 0.08)',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
},
photoActionText: {
  color: '#22d3ee',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 0.8,
},
photoList: {
  paddingTop: 16,
  gap: 10,
},
photoPreviewContainer: {
  width: 110,
  height: 110,
  borderRadius: 17,
  overflow: 'hidden',
  position: 'relative',
  backgroundColor: '#0f172a',
},
photoPreview: {
  width: '100%',
  height: '100%',
},
removePhotoButton: {
  position: 'absolute',
  top: 7,
  right: 7,
  width: 28,
  height: 28,
  borderRadius: 14,
  backgroundColor: 'rgba(2, 6, 23, 0.8)',
  alignItems: 'center',
  justifyContent: 'center',
},

dateInput: {
  minHeight: 54,
  borderRadius: 17,
  borderWidth: 1,
  borderColor: '#1e293b',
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
datePlaceholder: {
  color: '#475569',
},
dateModalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(2, 6, 23, 0.78)',
  justifyContent: 'flex-end',
},
dateModalCard: {
  borderTopLeftRadius: 28,
  borderTopRightRadius: 28,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  padding: 22,
  paddingBottom: 36,
},
dateModalHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 8,
},
dateModalTitle: {
  color: '#ffffff',
  fontSize: 18,
  fontWeight: '900',
},
confirmDateButton: {
  minHeight: 54,
  borderRadius: 17,
  backgroundColor: '#34d399',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  marginTop: 10,
},
confirmDateText: {
  color: '#020617',
  fontSize: 12,
  fontWeight: '900',
  letterSpacing: 0.8,
},

signatureField: {
  borderRadius: 20,
  borderWidth: 1,
  borderColor: 'rgba(52, 211, 153, 0.28)',
  backgroundColor: '#07111f',
  padding: 16,
  marginBottom: 18,
},
signatureHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},
signatureStatus: {
  color: '#64748b',
  fontSize: 11,
  marginTop: 3,
},
removeSignatureButton: {
  width: 40,
  height: 40,
  borderRadius: 13,
  backgroundColor: 'rgba(248, 113, 113, 0.1)',
  alignItems: 'center',
  justifyContent: 'center',
},
addSignatureButton: {
  minHeight: 58,
  borderRadius: 16,
  borderWidth: 1,
  borderStyle: 'dashed',
  borderColor: 'rgba(52, 211, 153, 0.45)',
  backgroundColor: 'rgba(52, 211, 153, 0.06)',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 9,
  marginTop: 14,
},
addSignatureText: {
  color: '#34d399',
  fontSize: 11,
  fontWeight: '900',
  letterSpacing: 0.8,
},
signaturePreviewContainer: {
  borderRadius: 16,
  overflow: 'hidden',
  backgroundColor: '#ffffff',
  marginTop: 14,
},
signaturePreview: {
  width: '100%',
  height: 150,
},

signatureActions: {
  flexDirection: 'row',
  gap: 10,
  marginTop: 14,
},
signatureActionButton: {
  flex: 1,
  minHeight: 50,
  borderRadius: 15,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#071724',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
},
selectSignatureText: {
  color: '#22d3ee',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 0.6,
},
drawSignatureText: {
  color: '#34d399',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 0.6,
},

replaceSignatureButton: {
  minHeight: 45,
  backgroundColor: '#071724',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
},
replaceSignatureText: {
  color: '#34d399',
  fontSize: 10,
  fontWeight: '900',
  letterSpacing: 0.8,
},
signatureModalScreen: {
  flex: 1,
  backgroundColor: '#020617',
  paddingTop: 58,
  paddingHorizontal: 20,
  paddingBottom: 28,
},
signatureModalHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 20,
},
signatureCloseButton: {
  width: 46,
  height: 46,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  alignItems: 'center',
  justifyContent: 'center',
},
signatureModalHeading: {
  marginLeft: 14,
},
signatureModalTitle: {
  color: '#ffffff',
  fontSize: 21,
  fontWeight: '900',
},
signatureModalSubtitle: {
  color: '#34d399',
  fontSize: 11,
  fontWeight: '800',
  marginTop: 3,
},
signatureCanvasContainer: {
  flex: 1,
  borderRadius: 22,
  overflow: 'hidden',
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  padding: 12,
},

signatureModalActions: {
  flexDirection: 'row',
  gap: 12,
  marginTop: 16,
},
clearSignatureButton: {
  flex: 1,
  minHeight: 56,
  borderRadius: 17,
  borderWidth: 1,
  borderColor: 'rgba(248, 113, 113, 0.35)',
  backgroundColor: 'rgba(248, 113, 113, 0.08)',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
},
clearSignatureText: {
  color: '#f87171',
  fontSize: 11,
  fontWeight: '900',
  letterSpacing: 0.8,
},
saveSignatureButton: {
  flex: 2,
  minHeight: 56,
  borderRadius: 17,
  backgroundColor: '#34d399',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
},
saveSignatureText: {
  color: '#020617',
  fontSize: 11,
  fontWeight: '900',
  letterSpacing: 0.7,
},

collaboratorSection: {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.25)',
  backgroundColor: '#07111f',
  padding: 16,
  marginBottom: 20,
},
collaboratorHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},
collaboratorTitle: {
  color: '#ffffff',
  fontSize: 15,
  fontWeight: '900',
},
collaboratorSubtitle: {
  color: '#64748b',
  fontSize: 11,
  marginTop: 4,
},
addOfficerButton: {
  minHeight: 40,
  borderRadius: 13,
  borderWidth: 1,
  borderColor: 'rgba(52, 211, 153, 0.35)',
  backgroundColor: 'rgba(52, 211, 153, 0.08)',
  paddingHorizontal: 12,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
},
addOfficerText: {
  color: '#34d399',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 0.8,
},
noCollaboratorsCard: {
  minHeight: 70,
  borderRadius: 15,
  backgroundColor: '#071724',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 14,
},
noCollaboratorsText: {
  color: '#64748b',
  fontSize: 11,
},
collaboratorCard: {
  borderRadius: 17,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#071724',
  padding: 13,
  marginTop: 12,
  flexDirection: 'row',
  alignItems: 'center',
},
collaboratorAvatar: {
  width: 42,
  height: 42,
  borderRadius: 14,
  backgroundColor: 'rgba(34, 211, 238, 0.1)',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 11,
},
collaboratorInfo: {
  flex: 1,
},
collaboratorName: {
  color: '#ffffff',
  fontSize: 13,
  fontWeight: '900',
},
collaboratorMeta: {
  color: '#64748b',
  fontSize: 10,
  marginTop: 4,
},
collaboratorStatus: {
  color: '#22d3ee',
  fontSize: 9,
  fontWeight: '900',
  marginTop: 6,
},
removeCollaboratorButton: {
  width: 36,
  height: 36,
  borderRadius: 12,
  backgroundColor: 'rgba(248, 113, 113, 0.08)',
  alignItems: 'center',
  justifyContent: 'center',
},
officerModalScreen: {
  flex: 1,
  backgroundColor: '#020617',
  paddingTop: 28,
  paddingHorizontal: 20,
},
officerModalHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 20,
},
officerModalTitle: {
  color: '#ffffff',
  fontSize: 21,
  fontWeight: '900',
},
officerModalSubtitle: {
  color: '#94a3b8',
  fontSize: 12,
  marginTop: 4,
},
officerModalClose: {
  width: 42,
  height: 42,
  borderRadius: 14,
  backgroundColor: '#07111f',
  borderWidth: 1,
  borderColor: '#1e293b',
  alignItems: 'center',
  justifyContent: 'center',
},
officerSearchContainer: {
  minHeight: 56,
  borderRadius: 17,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  paddingHorizontal: 14,
  flexDirection: 'row',
  alignItems: 'center',
},
officerSearchInput: {
  flex: 1,
  color: '#ffffff',
  fontSize: 14,
  paddingHorizontal: 10,
},
officerSearchButton: {
  borderRadius: 11,
  backgroundColor: 'rgba(52, 211, 153, 0.12)',
  paddingHorizontal: 11,
  paddingVertical: 8,
},
officerSearchButtonText: {
  color: '#34d399',
  fontSize: 9,
  fontWeight: '900',
},
officerResults: {
  paddingTop: 18,
  paddingBottom: 40,
},
noOfficerResults: {
  color: '#64748b',
  textAlign: 'center',
  marginTop: 40,
},
officerResultCard: {
  borderRadius: 18,
  borderWidth: 1,
  borderColor: '#1e293b',
  backgroundColor: '#07111f',
  padding: 14,
  marginBottom: 12,
  flexDirection: 'row',
  alignItems: 'center',
},
officerResultIcon: {
  width: 46,
  height: 46,
  borderRadius: 15,
  backgroundColor: 'rgba(34, 211, 238, 0.1)',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 12,
},
officerResultInfo: {
  flex: 1,
},
officerResultName: {
  color: '#ffffff',
  fontSize: 14,
  fontWeight: '900',
},
officerResultEmail: {
  color: '#94a3b8',
  fontSize: 11,
  marginTop: 4,
},
officerResultMeta: {
  color: '#64748b',
  fontSize: 10,
  marginTop: 5,
},

declarationCard: {
  width: '100%',
  padding: 20,
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(52, 211, 153, 0.35)',
  backgroundColor: '#071827',
  marginTop: 16,
  gap: 10,
},

declarationRole: {
  fontSize: 12,
  fontWeight: '800',
  letterSpacing: 1.2,
  color: '#22d3ee',
},

declarationName: {
  fontSize: 20,
  fontWeight: '700',
  color: '#ffffff',
},

declarationMeta: {
  fontSize: 14,
  color: '#7f8fa6',
},

declarationStatus: {
  marginTop: 4,
  fontSize: 13,
  fontWeight: '700',
  color: '#22d3ee',
},

healthcareTeamSection: {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.28)',
  backgroundColor: '#071724',
  padding: 16,
  marginTop: 22,
  marginBottom: 18,
},

healthcareSignatureSection: {
  borderRadius: 22,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.28)',
  backgroundColor: '#071724',
  padding: 16,
  marginBottom: 20,
},

healthcareSectionKicker: {
  color: '#22d3ee',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 1.5,
},

healthcareSectionTitle: {
  color: '#ffffff',
  fontSize: 16,
  fontWeight: '900',
  marginTop: 5,
},

healthcareAddOfficerButton: {
  minHeight: 42,
  borderRadius: 13,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.40)',
  backgroundColor: 'rgba(34, 211, 238, 0.08)',
  paddingHorizontal: 13,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
},

healthcareAddOfficerText: {
  color: '#22d3ee',
  fontSize: 9,
  fontWeight: '900',
  letterSpacing: 0.8,
},

healthcareNotice: {
  borderRadius: 16,
  borderWidth: 1,
  borderColor: 'rgba(34, 211, 238, 0.22)',
  backgroundColor: 'rgba(34, 211, 238, 0.06)',
  padding: 14,
  marginTop: 16,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
},

healthcareNoticeText: {
  flex: 1,
  color: '#94a3b8',
  fontSize: 11,
  lineHeight: 17,
},

healthcareOfficerCard: {
  borderRadius: 17,
  borderWidth: 1,
  borderColor: '#164e63',
  backgroundColor: '#07111f',
  padding: 13,
  marginTop: 13,
  flexDirection: 'row',
  alignItems: 'center',
},

healthcareOfficerIcon: {
  width: 44,
  height: 44,
  borderRadius: 14,
  backgroundColor: 'rgba(34, 211, 238, 0.10)',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 11,
},

healthcareOfficerRole: {
  color: '#22d3ee',
  fontSize: 8,
  fontWeight: '900',
  letterSpacing: 1.1,
},

healthcareOfficerName: {
  color: '#ffffff',
  fontSize: 13,
  fontWeight: '900',
  marginTop: 4,
},

healthcareLeadBadge: {
  color: '#020617',
  backgroundColor: '#22d3ee',
  borderRadius: 999,
  paddingHorizontal: 10,
  paddingVertical: 5,
  fontSize: 8,
  fontWeight: '900',
  overflow: 'hidden',
},

});
