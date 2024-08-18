import { Component, Inject, Optional } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { Subscription } from '../subscription';

@Component({
  selector: 'app-subscription-dialog-content',
  standalone: true,
  imports: [MaterialModule, FormsModule, ReactiveFormsModule],
  templateUrl: 'add-subscription-modal.component.html',
})
export class AppSubscriptionDialogContentComponent {
  action: string;
  local_data: any;

  constructor(
    public dialogRef: MatDialogRef<AppSubscriptionDialogContentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { subscription: Subscription; action: string }
  ) {
    console.log(data.subscription)
    this.local_data = { ...data.subscription };  // Copy the subscription data
    this.action = data.action; // Set the action (Add/Update)
  }

  doAction(): void {
    this.dialogRef.close({ event: this.action, data: this.local_data });
  }

  closeDialog(): void {
    this.dialogRef.close({ event: 'Cancel' });
  }
}
