import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input-register',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './input-register.component.html',
  styleUrl: './input-register.component.scss'
})
export class InputRegisterComponent {
  @Input() data = '';
  @Input() type = 'text';
  @Input() span = '';
  @Input() icon = '';
  @Input() autocomplete = '';
  @Input() minLength = 1;
  @Output() dataChange = new EventEmitter<string>();
}
