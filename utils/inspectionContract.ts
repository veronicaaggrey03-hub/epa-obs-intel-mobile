export const WORKFLOW_SCHEMA_VERSION = 2;
export const INSPECTION_CONTRACT_ID = 'epa-inspection-contract/v2';

export type ContractOption = Readonly<{
  label: string;
  value: string;
  aliases: readonly string[];
}>;

const option = (
  label: string,
  value: string,
  aliases: readonly string[] = []
): ContractOption => ({
  label,
  value,
  aliases: [value, label, ...aliases],
});

export const CANONICAL_SECTORS = Object.freeze([
  option('Healthcare', 'healthcare', ['health', 'medical', 'health facility']),
  option('Hospitality', 'hospitality', ['hotel', 'guest house', 'restaurant', 'catering']),
  option('Fuel Service Station', 'fuel_service_station', ['fuelServiceStation', 'fuel station', 'filling station', 'petrol station']),
  option('LPG', 'lpg', ['gas filling', 'gas refilling', 'liquefied petroleum gas']),
  option('Mine Support Services', 'mining_support', ['miningSupport', 'mine support', 'support service']),
  option('Mining / Extractive', 'actual_mining', ['actualMining', 'mining operation', 'quarry', 'sand winning', 'clay winning']),
  option('Manufacturing / Processing', 'manufacturing', ['manufacturing', 'industry', 'factory']),
  option('Infrastructure / General Development', 'infrastructure', ['construction', 'development', 'building']),
  option('Agrochemical / Pesticides', 'agrochemical', ['pesticide', 'fertiliser', 'fertilizer']),
  option('Gold Buying / Precious Minerals', 'gold_buying', ['goldBuying', 'gold', 'precious minerals']),
  option('Telecommunications / Mast', 'mast', ['telecom', 'telecommunication', 'communication tower']),
  option('Car Wash', 'car_wash', ['carWash', 'washing bay', 'vehicle wash']),
  option('Agriculture / Agro-based', 'agriculture', ['agricultural', 'poultry', 'piggery', 'fish farm', 'abattoir']),
  option('Pure / Sachet Water', 'pure_water', ['pureWater', 'pure water', 'sachet water', 'bottled water', 'water production']),
  option('Wood Processing', 'wood_processing', ['woodProcessing', 'wood processing', 'sawmill', 'wood sawmill', 'timber processing']),
  option('Food Processing', 'food_processing', ['foodProcessing', 'food processing', 'bakery', 'commercial bakery', 'cereal processing', 'tombrown']),
]);

export const INSPECTION_TYPE_OPTIONS = Object.freeze([
  option('New Undertaking Screening', 'new_undertaking', ['new_undertaking_screening', 'new screening']),
  option('Existing Undertaking Screening', 'existing_undertaking', ['existing_undertaking_screening', 'existing screening']),
  option('Compliance Monitoring', 'compliance_monitoring', ['compliance', 'compliance checklist']),
  option('Enforcement Follow-up', 'enforcement_follow_up', ['enforcement', 'follow up', 'follow-up']),
  option('Complaint Investigation', 'complaint_investigation', ['complaint', 'complaints']),
]);

export const FORM_TYPE_BY_INSPECTION_TYPE: Record<string, string> = Object.freeze({
  new_undertaking: 'new_undertaking_screening',
  existing_undertaking: 'existing_undertaking_screening',
  compliance_monitoring: 'compliance_monitoring',
  enforcement_follow_up: 'enforcement_follow_up',
  complaint_investigation: 'complaint_investigation',
});

