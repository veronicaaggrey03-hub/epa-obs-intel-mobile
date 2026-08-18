export const SECTOR_FORM_SCHEMA_VERSION = 1;

const FIELD_KEYS: Record<string, string> = Object.freeze({
  
  healthcare: 'epa_file_no,inspection_date,healthcare_name,year_established,parent_healthcare,location,gps,contact_person,position,address1,address2,tel,fax,email,environmental_officer_name,environmental_officer_contact,environmental_officer_fax,environmental_officer_email,relevant_permits_1,relevant_permits_2,relevant_permits_others,other_healthcare_type,number_of_beds,staff_strength,doctors,nurses,paramedics,auxiliary,lab_technician,other_staff,daily_patients,other_specialized_services,plot_number,street_area_name,zoning_status,town,major_landmark,major_land_use,facility_district,region,solid_waste_specify,liquid_waste_specify,organic_substances_specify,other_waste_specify,no_treatment_disposal,other_treated_waste_disposal,other_comments_1,other_comments_2,verification_officer1_name,verification_officer1_date,verification_officer2_name,verification_officer2_date,hospital,veterinary,clinic,polyclinic,medical_lab,traditional_healthcare,midwifery,health_post,mortuary,teaching_hospital,regional_hospital,hospital_polyclinic,district_hospital,private_facility,public_facility,surgery,maternity,orthopaedic,dentistry,radiology,funeral_homes,knows_environmental_laws_yes,knows_environmental_laws_no,knows_waste_policy_yes,knows_waste_policy_no,has_waste_guidelines_yes,has_waste_guidelines_no,solid_waste,liquid_waste,general_waste_1_5,general_waste_5_10,general_waste_10_20,infectious_waste_1_5,infectious_waste_5_10,infectious_waste_10_20,pharmaceutical_waste_1_5,pharmaceutical_waste_5_10,pharmaceutical_waste_10_20,pathological_waste_1_5,pathological_waste_5_10,pathological_waste_10_20,hazardous_waste_1_5,hazardous_waste_5_10,hazardous_waste_10_20,photographical_waste_1_5,photographical_waste_5_10,photographical_waste_10_20,radiological_waste_1_5,radiological_waste_5_10,radiological_waste_10_20,heavy_metals_1_5,heavy_metals_5_10,heavy_metals_10_20,incinerator_ash_1_5,incinerator_ash_5_10,incinerator_ash_10_20,organic_substances_1_5,organic_substances_5_10,organic_substances_10_20,other_waste_1_5,other_waste_5_10,other_waste_10_20,treat_waste_yes,treat_waste_no,onsite_incinerator,open_air_burning,chemical_disinfestation,burial_on_site,municipal_landfill,sewage_treatment,offsite_incinerator,soak_away,permit_granted,certificate_granted,further_assessment',
  
  hospitality: 'year_of_reporting,hospitality_name,management_company,year_established,location,contact_person,position,address_1,address_2,address_3,tel,fax,email,management_staff,senior_staff,junior_staff,casuals,temporary,major_landmarks,major_landmarks_2,geo_coordinates,current_zoning,nearest_facility_distance,adjacent_land_use,nearness_water_body,other_undertaking,number_of_rooms,number_of_halls,hall_capacity,number_of_restaurants,restaurant_capacity,east_structure,west_structure,north_structure,south_structure,other_water_source,storage_capacity,water_consumption,other_power,sewage_treatment,parking_capacity,solid_impact,liquid_effluent_impact,gaseous_impact,odour_impact,fire_impact,vegetation_remarks,soil_land_remarks,surface_water_remarks,air_remarks,odour_treatment_remarks,odour_sewerage_remarks,pantry_services_remarks,runoff_rainwater_remarks,wastewater_remarks,kitchen_remarks,dining_room_remarks,washroom_remarks,others_management_remarks,fire_safety_remarks,accident_safety_remarks,others_safety_remarks,ehs_training_when,general_comments_1,general_comments_2,special_conditions_1,special_conditions_2,gps_latitude,gps_longitude,officer1_name,officer1_date,officer2_name,officer2_date,officer3_name,officer3_date,environmental_permit,environmental_certificate,fire_permit,fire_certificate,tourist_board_license,development_permit,building_permit,hotel,guest_house,hostels,social_centre,restaurant,night_club,rest_stop,five_star,four_star,three_star,two_star,one_star,budget,waterfalls,game_reserves,national_parks,botanical_gardens,para_gliding,beaches,heritage_sites,swimming_pool,fitness_centre,cruising,casino,shops,saloon,gwcl,tanker_services,well,ecg,standby_generator,other_undertaking_selected,accommodation_service,conference_service,restaurant_service,water_availability,storage_tank,drainage_plan,access_road,vegetation,soil_land,surface_water,air,odour_treatment,odour_sewerage,pantry_services,runoff_rainwater,wastewater,kitchen,dining_room,washroom,others_management,fire_safety,accident_safety,others_safety,staff_fire_training,fire_response,exit_points,assembly_point,ehs_training,ambient_air,effluent_discharge,ambient_noise,accidents_record,waste_generated_record,guests_record',
  
  fuel_service_station: 'inspection_date,service_station_name,parent_oil_company,year_established,location,contact_person,position,address,telephone,fax,email,current_zoning,nearest_facility_distance,adjacent_land_uses,water_body_nearness,other_services,petrol_number,petrol_capacity,petrol_installation_year,petrol_replacement_year,diesel_number,diesel_capacity,diesel_installation_year,diesel_replacement_year,kerosene_number,kerosene_capacity,kerosene_installation_year,kerosene_replacement_year,number_of_workers,other_water_source,other_power_source,forecourt_condition,forecourt_other,number_of_washrooms,washroom_condition,forecourt_observations,parking_spaces,accidents_last_year,protective_clothing,fire_drills_per_year,general_comments_recommendations,officer1_name,officer1_signature,officer1_date,officer2_name,officer2_signature,officer2_date,officer3_name,officer3_signature,officer3_date,epa_environmental_permit,npa_construction_permit,epa_environmental_certificate,npa_operational_permit,fire_permit,development_permit,fire_certificate,building_permit,adjacent_changes,changes_compatible,fuel_filling_station,fuel_service_station,dispensing_fuel,restaurant,lube_bay,banking_facility,shopping_mart,lubricant_shop,washing_bay,offices,steel_tank,frp_tank,surface_tank,underground_tank,gwc,water_tanker_service,well_borehole,ecg,standby_generator,site_drainage_available,access_entry_exit,attendants_ehs_training,first_aid_kit,emergency_assembly_point,emergency_response_plan,emergency_spill_kit,tanks_in_concrete_bunkers,firefighting_training,oil_spill_training,safe_product_handling_training,records_waste_oil_sludge_generation,records_spills_leaks,records_waste_oil_sludge_disposal,records_solid_waste_disposal,records_accidents,pharmacy,gps_latitude,gps_longitude',
 
  lpg: 'inspection_date,service_station_name,year_established,parent_oil_company,location,contact_person,position,address_1,address_2,address_3,telephone,fax,email,current_zoning,nearest_facility_distance,other_services,tank_capacity,installation_year,replacement_year,number_of_workers,water_other,power_other,forecourt_other,number_of_washrooms,washroom_condition,comments_observations,parking_capacity,accidents_last_year,protective_clothing,fire_drills,neighbour_concerns,general_comments,special_conditions,representative_name,representative_position,representative_date,lead_officer_name,lead_officer_date,collaborator_name,collaborator_date,environmental_permit,environmental_certificate,fire_permit,fire_certificate,ndt_certificate,gsb_certificate,construction_permit,operational_permit,development_permit,building_permit,fid_certificate,insurance_certificate,adjacent_land_uses_changed_yes,adjacent_land_uses_changed_no,adjacent_compatible_yes,adjacent_compatible_no,lpg_refilling,auto_gas_dispensing,sale_filled_cylinders,sale_accessories,offices,temperature_gauge,pressure_gauge,sight_glass,safety_relief_valve,bottom_drained_valve,water_sprinklers,pressure_balancer,stairway_platform,grounding,flame_arresters,gwc,water_tanker,well_borehole,overhead_reservoir,ecg,standby_generator,site_drainage_available,site_drainage_not_available,forecourt_paved,forecourt_unpaved,restricted_public_areas_yes,restricted_public_areas_no,emergency_procedures_yes,emergency_procedures_no,facility_fenced_yes,facility_fenced_no,access_entry_exit_yes,access_entry_exit_no,ehs_training_yes,ehs_training_no,first_aid_kit_yes,first_aid_kit_no,assembly_point_yes,assembly_point_no,smoke_detectors,fire_alarms,fire_hydrants,hose_reels,warning_notices,leak_explosion_procedure_yes,leak_explosion_procedure_no,emergency_response_plan_yes,emergency_response_plan_no,fire_fighting_training_yes,fire_fighting_training_no,gas_leak_training_yes,gas_leak_training_no,safe_product_training_yes,safe_product_training_no,gas_leak_records_yes,gas_leak_records_no,solid_waste_records_yes,solid_waste_records_no,accident_records_yes,accident_records_no,accident_reports_yes,accident_reports_no,ndt_reports_yes,ndt_reports_no,gps_latitude,gps_longitude',
 
  agrochemical: 'company_name,owner_name,contact_person,contact_position,premise_location,postal_address,reference_number,license_number,gps_location,gps_latitude,gps_longitude,district,region,town,telephone_fax,contact_number,email,number_of_employees,employee1_name,employee1_sex,employee1_age,employee1_position,employee1_qualification,employee2_name,employee2_sex,employee2_age,employee2_position,employee2_qualification,employee3_name,employee3_sex,employee3_age,employee3_position,employee3_qualification,other_information,recommendations,facility_representative,representative_position,facility_signature,facility_signature_confirmed,officer1_name,officer1_signature,officer1_date,officer2_name,officer2_signature,officer2_date,inspection_date_time,c1,c1_comment,c2,c3,c4,d1,d2,d3,d4,d5,d6,d7,d8,d9,d10,d11,d12,d13,e1,e2,e3,e4,e5,f1,f2,f3,g1,g2,g3,g4,h1,h2,h3,h4,h5,h6,h7,h8,h9,h10,h11,h12,h13,i1,i2,i3,i4,i5,j1',
  
  car_wash: 'year_of_reporting,gps_latitude,gps_longitude,car_wash_name,management_company,year_established,date_last_permit,contact_person,position,address_1,address_2,address_3,tel,fax,email,facility_location,landtake,town,district,region,site_east,site_west,site_north,site_south,geo_coordinates,work_force,nearness_water_body,number_of_ramps,detergent_used,storage_tank_available,storage_tank_capacity,wastewater_quantity,drainage_system_available,wastewater_discharge_description,sanitary_waste_management,solid_waste_management,officer1_name,officer1_date,officer1_signature,officer2_name,officer2_date,officer2_signature,officer3_name,officer3_date,officer3_signature,environmental_permit,environmental_certificate,development_building_permit,district_operational_license,environmental_permit_attached,operational_permit_attached,facility_photos_attached',
  
  mast: 'plot_size,mast_distance,adjoining_distance,mast_type,pine,palm,rooftop,others_mast,mast_height,shared_facility,single_use,residential_consultation,commercial_consultation,industrial_consultation,other_consultation,generator,noise_control,generator_distance,school,school_consent,health,health_consent,aviation,gcaa,site_plan,block_plan,consultation,lease,coordinates,photos,plot_size_remarks,mast_distance_remarks,adjoining_distance_remarks,mast_type_remarks,pine_remarks,palm_remarks,rooftop_remarks,others_mast_remarks,mast_height_remarks,shared_facility_remarks,single_use_remarks,residential_consultation_remarks,commercial_consultation_remarks,industrial_consultation_remarks,other_consultation_remarks,generator_remarks,noise_control_remarks,generator_distance_remarks,school_remarks,school_consent_remarks,health_remarks,health_consent_remarks,aviation_remarks,gcaa_remarks,site_plan_remarks,block_plan_remarks,consultation_remarks,lease_remarks,coordinates_remarks,photos_remarks,recommendations,officer1_name,officer1_date,officer2_name,officer2_date',
  
  infrastructure: 'facility_name,facility_type,management_company,year_established,contact_person,address_1,address_2,tel,fax,email,town,municipality_district,region,landtake,major_landmark,geo_coordinates,geo_coordinates_2,gps_latitude,gps_longitude,east_description,west_description,north_description,south_description,other_undertaking,other_service,number_of_workers,other_power_source,number_of_computers,computer_disposal,computer_disposal_2,number_of_washrooms,septic_dislodging_frequency,number_of_bins,bin_emptying_frequency,parking_capacity,bulb_disposal,ehs_training_details,protective_clothing_list_1,protective_clothing_list_2,protective_clothing_list_3,protective_clothing_enforcement,protective_clothing_enforcement_2,fire_drills_per_year,other_emergency_training_details,general_comments_1,general_comments_2,general_comments_3,general_comments_4,recommendations_1,recommendations_2,recommendations_3,officer1_name,officer1_date,officer2_name,officer2_date,officer3_name,officer3_date,environmental_permit,fire_permit,environmental_certificate,fire_certificate,insurance_documents,development_permit,insurance_certificate,building_permit,shops,auto_garages,office_complexes,schools,washing_bays,telecom_masts,real_estate,warehouses,waste_treatment_sites,waste_disposal_sites,worship_centres,moulding_sites,others_undertaking_selected,banking_microfinancing,telecom_service,internet_cafe,waste_management,sales_consumables,building_construction,stationary,office_administration,distribution_retailing,gwcl,water_tanker_service,well,mechanized_borehole,borehole_hand_pump,rain_harvest,ecg,vra,wind,standby_generator_power,solar,others_power_selected,air_conditioner_available_yes,air_conditioner_available_no,fans_available_yes,fans_available_no,standby_generator_set_yes,standby_generator_set_no,standby_generator_type_generator,standby_generator_type_plant,desktop_computers_available_yes,desktop_computers_available_no,washrooms_available_yes,washrooms_available_no,washroom_type_wc,washroom_type_kvip,washroom_type_pit,washroom_condition_excellent,washroom_condition_very_good,washroom_condition_good,washroom_condition_poor,washroom_condition_very_poor,drains_available_yes,drains_available_no,septic_tank_available_yes,septic_tank_available_no,septic_followup_yes,septic_followup_no,waste_bins_access_yes,waste_bins_access_no,entry_exit_access_yes,entry_exit_access_no,emergency_exit_available,emergency_exit_not_available,parking_space_available,parking_space_not_available,parking_adequate_yes,parking_adequate_no,ehs_training_received_yes,ehs_training_received_no,first_aid_kits_yes,first_aid_kits_no,first_aid_adequate_yes,first_aid_adequate_no,assembly_points_yes,assembly_points_no,protective_clothing_available_yes,protective_clothing_available_no,emergency_response_plan_yes,emergency_response_plan_no,emergency_response_kits_yes,emergency_response_kits_no,fire_fighting_training_yes,fire_fighting_training_no,other_emergency_training_yes,other_emergency_training_no,records_solid_waste_disposal_yes,records_solid_waste_disposal_no,records_liquid_waste_disposal_yes,records_liquid_waste_disposal_no,records_ewaste_disposal_yes,records_ewaste_disposal_no,fire_extinguishers,smoke_detectors,sand_buckets,water_hydrants,fire_alarms,other_fire_equipment_selected',
 
  mining_support: 'facility_name,facility_type,management_company,year_established,contact_person,address_1,address_2,tel,fax,email,town,municipality_district,region,landtake,major_landmark,geo_coordinates,geo_coordinates_2,east_description,west_description,north_description,south_description,other_undertaking,other_service,number_of_workers,other_power_source,number_of_computers,computer_disposal,computer_disposal_2,number_of_washrooms,septic_dislodging_frequency,number_of_bins,bin_emptying_frequency,parking_capacity,bulb_disposal,ehs_training_details,protective_clothing_list_1,protective_clothing_list_2,protective_clothing_list_3,protective_clothing_enforcement,protective_clothing_enforcement_2,fire_drills_per_year,other_emergency_training_details,general_comments_1,general_comments_2,general_comments_3,general_comments_4,recommendations_1,recommendations_2,recommendations_3,officer1_name,officer1_date,officer2_name,officer2_date,officer3_name,officer3_date,environmental_permit,fire_permit,environmental_certificate,fire_certificate,insurance_documents,development_permit,insurance_certificate,building_permit,shops,auto_garages,office_complexes,schools,washing_bays,telecom_masts,real_estate,warehouses,waste_treatment_sites,waste_disposal_sites,worship_centres,moulding_sites,others_undertaking_selected,banking_microfinancing,telecom_service,internet_cafe,waste_management,sales_consumables,building_construction,stationary,office_administration,distribution_retailing,gwcl,water_tanker_service,well,mechanized_borehole,borehole_hand_pump,rain_harvest,ecg,vra,wind,standby_generator_power,solar,others_power_selected,air_conditioner_available_yes,air_conditioner_available_no,fans_available_yes,fans_available_no,standby_generator_set_yes,standby_generator_set_no,standby_generator_type_generator,standby_generator_type_plant,desktop_computers_available_yes,desktop_computers_available_no,washrooms_available_yes,washrooms_available_no,washroom_type_wc,washroom_type_kvip,washroom_type_pit,washroom_condition_excellent,washroom_condition_very_good,washroom_condition_good,washroom_condition_poor,washroom_condition_very_poor,drains_available_yes,drains_available_no,septic_tank_available_yes,septic_tank_available_no,septic_followup_yes,septic_followup_no,waste_bins_access_yes,waste_bins_access_no,entry_exit_access_yes,entry_exit_access_no,emergency_exit_available,emergency_exit_not_available,parking_space_available,parking_space_not_available,parking_adequate_yes,parking_adequate_no,ehs_training_received_yes,ehs_training_received_no,first_aid_kits_yes,first_aid_kits_no,first_aid_adequate_yes,first_aid_adequate_no,assembly_points_yes,assembly_points_no,protective_clothing_available_yes,protective_clothing_available_no,emergency_response_plan_yes,emergency_response_plan_no,emergency_response_kits_yes,emergency_response_kits_no,fire_fighting_training_yes,fire_fighting_training_no,other_emergency_training_yes,other_emergency_training_no,records_solid_waste_disposal_yes,records_solid_waste_disposal_no,records_liquid_waste_disposal_yes,records_liquid_waste_disposal_no,records_ewaste_disposal_yes,records_ewaste_disposal_no,fire_extinguishers,smoke_detectors,sand_buckets,water_hydrants,fire_alarms,other_fire_equipment_selected',
});

