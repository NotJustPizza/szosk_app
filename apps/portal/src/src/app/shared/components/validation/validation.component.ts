import { Component, OnInit, Input } from '@angular/core';
import { FormControl, AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-validation',
  templateUrl: './validation.component.html',
  styleUrls: ['./validation.component.scss']
})
export class ValidationComponent implements OnInit {
  @Input() submit: boolean;
  @Input() control: AbstractControl;
  @Input() requiredMessage: string;
  @Input() minLengthMessage: string;
  @Input() maxLengthMessage: string;
  @Input() minMessage: string;
  @Input() maxMessage: string;
  @Input() invalidPeselMessage: string;
  @Input() invalidEmailOrPeselMessage: string;
  @Input() invalidAddressCodeMessage: string;
  @Input() invalidEmailMessage: string;
  @Input() invalidPhoneMessage: string;
  @Input() invalidNipMessage: string;
  @Input() invalidPKKMessage: string;
  @Input() invalidIRNMessage: string;

  constructor() { }

  ngOnInit(): void { }
}
