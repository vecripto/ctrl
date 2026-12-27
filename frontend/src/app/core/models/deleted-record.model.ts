export interface DeletedRecordView {
  id: number;
  content: string;
  createdAt: string;
  createdByUsername: string;
  deletedAt: string | null;
  deletedByUsername: string | null;
}