const titleCase = (value: string) =>
  value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const questionType = (
  key: string,
  allFields: string[] = []
) => {
  const normalizedKey = key.toLowerCase();

  // Only treat _yes / _no fields as Yes/No when the matching pair
  // actually exists. This prevents epa_file_no from becoming Yes/No.
  const matchingYesNoPair =
    (normalizedKey.endsWith('_yes') &&
      allFields.includes(
        `${normalizedKey.slice(0, -4)}_no`
      )) ||
    (normalizedKey.endsWith('_no') &&
      allFields.includes(
        `${normalizedKey.slice(0, -3)}_yes`
      ));

  if (matchingYesNoPair) {
    return 'yes_no_na';
  }

  if (/date/i.test(normalizedKey)) {
    return 'date';
  }

  if (
    /number|capacity|year|count|workers|staff|beds|patients|drills|distance|landtake/i.test(
      normalizedKey
    )
  ) {
    return 'number_text';
  }

  if (
    /comments|remarks|recommendations|description|observations|specify|disposal/i.test(
      normalizedKey
    )
  ) {
    return 'textarea';
  }

  return 'text';
};

export function getMobileSectorFormSchema(sector: string) {
  const fields = FIELD_KEYS[sector]?.split(',').filter(Boolean) ?? [];
  if (fields.length === 0) return null;
if (sector === 'healthcare') {
  return {
    schemaVersion: SECTOR_FORM_SCHEMA_VERSION,
    sector,
    formVersion: 2,
    accentColor: '#0891B2',
    sections: HEALTHCARE_SECTION_KEYS.map((section) => ({
      key: section.key,
      title: section.title,
      questions: section.fields.map((key) => ({
        key,
        label: titleCase(key),
        shortLabel: titleCase(key),
        type: questionType(key, fields),
        required: false,
        appliesTo: ['existing_undertaking'],
        workflowPath: `workflow_data.${key}`,
        answerPath: `workflow_data.screening_answers.${key}`,
        evidence: { supported: false, linkBy: key },
      })),
    })),
  };
}
  return {
    schemaVersion: SECTOR_FORM_SCHEMA_VERSION,
    sector,
    formVersion: 1,
    sections: [
      {
        key: 'field_observations',
        title: `${titleCase(sector)} field questions`,
        questions: fields.map((key) => ({
          key,
          label: titleCase(key),
          shortLabel: titleCase(key),
          type: questionType(key, fields),
          required: false,
          appliesTo: ['existing_undertaking'],
          workflowPath: `workflow_data.${key}`,
          answerPath: `workflow_data.screening_answers.${key}`,
          evidence: { supported: false, linkBy: key },
        })),
      },
    ],
  };
}

