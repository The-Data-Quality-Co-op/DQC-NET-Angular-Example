import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dqc-trust',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dqc-trust.component.html',
  styleUrl: './dqc-trust.component.scss',
})
export class DqcTrustComponent {
  @Input() dataTrustScore: number | null = null;
  @Input() persona: string | null = null;
}

