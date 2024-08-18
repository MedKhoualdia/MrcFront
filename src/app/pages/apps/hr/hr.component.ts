import {
  Component,
  Inject,
  Optional,
  ViewChild,
  AfterViewInit,
  OnInit,
} from '@angular/core';
import { MatTableDataSource, MatTable } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { AppAddHRComponent } from './add/add-hr.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/material.module';
import { TablerIconsModule } from 'angular-tabler-icons';
import { MatNativeDateModule } from '@angular/material/core';
import { HR } from './hr';
import { HrService } from '../../../services/hr.service';
import {SubscriptionDialogComponent} from "./subscription-dialog.component";
import {SubscriptionService} from "../../../services/subscription.service"; // Import the service

@Component({
  templateUrl: './hr.component.html',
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
export class AppHRComponent implements AfterViewInit, OnInit {
  @ViewChild(MatTable, { static: true }) table: MatTable<any> =
    Object.create(null);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator =
    Object.create(null);

  searchText: any;
  displayedColumns: string[] = [
    '#',
    'email',
    'firstName',
    'lastName',
    'phoneNumber',
    'role',
    'action',
  ];
  dataSource = new MatTableDataSource<HR>();

  constructor(
    private hrService: HrService, // Inject the HrService
    public dialog: MatDialog,
    public datePipe: DatePipe,
    private subscriptionService:SubscriptionService
  ) {}

  ngOnInit(): void {
    this.loadHRData(); // Load data on component initialization
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  // Method to fetch HR data from the backend
  loadHRData(): void {
    this.hrService.getAllHrs().subscribe(
      (data) => {
        this.dataSource.data = data; // Set the data source with data from the service
      },
      (error) => {
        console.error('Error fetching HR data', error);
      }
    );
  }

  applyFilter(filterValue: string): void {
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  openDialog(action: string, obj: any): void {
    if (action === 'Subscription') {
      const dialogRef = this.dialog.open(SubscriptionDialogComponent, {
        data: obj,
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result?.event === 'Assign') {
          this.assignSubscriptionToHr(obj.id, result.data);
        }
      });
    } else {
      obj.action = action;
      const dialogRef = this.dialog.open(AppHRDialogContentComponent, {
        data: obj,
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result.event === 'Add') {
          this.addRowData(result.data);
        } else if (result.event === 'Update') {
          this.updateRowData(result.data);
        } else if (result.event === 'Delete') {
          this.deleteRowData(result.data);
        }
      });
    }
  }

  assignSubscriptionToHr(hrId: number, subscription: any): void {
    this.subscriptionService.assignSubscription(hrId, subscription).subscribe(
      () => {
        console.log('Subscription assigned successfully');
        // You may want to refresh the data or notify the user here
      },
      (error:any) => {
        console.error('Error assigning subscription', error);
      }
    );
  }


  addRowData(row_obj: HR): void {
    this.hrService.createHr(row_obj).subscribe(
      (response) => {
        this.loadHRData(); // Refresh the table data after adding a new HR record
      },
      (error) => {
        console.error('Error adding HR', error);
      }
    );
  }

  updateRowData(row_obj: HR): void {
    this.hrService.updateHr(row_obj.id, row_obj).subscribe(
      (response) => {
        this.loadHRData(); // Refresh the table data after updating an HR record
      },
      (error) => {
        console.error('Error updating HR', error);
      }
    );
  }

  deleteRowData(row_obj: HR): void {
    this.hrService.deleteHr(row_obj.id).subscribe(
      (response) => {
        this.loadHRData(); // Refresh the table data after deleting an HR record
      },
      (error) => {
        console.error('Error deleting HR', error);
      }
    );
  }
}

@Component({
  selector: 'app-hr-dialog-content',
  standalone: true,
  imports: [MaterialModule, FormsModule, ReactiveFormsModule],
  templateUrl: 'hr-dialog-content.html',
  providers: [DatePipe],
})
export class AppHRDialogContentComponent {
  action: string;
  local_data: any;
  selectedImage: any = '';
  joiningDate: any = '';

  constructor(
    public datePipe: DatePipe,
    public dialogRef: MatDialogRef<AppHRDialogContentComponent>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data: HR
  ) {
    this.local_data = { ...data };
    this.action = this.local_data.action;
    if (this.local_data.DateOfJoining !== undefined) {
      this.joiningDate = this.datePipe.transform(
        new Date(this.local_data.DateOfJoining),
        'yyyy-MM-dd'
      );
    }
    if (this.local_data.profileImage === undefined) {
      this.local_data.profileImage = 'assets/images/profile/user-1.jpg';
    }
  }

  doAction(): void {
    this.dialogRef.close({ event: this.action, data: this.local_data });
  }
  closeDialog(): void {
    this.dialogRef.close({ event: 'Cancel' });
  }

  selectFile(event: any): void {
    if (!event.target.files[0] || event.target.files[0].length === 0) {
      return;
    }
    const mimeType = event.target.files[0].type;
    if (mimeType.match(/image\/*/) == null) {
      return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
    reader.onload = (_event) => {
      this.local_data.profileImage = reader.result;
    };
  }
}
