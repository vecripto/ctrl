export type EditAction = 'CREATED' | 'UPDATED';

export interface EditLogEntry {
  id: number;
  content: string;
  action: EditAction;
  editedAt: string;
  editedByUserId: number;
  editedByUsername: string;
}
