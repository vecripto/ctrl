export type CaseNature = 'PUBLICA' | 'PRIVADA';

export interface CaseTypeOption {
  id: number;
  code: string;
  name: string;
  nature: CaseNature;
}

export interface CaseTypeRequest {
  code: string;
  name: string;
  nature: CaseNature;
}

export type CaseStatus = 'PROSPECTO' | 'ASIGNADO' | 'CERRADO';

export interface LegalCase {
  id: number;
  code: string;
  externalCode: string | null;
  status: CaseStatus;
  caseTypeId: number | null;
  caseTypeCode: string | null;
  caseTypeName: string | null;
  createdAt: string;
  createdByUserId: number;
  createdByUsername: string;
  claimantCount: number;
}

export interface LegalCaseRequest {
  caseTypeId: number;
  externalCode: string | null;
  status: CaseStatus;
}

export interface CaseProceduralStage {
  id: number;
  name: string;
  sequenceOrder: number;
  dueBusinessDays: number | null;
  estimatedHours: number;
  legalCaseId: number;
  sourceStageId: number;
}
