import { supabase } from './supabase';

export type SubmitInspectionResult = {
  inspection_id: string;
  inspection_code: string | null;
  status: string;
  approval_status: string;
  approval_package_id: string | null;
  workflow_status: string | null;
};

export async function submitInspectionForReview(
  inspectionId: string
): Promise<SubmitInspectionResult> {
  const { data, error } = await supabase.rpc(
    'submit_mobile_inspection_for_review',
    {
      p_inspection_id: inspectionId,
    }
  );

  if (error) {
    if (
      error.message === 'required_signatures_incomplete' ||
      error.details?.includes('missing_signers')
    ) {
      throw new Error(
        'Required signatures are incomplete. Please make sure every required officer has signed before submitting.'
      );
    }
    throw error;
  }

  const result = Array.isArray(data) ? data[0] : data;

  if (!result?.inspection_id) {
    throw new Error(
      'The inspection submission did not return a workflow result.'
    );
  }

  return result as SubmitInspectionResult;
}

export async function saveMobileInspectionSignature({
  inspectionId,
  signatureData,
  signatureAsset,
}: {
  inspectionId: string;
  signatureData: string;
  signatureAsset: Record<string, unknown>;
}) {
  const { data, error } = await supabase.rpc(
    'save_mobile_inspection_signature',
    {
      p_inspection_id: inspectionId,
      p_signature_data: signatureData,
      p_signature_asset: signatureAsset,
    }
  );

  if (error) {
    if (error.message === 'signature_not_authorized') {
      throw new Error(
        'You are not authorised to sign this officer declaration.'
      );
    }
    throw error;
  }

  return data;
}

export async function loadInspection(inspectionId: string) {
  const { data, error } = await supabase
    .from('inspections')
    .select(
      `
      inspection_id,
      inspection_code,
      inspection_type,
      site_name,
      operator_name,
      contact_number,
      district,
      town,
      gps_latitude,
      gps_longitude,
      notes,
      recommendations,
      status,
      approval_status,
      supervisor_remark,
      reviewed_by,
      reviewed_at,
      created_at,
      updated_at,
      workflow_data,
      photos
    `
    )
    .eq('inspection_id', inspectionId)
    .single();

  if (error) throw error;
  return data;
}

export async function loadSubmittedInspections(userId: string) {
  const { data, error } = await supabase
    .from('inspections')
    .select(
      `
      inspection_id,
      site_name,
      operator_name,
      district,
      town,
      inspection_type,
      inspection_type_id,
      status,
      approval_status,
      inspection_code,
      updated_at,
      created_at
    `
    )
    .eq('user_id', userId)
    .in('status', [
      'submitted',
      'pending_review',
      'approved',
      'returned',
      'correction_required',
    ])
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export function normalizePhotoRecords(value: unknown) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function normalizeSignatureRecord(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  return {
    bucket: String(record.bucket || 'inspection_photos'),
    path: String(
      record.path || record.storagePath || record.storage_path || ''
    ),
    fileName: String(record.fileName || record.file_name || ''),
    mimeType: String(record.mimeType || record.mime_type || 'image/png'),
    signedAt: String(record.signedAt || record.signed_at || ''),
    officerId: String(record.officerId || record.officer_id || ''),
  };
}
