import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-reclamation',
  template: `
    <div class="p-24">
      <h2>Reclamation (Placeholder)</h2>
      <p>This is a placeholder UI for employee reclamation pages. No backend calls are made.</p>
      <div class="card p-16 mt-16">
        <p class="m-0">Add reclamation widgets or forms here later.</p>
      </div>
    </div>
  `,
})
export class ReclamationComponent {}
