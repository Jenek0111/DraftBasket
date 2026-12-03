import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppButton } from '../../../../shared/components/button/button';

@Component({
  selector: 'app-home',
  imports: [AppButton, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
