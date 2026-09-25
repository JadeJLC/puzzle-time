import { Component } from '@angular/core';

@Component({
  selector: 'app-captcha',
  template: ` <div>Captcha Page</div> `,
})
export class Captcha {
  protected stage = 1;
}
