import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MainModule } from '../main/main.module';
import { SharedModule } from '../shared/shared.module';
import { AuthLayoutComponent } from './components/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './components/main-layout/main-layout.component';
import { AuthModule } from '../auth/auth.module';
import { AlertComponent } from '../shared/components/alert/alert.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    NgbModule,
    RouterModule,
    MainModule,
    AuthModule,
    SharedModule
  ],
  declarations: [
    AuthLayoutComponent,
    MainLayoutComponent,
    AlertComponent
  ],
  providers: []
})
export class LayoutModule { }
