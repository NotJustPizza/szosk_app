import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AppRoutingModule } from './app.routing';
import { LayoutModule } from './layout/layout.module';
import { AuthService } from './auth/services/auth.service';
import { ErrorInterceptor } from './auth/helpers/error.interceptor';
import { TokenInterceptor } from './auth/helpers/token.interceptor';
import { CookieService } from 'ngx-cookie-service';
import * as bootstrap from "bootstrap";
import * as $ from "jquery";

@NgModule({
  imports: [
    BrowserAnimationsModule,
    FormsModule,
    HttpClientModule,
    NgbModule,
    RouterModule,
    AppRoutingModule,
    LayoutModule,
    ReactiveFormsModule,
    RouterModule
  ],
  declarations: [
    AppComponent
  ],
  providers: [
    AuthService,
    CookieService,
    { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
