import { Component } from '@angular/core';
import {MatDialogActions} from "@angular/material/dialog";

@Component({
  selector: 'app-add-hr',
  templateUrl: './add-hr.component.html',
  imports: [
    MatDialogActions
  ],
  standalone: true
})
export class AppAddHRComponent {}
