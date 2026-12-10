import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  @Input() title = 'Indicadores Generales y Análisis';
  @Output() apply = new EventEmitter<number>();

  period = '30';

  emitApply(): void {
    this.apply.emit(Number(this.period));
  }
}