const HEALTHCARE_SECTION_KEYS = [
  {
    key: 'company_profile',
    title: '1.0 Company Profile',
    fields: [
      'epa_file_no',
      'inspection_date',
      'healthcare_name',
      'year_established',
      'parent_healthcare',
      'location',
      'gps',
      'contact_person',
      'position',
      'address1',
      'address2',
      'tel',
      'fax',
      'email',
      'environmental_officer_name',
      'environmental_officer_contact',
      'environmental_officer_fax',
      'environmental_officer_email',
      'relevant_permits_1',
      'relevant_permits_2',
      'relevant_permits_others',
    ],
  },

  {
    key: 'project_description',
    title: '2.0 Project Description',
    fields: [
      'hospital',
      'veterinary',
      'clinic',
      'polyclinic',
      'medical_lab',
      'traditional_healthcare',
      'midwifery',
      'health_post',
      'mortuary',
      'other_healthcare_type',

      'teaching_hospital',
      'regional_hospital',
      'hospital_polyclinic',
      'district_hospital',

      'private_facility',
      'public_facility',

      'number_of_beds',
      'staff_strength',
      'doctors',
      'nurses',
      'paramedics',
      'auxiliary',
      'lab_technician',
      'other_staff',
      'daily_patients',

      'surgery',
      'maternity',
      'orthopaedic',
      'dentistry',
      'radiology',
      'funeral_homes',
      'other_specialized_services',
    ],
  },

  {
    key: 'facility_location',
    title: '3.0 Location of Facility',
    fields: [
      'plot_number',
      'street_area_name',
      'zoning_status',
      'town',
      'major_landmark',
      'major_land_use',
      'facility_district',
      'region',
    ],
  },

  {
    key: 'environmental_management',
    title: '4.0 Environmental Management',
    fields: [
      'knows_environmental_laws_yes',
      'knows_environmental_laws_no',
      'knows_waste_policy_yes',
      'knows_waste_policy_no',
      'has_waste_guidelines_yes',
      'has_waste_guidelines_no',

      'solid_waste',
      'solid_waste_specify',
      'liquid_waste',
      'liquid_waste_specify',

      'general_waste_1_5',
      'general_waste_5_10',
      'general_waste_10_20',

      'infectious_waste_1_5',
      'infectious_waste_5_10',
      'infectious_waste_10_20',

      'pharmaceutical_waste_1_5',
      'pharmaceutical_waste_5_10',
      'pharmaceutical_waste_10_20',

      'pathological_waste_1_5',
      'pathological_waste_5_10',
      'pathological_waste_10_20',

      'hazardous_waste_1_5',
      'hazardous_waste_5_10',
      'hazardous_waste_10_20',

      'photographical_waste_1_5',
      'photographical_waste_5_10',
      'photographical_waste_10_20',

      'radiological_waste_1_5',
      'radiological_waste_5_10',
      'radiological_waste_10_20',

      'heavy_metals_1_5',
      'heavy_metals_5_10',
      'heavy_metals_10_20',

      'incinerator_ash_1_5',
      'incinerator_ash_5_10',
      'incinerator_ash_10_20',

      'organic_substances_specify',
      'organic_substances_1_5',
      'organic_substances_5_10',
      'organic_substances_10_20',

      'other_waste_specify',
      'other_waste_1_5',
      'other_waste_5_10',
      'other_waste_10_20',

      'treat_waste_yes',
      'treat_waste_no',

      'onsite_incinerator',
      'open_air_burning',
      'chemical_disinfestation',
      'burial_on_site',
      'no_treatment_disposal',

      'municipal_landfill',
      'sewage_treatment',
      'offsite_incinerator',
      'soak_away',
      'other_treated_waste_disposal',
    ],
  },

  {
    key: 'comments',
    title: '5.0 Comments & Observations',
    fields: [
      'other_comments_1',
      'other_comments_2',
    ],
  },

  {
    key: 'recommendations',
    title: '6.0 Recommendations',
    fields: [
      'permit_granted',
      'certificate_granted',
      'further_assessment',
      'verification_officer1_name',
      'verification_officer1_date',
      'verification_officer2_name',
      'verification_officer2_date',
    ],
  },
];