export const SUBTYPE_OPTIONS: Record<string, readonly ContractOption[]> = Object.freeze({
  healthcare: [
    option('Hospital', 'hospital'),
    option('Clinic', 'clinic'),
    option('Maternity Home', 'maternityHome', ['maternity']),
    option('Health Centre', 'healthCentre'),
    option('Diagnostic Centre', 'diagnosticCentre'),
    option('Medical Laboratory', 'medicalLaboratory'),
    option('Dental Clinic', 'dentalClinic'),
    option('Specialist Health Facility', 'specialistHealthFacility', ['specialistFacility', 'specialist facility']),
    option('Other', 'other', ['mortuary']),
  ],
  hospitality: [
    option('Restaurant', 'restaurant'),
    option('Hotel', 'hotel'),
    option('Guest House', 'guestHouse'),
    option('Lodge', 'lodge'),
    option('Resort', 'resort'),
    option('Event Centre', 'eventCentre'),
    option('Catering Facility', 'cateringFacility'),
    option('Other', 'other'),
  ],
  fuel_service_station: [
    option('Fuel Service Station', 'fuelServiceStation'),
    option('Fuel Filling Station', 'fuelFillingStation'),
    option('Fuel Depot', 'fuelDepot'),
  ],
  lpg: [
    option('LPG Filling Plant', 'lpgFillingPlant'),
    option('LPG Refilling Station', 'lpgRefillingStation'),
    option('LPG Retail Cylinder Cage', 'lpgRetailCylinderCage', ['cylinderRetail']),
    option('LPG Bulk Storage', 'lpgBulkStorage', ['bulkStorage']),
    option('LPG Distribution Depot', 'lpgDistributionDepot', ['distributionDepot']),
    option('Other', 'other'),
  ],
  mining_support: [
    option('Laboratory / Assay Services', 'laboratory', ['laboratoryAssay']),
    option('Equipment Maintenance', 'equipmentMaintenance'),
    option('Mine Operations Contractor', 'mineOperationsContractor'),
    option('Civil / Construction Support', 'civilConstruction', ['civilConstructionSupport']),
    option('Drilling / Blasting Services', 'drillingBlasting'),
    option('Haulage / Logistics', 'haulageLogistics'),
    option('Manpower Supply', 'manpowerSupply', ['manpowerServices']),
    option('Engineering / Technical Services', 'engineeringTechnical'),
    option('Explosives / Consumables Supply', 'explosivesConsumables'),
    option('Other', 'other'),
  ],
  actual_mining: [
    option('Surface Hard-Rock Mining', 'surfaceHardRockMining', ['surfaceHardRock']),
    option('Underground Mining', 'undergroundMining'),
    option('Alluvial Mining', 'alluvialMining'),
    option('Quarrying', 'quarrying'),
    option('Sand Winning', 'sandWinning'),
    option('Clay Winning', 'clayWinning'),
    option('Crusher / Aggregate Processing', 'crusherAggregateProcessing', ['crusherAggregate']),
    option('Mineral Processing Plant', 'mineralProcessingPlant', ['mineralProcessing']),
    option('Tailings / Mine Waste Facility', 'tailingsWasteFacility', ['tailingsMineWaste']),
    option('Other', 'other'),
  ],
  manufacturing: [
    option('Palm Oil Processing', 'palmOilProcessing'),
    option('Charcoal Production', 'charcoalProduction'),
    option('Metal Fabrication', 'metalFabrication'),
    option('Textile / Garment', 'textileGarment'),
    option('Plastic Manufacturing', 'plasticManufacturing', ['plasticRecycling']),
    option('Chemical Manufacturing', 'chemicalManufacturing', ['chemicalBlending']),
    option('Soap / Detergent Production', 'soapDetergent'),
    option('Paint Production', 'paintProduction'),
    option('Block / Concrete Products', 'blockConcreteProducts', ['blockConcrete']),
    option('Other', 'other'),
  ],
  pure_water: [
    option('Pure / Sachet Water Production', 'pureWaterProduction', ['pureWater']),
    option('Bottled Water Production', 'bottledWaterProduction', ['bottledWater']),
    option('Other', 'other'),
  ],
  wood_processing: [
    option('Wood Processing', 'woodProcessing', ['woodSawmill']),
    option('Furniture / Joinery', 'furnitureJoinery'),
    option('Other', 'other'),
  ],
  food_processing: [
    option('Food Processing', 'foodProcessing'),
    option('Cereal / Tombrown Processing', 'cerealTombrownProcessing', ['cerealProcessing']),
    option('Commercial Bakery', 'commercialBakery'),
    option('Other', 'other'),
  ],
  infrastructure: [
    option('Residential Apartments', 'residentialApartment', ['residentialApartments']),
    option('Hostel / Student Accommodation', 'hostel', ['hostelAccommodation']),
    option('Office Building', 'officeBuilding'),
    option('Retail Store', 'storesRetail', ['retailStore']),
    option('Warehouse', 'warehouse'),
    option('Church / Religious Facility', 'churchReligious', ['religiousFacility']),
    option('School / Educational Facility', 'schoolEducational', ['educationalFacility']),
    option('Garage / Workshop', 'garageWorkshop'),
    option('Shopping / Commercial Complex', 'shoppingCommercialComplex', ['commercialComplex']),
    option('Supermarket', 'supermarket'),
    option('Funeral Home', 'funeralHome'),
    option('Mortuary', 'mortuary'),
    option('Printing Press', 'printingPress'),
    option('Commercial Laundry / Dry Cleaning', 'commercialLaundry'),
    option('Cold Store', 'coldStore'),
    option('Mixed Use Development', 'mixedUseDevelopment', ['mixedUse']),
    option('Road / Drainage Works', 'roadDrainage'),
    option('Bridge / Culvert Works', 'bridgeCulvert'),
    option('Other', 'other'),
  ],
  agrochemical: [
    option('Retail Shop', 'retailShop', ['retail']),
    option('Warehouse / Storage', 'warehouseStorage'),
    option('Wholesale / Distribution', 'wholesaleDistribution'),
    option('Fertiliser Storage / Distribution', 'fertiliserStorage'),
    option('Combined Retail + Storage', 'retailStorageCombined', ['combinedRetailStorage']),
    option('Other', 'other'),
  ],
  gold_buying: [
    option('Buying Office', 'goldBuyingOffice', ['buyingOffice']),
    option('Buying + Assay', 'goldBuyingAssay', ['buyingAssay']),
    option('Buying + Smelting', 'goldBuyingSmelting', ['buyingSmelting']),
    option('Gold Refinery', 'goldRefinery', ['refinery']),
    option('Processing / Recovery', 'goldProcessingRecovery', ['processingRecovery']),
    option('Precious Minerals Laboratory', 'preciousMineralsLaboratory', ['preciousMineralsLab']),
    option('Combined Buying + Processing', 'combinedBuyingProcessing', ['combinedOperation']),
    option('Other', 'other'),
  ],
  mast: [
    option('New Telecom Mast', 'newTelecomMast'),
    option('Rooftop Installation', 'rooftopInstallation'),
    option('Co-location', 'colocation'),
    option('Tower Upgrade', 'towerUpgrade'),
    option('Communication Equipment Site', 'communicationEquipmentSite'),
    option('Other', 'other'),
  ],
  car_wash: [
    option('Conventional Car Wash', 'conventionalCarWash'),
    option('Automated Car Wash', 'automatedCarWash'),
    option('Vehicle Detailing', 'carWashDetailing', ['vehicleDetailing']),
    option('Car Wash + Vulcanising', 'carWashVulcanising'),
    option('Car Wash + Minor Servicing', 'carWashMinorServicing'),
    option('Other', 'other'),
  ],
  agriculture: [
    option('Poultry Farm', 'poultryFarm'),
    option('Piggery', 'piggery'),
    option('Livestock Farm', 'livestockFarm'),
    option('Fish Farm', 'fishFarm'),
    option('Feed Mill', 'feedMill'),
    option('Crop Production', 'cropProduction'),
    option('Abattoir / Slaughterhouse', 'abattoir'),
    option('Other', 'other', ['otherAgriculture']),
  ],
});

