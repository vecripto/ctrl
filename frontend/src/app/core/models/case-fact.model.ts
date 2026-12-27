export interface CaseFact {
  id: number;
  legalCaseId: number;
  content: string;
  createdAt: string;
  createdByUserId: number;
  createdByUsername: string;
  updatedAt: string;
  updatedByUserId: number;
  updatedByUsername: string;
  deletedAt: string | null;
  deletedByUserId: number | null;
  deletedByUsername: string | null;
}

export interface CaseFactRequest {
  legalCaseId: number;
  content: string;
}
