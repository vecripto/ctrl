export interface CaseTypeOption {
  id: number;
  code: string;
  name: string;
}

export interface CaseTypeRequest {
  code: string;
  name: string;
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
  accionanteCount: number;
}

export interface LegalCaseRequest {
  caseTypeId: number;
  externalCode: string | null;
  status: CaseStatus;
}
