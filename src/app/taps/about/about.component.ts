import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';

@Component({
  standalone: true,
  imports: [RouterLink, FooterComponent],
  templateUrl: './about.component.html', styleUrl: './about.component.scss'
})
export class AboutComponent {}
