import { Component, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-establecimientos',
  standalone: true,
  imports: [CommonModule, RouterModule], // ✅ RouterModule obligatorio para routerLink
  templateUrl: './establecimientos.html',
  styleUrls: ['./establecimientos.css']
})
export class Establecimientos {
  private location = inject(Location);

  goBack(): void {
    try { this.location.back(); } catch {}
  }
}