const isPresent = (value: unknown) =>
  value !== null && value !== undefined && String(value).trim() !== '';

export const contractToken = (value: unknown) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '');

const buildAliasIndex = (options: readonly ContractOption[]) =>
  new Map(
    options.flatMap((item) =>
      item.aliases.map((alias) => [contractToken(alias), item.value])
    )
  );

const sectorAliasIndex = buildAliasIndex(CANONICAL_SECTORS);
const inspectionTypeAliasIndex = buildAliasIndex(INSPECTION_TYPE_OPTIONS);

export function normalizeSectorKey(value: unknown, fallbackUnknown = true) {
  if (!isPresent(value)) return '';
  const token = contractToken(value);
  if (sectorAliasIndex.has(token)) return sectorAliasIndex.get(token) || '';
  if (/pure|sachet|bottled/.test(token) && /water/.test(token)) return 'pure_water';
  if (/wood|sawmill|timber/.test(token)) return 'wood_processing';
  if (/food|bakery|cereal|tombrown/.test(token)) return 'food_processing';
  if (/agrochemical|pesticide|fertili[sz]er/.test(token)) return 'agrochemical';
  if (/poultry|piggery|livestock|fishfarm|abattoir|agricultur/.test(token)) return 'agriculture';
  if (/health|medical|clinic|hospital|maternity|dental|diagnostic/.test(token)) return 'healthcare';
  if (/lpg|gasfilling|gasrefilling/.test(token)) return 'lpg';
  if (/telecom|mast|communicationtower|celltower/.test(token)) return 'mast';
  if (/fuel|petrol|diesel|servicestation|fillingstation|petroleumdepot/.test(token)) return 'fuel_service_station';
  if (/carwash|washingbay|vehiclewash/.test(token)) return 'car_wash';
  if (/hotel|guesthouse|lodge|resort|hospitality|restaurant|eventcentre|eventcenter|catering/.test(token)) return 'hospitality';
  if (/infrastructure|construction|apartment|hostel|officebuilding|warehouse|church|school|garage|workshop|complex|supermarket|funeral|printing|laundry|coldstore|mixeduse|road|drainage|bridge|culvert/.test(token)) return 'infrastructure';
  if (/gold|preciousmineral/.test(token)) return 'gold_buying';
  if (/minesupport|miningsupport|supportservice/.test(token)) return 'mining_support';
  if (/actualmining|miningoperation|quarry|sandwinning|claywinning|crusher|aggregate|mineralprocessing|tailings|minewaste/.test(token)) return 'actual_mining';
  if (/manufactur|industry|factory|plastic|chemical|soap|detergent|paint|block|concrete|metal|textile|garment|charcoal|palmoil/.test(token)) return 'manufacturing';
  return fallbackUnknown ? String(value).trim() : '';
}

