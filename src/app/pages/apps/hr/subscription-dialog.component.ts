import { Component, Inject } from '@angular/core';
import {MatDialogRef, MAT_DIALOG_DATA, MatDialogContent} from '@angular/material/dialog';
import { SubscriptionService } from '../../../services/subscription.service';
import { Subscription } from '../../theme-pages/pricing/subscription';
import {MatList, MatListItem} from "@angular/material/list";
import {MatRadioButton} from "@angular/material/radio";

@Component({
  selector: 'app-subscription-dialog',
  templateUrl: './subscription-dialog.component.html',
  imports: [
    MatDialogContent,
    MatList,
    MatListItem,
    MatRadioButton
  ],
  standalone: true
})
export class SubscriptionDialogComponent {
  subscriptions: Subscription[] = [];
  selectedSubscription: Subscription | null = null;

  constructor(
    public dialogRef: MatDialogRef<SubscriptionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private subscriptionService: SubscriptionService
  ) {}

  ngOnInit(): void {
    this.loadSubscriptions();
  }

  loadSubscriptions(): void {
    this.subscriptionService.getAllSubscriptions().subscribe(
      (data) => {
        this.subscriptions = data;
      },
      (error) => {
        console.error('Error fetching subscriptions', error);
      }
    );
  }

  selectSubscription(subscription: Subscription): void {
    this.selectedSubscription = subscription;
  }

  assignSubscription(): void {
    this.dialogRef.close({ event: 'Assign', data: this.selectedSubscription });
  }

  closeDialog(): void {
    this.dialogRef.close({ event: 'Cancel' });
  }
}