export function getMobileSectorFormKeys(sector: string) {
  return FIELD_KEYS[sector]?.split(',').filter(Boolean) ?? [];
}

export function mergeSectorAnswersIntoWorkflowData(
  workflowData: Record<string, unknown>,
  answers: Record<string, unknown>
) {
  const screeningAnswers = Object.fromEntries(
    Object.entries(answers).map(([key, value]) => [
      key,
      value && typeof value === 'object'
        ? value
        : { value, note: '', evidence_ids: [] },
    ])
  );
  const flatAnswers = Object.fromEntries(
    Object.entries(screeningAnswers).map(([key, answer]) => [
      key,
      (answer as { value: unknown }).value,
    ])
  );
  return {
    ...workflowData,
    ...flatAnswers,
    screening_answers: {
      ...((workflowData.screening_answers as Record<string, unknown>) || {}),
      ...screeningAnswers,
    },
    sector_form_schema_version: SECTOR_FORM_SCHEMA_VERSION,
  };
}

export function flattenSectorAnswers(workflowData: Record<string, any>) {
  const answers = workflowData.screening_answers || {};
  return Object.fromEntries(
    Object.entries(answers).map(([key, answer]) => [
      key,
      answer && typeof answer === 'object' && 'value' in answer
        ? (answer as { value: unknown }).value
        : answer,
    ])
  );
}