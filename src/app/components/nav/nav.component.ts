import { Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-nav', standalone: true, imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav.component.html', styleUrl: './nav.component.scss'
})
export class NavComponent {
  readonly session = inject(AuthService);
  readonly links = [{path:'/home', label:'Home'}, {path:'/courses', label:'Courses'}, {path:'/events', label:'Events'}];
  private readonly host = inject(ElementRef<HTMLElement>);
  @ViewChild('menuButton') private menuButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('account') private account?: ElementRef<HTMLDetailsElement>;
  openSideNav = false;

  constructor() {
    inject(Router).events.pipe(filter(event => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.closeMenu());
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null) {
    if (target instanceof Node && !this.host.nativeElement.contains(target)) this.closeMenu();
  }

  closeMenu(restoreFocus = false) {
    if (restoreFocus && this.openSideNav) this.menuButton?.nativeElement.focus();
    this.openSideNav = false;
    if (this.account) this.account.nativeElement.open = false;
  }
}
