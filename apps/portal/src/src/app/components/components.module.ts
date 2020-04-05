import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './sidebar/sidebar.component';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TableFiltersComponent } from './table/table-filters/table-filters.component';
import { TableTitleComponent } from './table/table-title/table-title.component';
import { TableComponent } from './table/table/table.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    NgbModule,
    FormsModule
  ],
  declarations: [
    FooterComponent,
    NavbarComponent,
    SidebarComponent,
    TableTitleComponent,
    TableFiltersComponent,
    TableComponent
  ],
  exports: [
    FooterComponent,
    NavbarComponent,
    SidebarComponent,
    TableTitleComponent,
    TableFiltersComponent,
    TableComponent
  ]
})
export class ComponentsModule { }
