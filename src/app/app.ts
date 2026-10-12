import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('Puzzle Time');

  readonly sectitles: string[] = [
    'Captcha later',
    'Solve the captcha',
    'Are you a human?',
    'Decaptcher all',
    'Prove you are not a robot',
    'Time for captchalations',
  ];

  randomTitle: string = '';

  ngOnInit(): void {
    const randomIndex = Math.floor(Math.random() * this.sectitles.length);
    this.randomTitle = this.sectitles[randomIndex];
  }
}
