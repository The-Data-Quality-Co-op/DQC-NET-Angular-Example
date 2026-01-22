import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dqc-trust',
  templateUrl: './dqc-trust.component.html',
  styleUrls: ['./dqc-trust.component.css']
})
export class DqcTrustComponent {
  @Input() dataTrustScore: number | null = null;
  @Input() persona: string | null = null;
}

