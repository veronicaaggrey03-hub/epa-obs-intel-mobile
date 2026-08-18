import {
  buildComplianceChecklistAnswer,
  complianceTemplateCacheKey,
} from './complianceChecklistContract';
import { normalizeInspectionType, normalizeSectorKey } from './inspectionContract';
import { getOfflineStorageAdapter } from './offline/offlineDatabase';
import type {
  OfflineComplianceResponseRecord,
  OfflineComplianceTemplateRecord,
} from './offline/OfflineStorageAdapter';
import { enqueueOfflineAction } from './offlineSync';
import { supabase } from './supabase';

export type MobileComplianceSection = {
  id: string;
  section_name?: string;
  title?: string;
  section_order?: number;
  [key: string]: unknown;
};

export type MobileComplianceQuestion = {
  id: string;
  section_id: string;
  sector_id?: string;
  question_text?: string;
  question_key?: string;
  question_type?: string;
  order_index?: number;
  [key: string]: unknown;
};

export type MobileComplianceTemplate = {
  cacheKey: string;
  sector: string;
  inspectionType: string;
  templateId: string;
  templateVersion: number;
  sections: MobileComplianceSection[];
  questions: MobileComplianceQuestion[];
  cachedAt: string;
  source: 'remote' | 'offline_cache';
};

export type MobileComplianceAnswerDraft = {
  template_id: string | null;
  template_version: number | null;
  section_id: string;
  question_id: string;
  question_key: string;
  answer: string;
  note: string;
  evidence_ids: string[];
  captured_at: string;
  captured_by: string | null;
};

const toQuestionKey = (question: MobileComplianceQuestion) =>
  String(question.question_key || question.id);

const normalizeTemplateRecord = (
  record: OfflineComplianceTemplateRecord,
  source: 'remote' | 'offline_cache'
): MobileComplianceTemplate => ({
  cacheKey: record.cacheKey,
  sector: record.sector,
  inspectionType: record.inspectionType,
  templateId: record.templateId,
  templateVersion: record.templateVersion,
  sections: record.sections as MobileComplianceSection[],
  questions: record.questions as MobileComplianceQuestion[],
  cachedAt: record.cachedAt,
  source,
});

export async function loadComplianceTemplateForMobile({
  sector,
  inspectionType = 'compliance_monitoring',
}: {
  sector: string;
  inspectionType?: string;
}): Promise<MobileComplianceTemplate | null> {
  const canonicalSector = normalizeSectorKey(sector);
  const canonicalInspectionType =
    normalizeInspectionType(inspectionType, false) ||
    'compliance_monitoring';
  const optimisticCacheKey = complianceTemplateCacheKey({
    sector: canonicalSector,
    inspectionType: canonicalInspectionType,
    templateId: canonicalSector || 'general',
    templateVersion: 1,
  });
  const adapter = await getOfflineStorageAdapter();

  try {
    const { data: sectorRows, error: sectorError } = await supabase
      .from('sectors')
      .select('*');

    if (sectorError) throw sectorError;

    const matchedSector = (sectorRows || []).find((item) => {
      const names = [
        item.sector_code,
        item.code,
        item.sector_name,
        item.name,
        item.id,
      ].map((value) => normalizeSectorKey(String(value || '')));
      return names.includes(canonicalSector);
    });

    const sectorId = matchedSector?.id || matchedSector?.sector_id || canonicalSector;
    const { data: sections, error: sectionError } = await supabase
      .from('inspection_sections')
      .select('*')
      .eq('sector_id', sectorId)
      .order('section_order', { ascending: true });

    if (sectionError) throw sectionError;

    const sectionIds = (sections || []).map((section) => section.id);
    if (sectionIds.length === 0) {
      const cached = await adapter.getComplianceTemplate(optimisticCacheKey);
      return cached ? normalizeTemplateRecord(cached, 'offline_cache') : null;
    }

    const { data: questions, error: questionError } = await supabase
      .from('inspection_questions')
      .select('*')
      .in('section_id', sectionIds)
      .order('order_index', { ascending: true });

    if (questionError) throw questionError;

    const templateId = String(sectorId || canonicalSector || 'general');
    const cacheKey = complianceTemplateCacheKey({
      sector: canonicalSector,
      inspectionType: canonicalInspectionType,
      templateId,
      templateVersion: 1,
    });
    const record: OfflineComplianceTemplateRecord = {
      cacheKey,
      sector: canonicalSector,
      inspectionType: canonicalInspectionType,
      templateId,
      templateVersion: 1,
      sections: sections || [],
      questions: questions || [],
      cachedAt: new Date().toISOString(),
    };

    await adapter.saveComplianceTemplate(record);
    if (cacheKey !== optimisticCacheKey) {
      await adapter.saveComplianceTemplate({ ...record, cacheKey: optimisticCacheKey });
    }
    return normalizeTemplateRecord(record, 'remote');
  } catch {
    const cached = await adapter.getComplianceTemplate(optimisticCacheKey);
    return cached ? normalizeTemplateRecord(cached, 'offline_cache') : null;
  }
}

export function buildMobileComplianceAnswers({
  template,
  answers,
  notes,
  evidenceByQuestion,
  capturedBy,
}: {
  template: MobileComplianceTemplate;
  answers: Record<string, string>;
  notes: Record<string, string>;
  evidenceByQuestion: Record<string, string[]>;
  capturedBy: string | null;
}) {
  const capturedAt = new Date().toISOString();
  return template.questions
    .filter((question) => {
      const questionKey = toQuestionKey(question);
      return Boolean(answers[questionKey] || notes[questionKey] || evidenceByQuestion[questionKey]?.length);
    })
    .map((question) => {
      const questionKey = toQuestionKey(question);
      return buildComplianceChecklistAnswer({
        templateId: template.templateId,
        templateVersion: template.templateVersion,
        sectionId: String(question.section_id || ''),
        questionId: String(question.id),
        questionKey,
        answer: answers[questionKey] || '',
        note: notes[questionKey] || '',
        evidenceIds: evidenceByQuestion[questionKey] || [],
        capturedAt,
        capturedBy,
      });
    });
}

export async function persistMobileComplianceResponses({
  userId,
  inspectionId,
  responses,
}: {
  userId: string;
  inspectionId: string;
  responses: MobileComplianceAnswerDraft[];
}) {
  const adapter = await getOfflineStorageAdapter();

  for (const response of responses) {
    const record: OfflineComplianceResponseRecord = {
      id: `${inspectionId}:SAVE_COMPLIANCE_RESPONSE:${response.question_id}`,
      inspectionId,
      userId,
      templateId: response.template_id || 'active',
      templateVersion: response.template_version || 1,
      sectionId: response.section_id,
      questionId: response.question_id,
      questionKey: response.question_key,
      answer: response.answer,
      note: response.note,
      evidenceIds: response.evidence_ids,
      capturedAt: response.captured_at,
      capturedBy: response.captured_by,
      syncState: 'pending',
    };

    await adapter.saveComplianceResponse(record);
    await enqueueOfflineAction({
      userId,
      inspectionId,
      action: 'SAVE_COMPLIANCE_RESPONSE',
      payload: response,
      idempotencyKey: record.id,
    });
  }
}
