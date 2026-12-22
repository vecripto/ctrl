export interface ProceduralStage {
  id: number;
  name: string;
  sequenceOrder: number;
  dueBusinessDays: number | null;
  estimatedHours: number;
  caseTypeId: number;
  caseTypeCode: string;
  caseTypeName: string;
}

export interface ProceduralStageRequest {
  name: string;
  sequenceOrder: number;
  dueBusinessDays: number | null;
  estimatedHours: number;
  caseTypeId: number;
}
