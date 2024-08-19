import { Component, OnInit, ViewChild, AfterViewInit, Optional, Inject } from '@angular/core';
import { MatTableDataSource, MatTable } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { EmployeeService } from '../../../services/employee.service';
import { Employee } from './employee';
import { MaterialModule } from "../../../material.module";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { TablerIconsModule } from "angular-tabler-icons";
import { MatNativeDateModule } from "@angular/material/core";

@Component({
  templateUrl: './employee.component.html',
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
export class AppEmployeeComponent implements AfterViewInit, OnInit {
  @ViewChild(MatTable, { static: true }) table: MatTable<any> = Object.create(null);
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator = Object.create(null);

  searchText: any;
  displayedColumns: string[] = [
    '#',
    'name',
    'email',
    'mobile',
    'company',
    'date of joining',
    'salary',
    'projects',
    'action',
  ];

  dataSource = new MatTableDataSource<Employee>();

  constructor(
    private employeeService: EmployeeService,
    public dialog: MatDialog,
    public datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadEmployeeData();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  loadEmployeeData(): void {
    this.employeeService.getEmployees().subscribe(
      (data: any) => {
        this.dataSource.data = data.map((employee: Employee) => {
          if (employee.user && employee.user.profileImage) {
            employee.user.profileImage = this.blobToBase64(employee.user.profileImage);
          }
          return employee;
        });
      },
      (error: any) => {
        console.error('Error fetching employee data', error);
      }
    );
  }

  blobToBase64(blob: any): string {
    let binary = '';
    const bytes = new Uint8Array(blob);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return 'data:image/jpeg;base64,' + window.btoa(binary);
  }

  applyFilter(filterValue: string): void {
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  openDialog(action: string, obj?: Employee): void {
    const data = obj || {
      id: null,
      user: null,
      clients: [],
      transactions: [],
      stockedProducts: [],
      company: null
    };

    const dialogRef = this.dialog.open(AppEmployeeDialogContentComponent, {
      data: { employee: data, action }  // Passing the action separately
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

  addRowData(row_obj: Employee): void {
    this.employeeService.createEmployee(row_obj).subscribe(
      () => {
        this.loadEmployeeData();
      },
      (error: any) => {
        console.error('Error adding employee', error);
      }
    );
  }

  updateRowData(row_obj: Employee): boolean | any {
    this.dataSource.data = this.dataSource.data.map((value: any) => {
      if (value.id === row_obj.id) {
        Object.assign(value, row_obj);
      }
      return value;
    });
    this.table.renderRows();
  }

  deleteRowData(row_obj: Employee): boolean | any {
    this.dataSource.data = this.dataSource.data.filter((value: any) => value.id !== row_obj.id);
  }
}


@Component({
  selector: 'app-employee-dialog-content',
  standalone: true,
  imports: [MaterialModule, FormsModule, ReactiveFormsModule],
  templateUrl: 'employee-dialog-content.html',
  providers: [DatePipe],
})
export class AppEmployeeDialogContentComponent {
  action: string;
  local_data: any;
  roles = ['STOCK_MANAGER', 'PRODUCT_MANAGER', 'SALES_MANAGER'];
  constructor(
    public dialogRef: MatDialogRef<AppEmployeeDialogContentComponent>,
    @Inject(MAT_DIALOG_DATA) @Optional() public data: any
  ) {
    this.local_data = {
      user: {
        profileImage: data?.employee?.user?.profileImage || 'assets/images/profile/user-1.jpg',
        firstName: data?.employee?.user?.firstName || '',
        lastName: data?.employee?.user?.lastName || '',
        email: data?.employee?.user?.email || '',
        phoneNumber: data?.employee?.user?.phoneNumber || '',
        role: data?.employee?.user?.role || ''
      }
    };

    this.action = data?.action || 'Add';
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
    reader.onload = () => {
      const base64String = (reader.result as string).replace(/^data:image\/[a-z]+;base64,/, '');
      this.local_data.user.profileImage = base64String;
    };
  }

}
