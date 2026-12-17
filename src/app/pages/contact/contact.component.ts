import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { fadeIn } from '../../animations/fade-in.animation';

type ToastKind = 'success' | 'error';

interface ContactFormValue {
  name: string;
  email: string;
  message: string;
  botcheck?: boolean; // honeypot: hidden from people, bots tick it
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  animations: [fadeIn],
})
export class ContactComponent {
  sending = false;
  showToast = false;
  toastKind: ToastKind = 'success';
  toastText = '';

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  async onSubmit(form: NgForm): Promise<void> {
    if (this.sending) return;

    if (!form.valid) {
      this.triggerToast('error', 'Please fill out all fields correctly.');
      return;
    }

    this.sending = true;
    try {
      await this.sendEmail(form.value);
      this.triggerToast('success', "Message sent! I'll get back to you soon.");
      form.resetForm();
    } catch (error) {
      console.error('Email sending failed:', error);
      this.triggerToast('error', "Couldn't send your message. Please try again or email me directly.");
    } finally {
      this.sending = false;
    }
  }

  // Web3Forms public access key: it only allows delivering to the inbox it was created for.
  private static readonly WEB3FORMS_KEY = '4b3d7b2e-497b-4b9f-b2f6-221a3b7ec8f5';

  private async sendEmail(formData: ContactFormValue): Promise<void> {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: ContactComponent.WEB3FORMS_KEY,
        subject: `Portfolio contact from ${formData.name}`,
        from_name: 'Mar Murillo Robla · Portfolio',
        name: formData.name,
        email: formData.email,
        message: formData.message,
        botcheck: formData.botcheck ?? false,
      }),
    });

    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.success) {
      throw new Error(result?.message ?? `Web3Forms responded with HTTP ${response.status}`);
    }
  }

  private triggerToast(kind: ToastKind, text: string): void {
    this.toastKind = kind;
    this.toastText = text;
    this.showToast = true;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => (this.showToast = false), kind === 'error' ? 5000 : 3500);
  }
}
