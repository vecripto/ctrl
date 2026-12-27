export type PersonType = 'NATURAL' | 'JURIDICA';

export interface DocumentType {
  id: number;
  code: string;
  name: string;
}

export interface Claimant {
  id: number;
  firstName: string | null;
  lastName: string | null;
  personType: PersonType | null;
  documentTypeId: number | null;
  documentTypeCode: string | null;
  documentTypeName: string | null;
  documentNumber: string | null;
  documentIssuePlace: string | null;
  primaryPhone: string | null;
  primaryEmail: string | null;
  secondaryPhone: string | null;
  secondaryEmail: string | null;
  birthDate: string | null;
  documentIssueDate: string | null;
  birthPlace: string | null;
  address: string | null;
  city: string | null;
  department: string | null;
  country: string | null;
}

export interface ClaimantRequest {
  firstName: string | null;
  lastName: string | null;
  personType: PersonType | null;
  documentTypeId: number | null;
  documentNumber: string | null;
  documentIssuePlace: string | null;
  primaryPhone: string | null;
  primaryEmail: string | null;
  secondaryPhone: string | null;
  secondaryEmail: string | null;
  birthDate: string | null;
  documentIssueDate: string | null;
  birthPlace: string | null;
  address: string | null;
  city: string | null;
  department: string | null;
  country: string | null;
}
