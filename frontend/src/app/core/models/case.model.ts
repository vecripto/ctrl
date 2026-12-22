export interface CaseTypeOption {
  id: number;
  code: string;
  name: string;
}

export interface CaseTypeRequest {
  code: string;
  name: string;
}

export interface LegalCase {
  id: number;
  code: string;
  caseTypeId: number;
  caseTypeCode: string;
  caseTypeName: string;
  accionanteCount: number;
}

export interface LegalCaseRequest {
  code: string;
  caseTypeId: number;
}
