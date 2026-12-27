import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-search-box',
  standalone: true,
  templateUrl: './search-box.component.html',
  styleUrl: './search-box.component.css'
})
export class SearchBoxComponent {
  @Input() placeholder = 'Buscar...';
  @Output() readonly queryChange = new EventEmitter<string>();

  query = '';

  private debounceHandle: ReturnType<typeof setTimeout> | null = null;

  onInput(value: string): void {
    this.query = value;

    if (this.debounceHandle) {
      clearTimeout(this.debounceHandle);
    }

    this.debounceHandle = setTimeout(() => this.queryChange.emit(this.query), 250);
  }

  clear(): void {
    this.query = '';

    if (this.debounceHandle) {
      clearTimeout(this.debounceHandle);
    }

    this.queryChange.emit('');
  }
}
