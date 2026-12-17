import { ApplicationRef, Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private theme: string;
  private appRef = inject(ApplicationRef);

  constructor() {
    // Get the theme from localStorage or default to 'light-theme'
    this.theme = localStorage.getItem('theme') || 'dark-theme';
    this.applyTheme(this.theme); // Apply the theme when the app starts
  }

  get currentTheme(): string {
    return this.theme;
  }

  // Apply the theme by adding/removing classes on the body
  applyTheme(theme: string) {
    // Remove both themes from the body class
    document.body.classList.remove('light-theme', 'dark-theme');

    // Add the selected theme class to the body
    document.body.classList.add(theme);

    // Store the selected theme in localStorage to persist across sessions
    localStorage.setItem('theme', theme);
  }

  // Toggle the theme between light and dark, cross-fading where the browser supports it
  toggleTheme() {
    const next = this.theme === 'light-theme' ? 'dark-theme' : 'light-theme';
    const swap = () => {
      this.theme = next;
      this.applyTheme(next);
      // The browser runs this callback outside Angular's zone; render now so the
      // toggle icon is already updated in the "new" snapshot.
      this.appRef.tick();
    };

    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!doc.startViewTransition || reduceMotion) {
      swap();
      return;
    }
    doc.startViewTransition(swap);
  }
}
