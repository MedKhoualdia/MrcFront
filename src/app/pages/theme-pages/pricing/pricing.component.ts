import {
  Component,
  ViewChild,
  AfterViewInit,
  OnInit,
} from '@angular/core';
import { MatTableDataSource, MatTable } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatNativeDateModule } from '@angular/material/core';
import { SubscriptionService } from '../../../services/subscription.service';
import { Subscription } from './subscription';
import { AppSubscriptionDialogContentComponent } from './add/add-subscription-modal.component';

@Component({
  templateUrl: './pricing.component.html',
  standalone: true,
  imports: [
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    TablerIconsModule,
    MatNativeDateModule,
    DatePipe,
  ],
  providers: [DatePipe],
})
export class AppPricingComponent implements AfterViewInit, OnInit {
  @ViewChild(MatTable, { static: true }) table: MatTable<any> = Object.create(null);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator = Object.create(null);

  show = false; // Variable to toggle between Monthly and Yearly view
  dataSource = new MatTableDataSource<Subscription>();

  pricecards: any[] = []; // Array to hold the subscription plans and their details

  constructor(
    private subscriptionService: SubscriptionService,
    public dialog: MatDialog,
    public datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadSubscriptionData();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  // Method to fetch Subscription data from the backend
  loadSubscriptionData(): void {
    this.subscriptionService.getAllSubscriptions().subscribe(
      (data) => {
        this.dataSource.data = data;
        this.preparePriceCards(data);
      },
      (error) => {
        console.error('Error fetching subscription data', error);
      }
    );
  }

  applyFilter(filterValue: string): void {
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  openAddSubscriptionModal(): void {
    const newSubscription: { duration: number; features: string; price: number; planName: string } = {
      planName: '',
      features: '',
      price: 0,
      duration: 0,
    };

    this.openDialog('Add', newSubscription); // Open the dialog to add a new subscription
  }




  openDialog(action: string, subscription: { duration: number; features: string; price: number; planName: string }): void {
    console.log(subscription)
    const dialogRef = this.dialog.open(AppSubscriptionDialogContentComponent, {
      data: { subscription, action }, // Pass both action and subscription data
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.event === 'Add') {
        this.addRowData(result.data);
      } else if (result?.event === 'Update') {
        this.updateRowData(result.data);
      } else if (result?.event === 'Delete') {
        this.deleteRowData(result.data);
      }
    });
  }


  addRowData(row_obj: Subscription): void {
    this.subscriptionService.createSubscription(row_obj).subscribe(
      (response) => {
        this.loadSubscriptionData();
      },
      (error) => {
        console.error('Error adding Subscription', error);
      }
    );
  }

  updateRowData(row_obj: Subscription): void {
    this.subscriptionService.updateSubscription(row_obj.id, row_obj).subscribe(
      (response) => {
        this.loadSubscriptionData();
      },
      (error) => {
        console.error('Error updating Subscription', error);
      }
    );
  }

  deleteRowData(row_obj: Subscription): void {
    this.subscriptionService.deleteSubscription(row_obj.id).subscribe(
      (response) => {
        this.loadSubscriptionData();
      },
      (error) => {
        console.error('Error deleting Subscription', error);
      }
    );
  }

  // Method to calculate the yearly price
  yearlyPrice(monthlyPrice: number): number {
    return monthlyPrice * 12;
  }

  // Method to prepare the price cards based on subscription data
  preparePriceCards(subscriptions: Subscription[]): void {
    this.pricecards = subscriptions.map((subscription) => {
      let imgSrc = '/assets/images/backgrounds/default.png'; // Default image
      if (subscription.planName === 'Silver') {
        imgSrc = '/assets/images/backgrounds/silver.png';
      } else if (subscription.planName === 'Bronze') {
        imgSrc = '/assets/images/backgrounds/bronze.png';
      } else if (subscription.planName === 'Gold') {
        imgSrc = '/assets/images/backgrounds/gold.png';
      }

      return {
        id: subscription.id,
        planName: subscription.planName,
        imgSrc: imgSrc,
        btnText: `Modify ${subscription.planName}`,
        free: subscription.price === 0,
        price: subscription.price,
        popular: false,
        features: subscription.features.split(',').map((feature) => ({
          title: feature.trim(),
          limit: true,
        })),
      };
    });
  }

  // Open the modal for modifying a subscription
  modifySubscription(subscription: Subscription): void {
    console.log(subscription)
    this.openDialog('Update', subscription); // Pass the subscription object to the dialog
  }
}