export function normalizeInspectionType(value: unknown, fallbackUnknown = true) {
  if (!isPresent(value)) return '';
  const token = contractToken(value);
  if (inspectionTypeAliasIndex.has(token)) return inspectionTypeAliasIndex.get(token) || '';
  if (/new.*undertaking|new.*screening/.test(token)) return 'new_undertaking';
  if (/existing.*undertaking|existing.*screening/.test(token)) return 'existing_undertaking';
  if (/compliance/.test(token)) return 'compliance_monitoring';
  if (/enforcement|followup/.test(token)) return 'enforcement_follow_up';
  if (/complaint/.test(token)) return 'complaint_investigation';
  return fallbackUnknown ? String(value).trim() : '';
}

export function formTypeForInspectionType(value: unknown) {
  const key = normalizeInspectionType(value, false);
  return FORM_TYPE_BY_INSPECTION_TYPE[key] || '';
}

export function normalizeScreeningFormType(value: unknown) {
  if (!isPresent(value)) return '';
  const type = normalizeInspectionType(value, false);
  if (type) return formTypeForInspectionType(type);
  return String(value).trim();
}

export function getSectorOptions() {
  return CANONICAL_SECTORS.map(({ label, value }) => ({ label, value }));
}

export function getSubtypeOptionsForSector(sector: unknown) {
  const sectorKey = normalizeSectorKey(sector, false);
  return (SUBTYPE_OPTIONS[sectorKey] || []).map(({ label, value }) => ({
    label,
    value,
  }));
}

export function normalizeSubtypeKey(
  sector: unknown,
  value: unknown,
  fallbackUnknown = true
) {
  if (!isPresent(value)) return '';
  const sectorKey = normalizeSectorKey(sector, false);
  const aliasIndex = buildAliasIndex(SUBTYPE_OPTIONS[sectorKey] || []);
  const token = contractToken(value);
  if (aliasIndex.has(token)) return aliasIndex.get(token) || '';
  return fallbackUnknown ? String(value).trim() : '';
}
