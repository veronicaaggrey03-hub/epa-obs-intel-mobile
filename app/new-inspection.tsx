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
import { submitInspectionForReview } from '../utils/inspectionRepository';
import { supabase } from '../utils/supabase';

type InspectionPhoto = {
  id: string;
  uri: string;
  fileName: string;
  mimeType: string;
};

type UploadedInspectionPhoto = {
  path: string;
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

const SCREENING_SECTOR_OPTIONS = Object.freeze([
  { label: 'Agrochemical / Pesticides', value: 'agrochemical' },
  { label: 'Healthcare Facility', value: 'health' },
  { label: 'LPG Station', value: 'lpg' },
  { label: 'Telecom Mast', value: 'mast' },
  { label: 'Fuel Service Station', value: 'fuel_station' },
  { label: 'Car Washing Bay', value: 'car_washing' },
  { label: 'Hospitality', value: 'hospitality' },
  { label: 'Infrastructure', value: 'infrastructure' },
  { label: 'Manufacturing', value: 'manufacturing' },
  { label: 'Pure Water', value: 'pure_water' },
  { label: 'Wood Processing', value: 'wood_processing' },
  { label: 'Bakery / Food Processing', value: 'food_processing' },
  { label: 'Gold Buying and Trading', value: 'gold_buying' },
  { label: 'Mining Support Services', value: 'mining_support' },
  { label: 'Actual Mining', value: 'actual_mining' },
]);

function inferSectorFromRoute(
  categoryName?: string,
  inspectionTypeName?: string
) {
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

  const [values, setValues] = useState<FormValues>(initialValues);
  const [selectedSector, setSelectedSector] = useState(() =>
    inferSectorFromRoute(categoryName, inspectionTypeName)
  );
  const [activeDraftId, setActiveDraftId] = useState<string | null>(
  draftId ?? null
);


const [currentStep, setCurrentStep] = useState(1);

const workflow = inspectionTypeName ?? 'Inspection';

const totalSteps =
  workflow === 'New Undertaking Screening'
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

  const [latitude, setLatitude] = useState<number | null>(null);
const [longitude, setLongitude] = useState<number | null>(null);
const [capturingLocation, setCapturingLocation] = useState(false);
const [inspectionPhotos, setInspectionPhotos] = useState<
  InspectionPhoto[]
>([]);

const [isSubmitting, setIsSubmitting] = useState(false);
const [activeDateField, setActiveDateField] =
  useState<DateFieldName | null>(null);

const [selectedDate, setSelectedDate] = useState(new Date());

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

const [loadingOfficers, setLoadingOfficers] =
  useState(false);

const [addingCollaboratorId, setAddingCollaboratorId] =
  useState<string | null>(null);

  

useEffect(() => {
  if (activeDraftId) {
    loadDraft();
  }
}, [activeDraftId]);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function loadDraft() {
  try {
    const { data, error } = await supabase
      .from('inspections')
      .select(`
        inspection_id,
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

    const workflowData = data.workflow_data ?? {};
    setSelectedSector(
      String(
        workflowData.sector ||
          data.sector ||
          inferSectorFromRoute(categoryName, data.inspection_type)
      )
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

if (data.photos) {
  try {
    const storedPhotos = JSON.parse(
      data.photos
    ) as UploadedInspectionPhoto[];

    const restoredPhotos: InspectionPhoto[] =
      storedPhotos.map((storedPhoto) => {
        const { data: publicUrlData } = supabase.storage
          .from('inspection_photos')
          .getPublicUrl(storedPhoto.path);

        return {
          id: storedPhoto.path,
          uri: publicUrlData.publicUrl,
          fileName: storedPhoto.fileName,
          mimeType: storedPhoto.mimeType,
        };
      });

    setInspectionPhotos(restoredPhotos);
  } catch (photoError) {
    console.error(
      'Could not restore photos:',
      photoError
    );
    setInspectionPhotos([]);
  }
} else {
  setInspectionPhotos([]);
}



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
  if (workflowConfig.isNewScreening && currentStep < totalSteps) {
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

async function chooseInspectionPhotos() {
  try {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Photo permission required',
        'Please allow photo access to select inspection evidence.'
      );
      return;
    }

  const result =
  await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: false,
    quality: 0.7,
  });

    if (result.canceled) {
      return;
    }

    const asset = result.assets[0];

const selectedPhoto: InspectionPhoto = {
  id: `${Date.now()}-${Math.random()}`,
  uri: asset.uri,
  fileName:
    asset.fileName ??
    `inspection-${Date.now()}.jpg`,
  mimeType: asset.mimeType ?? 'image/jpeg',
};

setInspectionPhotos((current) => [
  ...current,
  selectedPhoto,
]);
  } catch (error) {
    console.error('Photo selection error:', error);

    Alert.alert(
      'Could not select photos',
      error instanceof Error
        ? error.message
        : 'An unexpected error occurred.'
    );
  }
}

function removeInspectionPhoto(photoId: string) {
  setInspectionPhotos((current) =>
    current.filter((photo) => photo.id !== photoId)
  );
}

async function uploadInspectionPhotos(
  inspectionId: string
): Promise<UploadedInspectionPhoto[]> {
  const uploadedPhotos: UploadedInspectionPhoto[] = [];

  for (const photo of inspectionPhotos) {
    // Do not upload a photo again if it already came from Supabase.
    if (
      photo.uri.startsWith('http://') ||
      photo.uri.startsWith('https://')
    ) {
      uploadedPhotos.push({
        path: photo.id,
        fileName: photo.fileName,
        mimeType: photo.mimeType,
      });
      continue;
    }

    const extension =
      photo.fileName.split('.').pop()?.toLowerCase() || 'jpg';

    const storagePath =
      `${inspectionId}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

    const file = new File(photo.uri);
    const fileData = await file.arrayBuffer();

    const { error } = await supabase.storage
      .from('inspection_photos')
      .upload(storagePath, fileData, {
        contentType: photo.mimeType,
        upsert: false,
      });

    if (error) {
      throw error;
    }

    uploadedPhotos.push({
      path: storagePath,
      fileName: photo.fileName,
      mimeType: photo.mimeType,
    });
  }

  return uploadedPhotos;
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



function clearOfficerSignature(officer: SignatureOfficer) {
  Alert.alert(
    'Remove signature?',
    'The saved signature preview will be removed.',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          if (officer === 'officer1') {
            setOfficer1Signature(null);
          } else {
            setOfficer2Signature(null);
          }
        },
      },
    ]
  );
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

  const storagePath =
    `${inspectionId}/signatures/` +
    `${officer}-${Date.now()}.${extension}`;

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
      upsert: false,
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
  try {
    if (
      (workflowConfig.isNewScreening || workflowConfig.isExistingScreening) &&
      !selectedSector
    ) {
      Alert.alert(
        'Select sector',
        'Choose the undertaking sector so the desktop portal opens the correct EPA screening form.'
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

    const draftPayload = {
      category_id: categoryId ?? null,
      inspection_type_id: inspectionTypeId ?? null,
      inspection_type: inspectionTypeName ?? null,
      sector: selectedSector || null,
      site_name: values.siteName.trim() || null,
      operator_name: values.operatorName.trim() || null,
      district: values.district.trim() || null,
      town: values.town.trim() || null,
      contact_number: values.contactNumber.trim() || null,
      gps_latitude: latitude,
gps_longitude: longitude,
      status: 'draft',
      user_id: user.id,
      officer_id: user.id,
      notes: values.observations.trim() || null,
      recommendations: values.recommendations.trim() || null,
      workflow_data: {
  sector: selectedSector,
  form_type:
    workflow === 'New Undertaking Screening'
      ? 'new_undertaking_screening'
      : workflow === 'Existing Undertaking Screening'
        ? 'existing_undertaking_screening'
        : '',
  inspection_type: inspectionTypeName ?? null,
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
  officer2Name: values.officer2Name,
  officer2Date: values.officer2Date,

  existingOperations: values.existingOperations,
  complianceFindings: values.complianceFindings,
  correctiveAction: values.correctiveAction,
  complaintSource: values.complaintSource,
  complaintDetails: values.complaintDetails,
},
      updated_at: new Date().toISOString(),
    };

   let savedInspectionId = activeDraftId;
let saveError = null;

if (activeDraftId) {
  const { error } = await supabase
    .from('inspections')
    .update(draftPayload)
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
  }
}

if (saveError) {
  throw saveError;
}



if (
  savedInspectionId &&
  inspectionPhotos.length > 0
) {
  const uploadedPhotos =
    await uploadInspectionPhotos(savedInspectionId);

  const { error: photoSaveError } = await supabase
    .from('inspections')
    .update({
      photos: JSON.stringify(uploadedPhotos),
      updated_at: new Date().toISOString(),
    })
    .eq('inspection_id', savedInspectionId);

  if (photoSaveError) {
    throw photoSaveError;
  }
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

if (uploadedOfficer1Signature) {
  const { data: publicUrlData } = supabase.storage
    .from('inspection_photos')
    .getPublicUrl(uploadedOfficer1Signature.storagePath);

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

  setOfficer2Signature({
    uri: publicUrlData.publicUrl,
    fileName: uploadedOfficer2Signature.fileName,
    mimeType: uploadedOfficer2Signature.mimeType,
    storagePath: uploadedOfficer2Signature.storagePath,
  });
}

    Alert.alert(
      'Draft saved',
      activeDraftId
        ? 'Your inspection draft has been updated successfully.'
        : 'Your inspection draft has been saved successfully.'
    );
  } catch (error) {
    console.error('Error saving inspection draft:', error);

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
    (workflowConfig.isNewScreening || workflowConfig.isExistingScreening) &&
    !selectedSector
  ) {
    Alert.alert(
      'Select sector',
      'Choose the undertaking sector before submitting this screening.'
    );
    return;
  }

  if (!activeDraftId) {
    Alert.alert(
      'Save required',
      'Please save the inspection as a draft before submitting.'
    );
    return;
  }

  try {
    setIsSubmitting(true);

    const result = await submitInspectionForReview(activeDraftId);

    Alert.alert(
      'Inspection submitted',
      `The inspection has been submitted for supervisor review.\n\nInspection Code: ${result.inspection_code || 'Pending'}`,
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]
    );
  } catch (error) {
    console.error('Submission error:', error);

    Alert.alert(
      'Submission failed',
      error instanceof Error
        ? error.message
        : 'Unable to submit inspection.'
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

{(workflowConfig.isNewScreening || workflowConfig.isExistingScreening) && (
  <View style={styles.sectorSelectorCard}>
    <Text style={styles.sectorSelectorLabel}>
      Undertaking sector
    </Text>
    <Text style={styles.sectorSelectorHelp}>
      This links the mobile screening to the exact desktop sector form and permit library.
    </Text>
    <View style={styles.sectorChipGrid}>
      {SCREENING_SECTOR_OPTIONS.map((sector) => {
        const isSelected = selectedSector === sector.value;
        return (
          <Pressable
            key={sector.value}
            onPress={() => setSelectedSector(sector.value)}
            style={[
              styles.sectorChip,
              isSelected && styles.sectorChipSelected,
            ]}
          >
            <Text
              style={[
                styles.sectorChipText,
                isSelected && styles.sectorChipTextSelected,
              ]}
            >
              {sector.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
)}

{workflowConfig.isNewScreening && (
  <View style={styles.progressCard}>
    <View style={styles.progressTopRow}>
      <View>
        <Text style={styles.progressLabel}>
          STEP {currentStep} OF {totalSteps}
        </Text>

        <Text style={styles.progressTitle}>
          {currentStepTitle}
        </Text>
      </View>

      <Text style={styles.progressPercent}>
        {Math.round((currentStep / totalSteps) * 100)}%
      </Text>
    </View>

    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          {
            width: `${(currentStep / totalSteps) * 100}%`,
          },
        ]}
      />
    </View>
  </View>
)}

       {workflowConfig.isNewScreening ? (
  <>
    {currentStep === 1 && (
      <>
        <SectionTitle number="01" title="Basic inspection details" />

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
  onPress={() => openDatePicker('receiptDate')}
/>
          </View>

          <View style={styles.halfField}>
           <CalendarField
  label="Inspection date"
  value={values.inspectionDate}
  onPress={() => openDatePicker('inspectionDate')}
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
        <SectionTitle number="02" title="Proposed undertaking" />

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
        <SectionTitle number="03" title="Site information" />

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

 <View style={styles.locationCard}>
  <View style={styles.locationIcon}>
    <Ionicons
      name="location-outline"
      size={24}
      color="#34d399"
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
      capturingLocation && { opacity: 0.6 },
    ]}
    onPress={captureLocation}
    disabled={capturingLocation}
  >
    <Text style={styles.captureText}>
      {capturingLocation ? 'CAPTURING...' : 'CAPTURE'}
    </Text>
  </Pressable>
</View>

<View style={styles.photoSection}>
  <View style={styles.photoHeader}>
    <View>
      <Text style={styles.photoTitle}>
        Photo evidence
      </Text>

      <Text style={styles.photoSubtitle}>
        {inspectionPhotos.length} photo
        {inspectionPhotos.length === 1 ? '' : 's'} added
      </Text>
    </View>

    <Ionicons
      name="images-outline"
      size={24}
      color="#22d3ee"
    />
  </View>

  <View style={styles.photoActions}>
    <Pressable
      style={styles.photoActionButton}
      onPress={chooseInspectionPhotos}
    >
      <Ionicons
        name="images-outline"
        size={19}
        color="#22d3ee"
      />

      <Text style={styles.photoActionText}>
        SELECT FROM GALLERY
      </Text>
    </Pressable>
  </View>

  {inspectionPhotos.length > 0 && (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.photoList}
    >
      {inspectionPhotos.map((photo) => (
        <View
          key={photo.id}
          style={styles.photoPreviewContainer}
        >
          <Image
            source={{ uri: photo.uri }}
            style={styles.photoPreview}
          />

          <Pressable
            style={styles.removePhotoButton}
            onPress={() =>
              removeInspectionPhoto(photo.id)
            }
          >
            <Ionicons
              name="close"
              size={16}
              color="#ffffff"
            />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  )}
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
        <SectionTitle number="04" title="Environmental impacts" />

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
        <SectionTitle number="05" title="Consultations" />

        <ConsultationFields
          number={1}
          values={values}
          updateField={updateField}
        />

        <ConsultationFields
          number={2}
          values={values}
          updateField={updateField}
        />

        <ConsultationFields
          number={3}
          values={values}
          updateField={updateField}
        />
      </>
    )}

    {currentStep === 6 && (
      <>
        <SectionTitle number="06" title="Findings and recommendation" />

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
        <SectionTitle number="07" title="Review and declaration" />

        <View style={styles.reviewCard}>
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

<View style={styles.collaboratorSection}>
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
      style={styles.addOfficerButton}
      onPress={() => {
        setShowCollaboratorModal(true);
        searchOfficers();
      }}
    >
      <Ionicons
        name="person-add-outline"
        size={18}
        color="#34d399"
      />

      <Text style={styles.addOfficerText}>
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
        <View style={styles.collaboratorAvatar}>
          <Ionicons
            name="person-outline"
            size={20}
            color="#22d3ee"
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

          <Text style={styles.collaboratorStatus}>
            {collaborator.participation_status
              .replace('_', ' ')
              .toUpperCase()}
          </Text>
        </View>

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
      </View>
    ))
  )}
</View>

       <Field
  label="Officer 1 name"
  value={values.officer1Name}
  onChangeText={(text) =>
    updateField('officer1Name', text)
  }
  placeholder="Enter first officer name"
/>

<CalendarField
  label="Officer 1 date"
  value={values.officer1Date}
  onPress={() => openDatePicker('officer1Date')}
/>

<SignatureField
  label="Officer 1 signature"
  signature={officer1Signature}
  onSelect={() => selectSignature('officer1')}
  onDraw={() => openSignaturePad('officer1')}
  onRemove={() => removeSignature('officer1')}
/>

<Field
  label="Officer 2 name"
  value={values.officer2Name}
  onChangeText={(text) =>
    updateField('officer2Name', text)
  }
  placeholder="Enter second officer name"
/>

<CalendarField
  label="Officer 2 date"
  value={values.officer2Date}
  onPress={() => openDatePicker('officer2Date')}
/>


<SignatureField
  label="Officer 2 signature"
  signature={officer2Signature}
  onSelect={() => selectSignature('officer2')}
  onDraw={() => openSignaturePad('officer2')}
  onRemove={() => removeSignature('officer2')}
/>

      </>
    )}
  </>
) : (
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
          {workflowConfig.isNewScreening && currentStep > 1 && (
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
              pressed && styles.buttonPressed,
            ]}
            onPress={saveDraft}
          >
            <Ionicons name="save-outline" size={19} color="#34d399" />
            <Text style={styles.secondaryButtonText}>Save Draft</Text>
          </Pressable>

         <Pressable
  style={({ pressed }) => [
    styles.primaryButton,
    pressed && styles.buttonPressed,
    isSubmitting && { opacity: 0.6 },
  ]}
  onPress={handlePrimaryAction}
  disabled={isSubmitting}
>
        <Text style={styles.primaryButtonText}>
  {isSubmitting
    ? 'Submitting...'
    : workflowConfig.isNewScreening &&
        currentStep === totalSteps
      ? 'Submit for Review'
      : 'Continue'}
</Text>
            <Ionicons name="arrow-forward" size={19} color="#020617" />
          </Pressable>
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
          {activeSignatureOfficer === 'officer1'
            ? 'Officer 1'
            : 'Officer 2'}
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
          Add signature
        </Text>

        <Text style={styles.signatureModalSubtitle}>
          {activeSignatureOfficer === 'officer1'
            ? 'Officer 1'
            : 'Officer 2'}
        </Text>
      </View>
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
}: {
  number: string;
  title: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionNumber}>{number}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionLine} />
    </View>
  );
}

function ConsultationFields({
  number,
  values,
  updateField,
}: {
  number: 1 | 2 | 3;
  values: FormValues;
  updateField: (field: keyof FormValues, value: string) => void;
}) {
  const nameField = `consultName${number}` as keyof FormValues;
  const contactField = `consultContact${number}` as keyof FormValues;
  const locationField = `consultLocation${number}` as keyof FormValues;
  const commentField = `consultComment${number}` as keyof FormValues;

  return (
    <View style={styles.consultationCard}>
      <Text style={styles.consultationTitle}>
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
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <Pressable
        style={({ pressed }) => [
          styles.dateInput,
          pressed && styles.buttonPressed,
        ]}
        onPress={onPress}
      >
        <Text
          style={[
            styles.dateInputText,
            !value && styles.datePlaceholder,
          ]}
        >
          {value || 'Select date'}
        </Text>

        <Ionicons
          name="calendar-outline"
          size={21}
          color="#34d399"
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
}: {
  label: string;
  signature: OfficerSignature | null;
  onSelect: () => void;
  onDraw: () => void;
  onRemove: () => void;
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
          style={styles.signatureActionButton}
          onPress={onSelect}
        >
          <Ionicons
            name="images-outline"
            size={18}
            color="#22d3ee"
          />

          <Text style={styles.selectSignatureText}>
            SELECT SIGNATURE
          </Text>
        </Pressable>

        <Pressable
          style={styles.signatureActionButton}
          onPress={onDraw}
        >
          <Ionicons
            name="pencil-outline"
            size={18}
            color="#34d399"
          />

          <Text style={styles.drawSignatureText}>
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

});

