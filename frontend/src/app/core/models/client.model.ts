export type PersonType = 'NATURAL' | 'JURIDICA';

export interface DocumentType {
  id: number;
  code: string;
  name: string;
}

export interface Client {
  id: number;
  name: string;
  personType: PersonType;
  documentTypeId: number;
  documentTypeCode: string;
  documentTypeName: string;
  documentNumber: string;
  primaryPhone: string;
  primaryEmail: string;
  birthDate: string;
  documentIssueDate: string;
  birthPlace: string;
}

export interface ClientRequest {
  name: string;
  personType: PersonType;
  documentTypeId: number;
  documentNumber: string;
  primaryPhone: string;
  primaryEmail: string;
  birthDate: string;
  documentIssueDate: string;
  birthPlace: string;
}
