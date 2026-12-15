import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogComponent } from './shared/ui/confirm-dialog/confirm-dialog.component';
import { JustificationDialogComponent } from './features/staff/attendances/feature-attendances/justification-dialog/justification-dialog.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ConfirmDialogComponent, JustificationDialogComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'sistema-practicas-frontend';
}