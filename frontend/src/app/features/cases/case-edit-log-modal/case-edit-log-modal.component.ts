import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { EditLogEntry } from '../../../core/models/edit-log.model';

@Component({
  selector: 'app-case-edit-log-modal',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './case-edit-log-modal.component.html',
  styleUrl: './case-edit-log-modal.component.css'
})
export class CaseEditLogModalComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) logs: EditLogEntry[] = [];
  @Output() readonly closed = new EventEmitter<void>();

  actionLabel(action: EditLogEntry['action']): string {
    return action === 'CREATED' ? 'Creación' : 'Edición';
  }

  close(): void {
    this.closed.emit();
  }
}
