export const COMPLIANCE_CHECKLIST_CONTRACT_VERSION = 1;

export type ComplianceChecklistAnswer = {
  template_id: string | null;
  template_version: number | null;
  section_id: string;
  question_id: string;
  question_key: string;
  answer: 'Compliant' | 'Non-Compliant' | 'N/A' | 'Yes' | 'No' | string;
  note: string;
  evidence_ids: string[];
  captured_at: string;
  captured_by: string | null;
};

export function complianceTemplateCacheKey({
  sector,
  inspectionType,
  templateId,
  templateVersion,
}: {
  sector: string;
  inspectionType: string;
  templateId?: string | null;
  templateVersion?: number | null;
}) {
  return [
    'compliance_template',
    sector || 'unknown_sector',
    inspectionType || 'compliance_monitoring',
    templateId || 'active',
    templateVersion || 'latest',
  ].join(':');
}

export function buildComplianceChecklistAnswer({
  templateId = null,
  templateVersion = null,
  sectionId,
  questionId,
  questionKey,
  answer,
  note = '',
  evidenceIds = [],
  capturedAt = new Date().toISOString(),
  capturedBy,
}: {
  templateId?: string | null;
  templateVersion?: number | null;
  sectionId: string;
  questionId: string;
  questionKey?: string;
  answer: ComplianceChecklistAnswer['answer'];
  note?: string;
  evidenceIds?: string[];
  capturedAt?: string;
  capturedBy: string | null;
}): ComplianceChecklistAnswer {
  return {
    template_id: templateId,
    template_version: templateVersion,
    section_id: sectionId,
    question_id: questionId,
    question_key: questionKey || questionId,
    answer,
    note,
    evidence_ids: evidenceIds,
    captured_at: capturedAt,
    captured_by: capturedBy,
  };
}
