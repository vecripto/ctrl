import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { DeletedRecordView } from '../../../core/models/deleted-record.model';

@Component({
  selector: 'app-case-deleted-modal',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './case-deleted-modal.component.html',
  styleUrl: './case-deleted-modal.component.css'
})
export class CaseDeletedModalComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) entries: DeletedRecordView[] = [];
  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly viewLogs = new EventEmitter<DeletedRecordView>();

  close(): void {
    this.closed.emit();
  }
}
