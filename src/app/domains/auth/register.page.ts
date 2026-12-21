import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  viewChild,
  inject,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle } from '@angular/material/card';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { Router } from '@angular/router';
import { AlertService } from '@core/services/alert.service';
import { AuthService } from '@core/services/auth.service';
import { LanguageService } from '@core/services/language.service';
import { TitleService } from '@core/services/title.service';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicUserService } from '@shared/services/public-user.service';
import { UserService } from '@shared/services/user.service';
import { equalValidation } from '@shared/utils/validation';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatCard,
    MatCardHeader,
    MatCardTitle,
    TranslatePipe,
    MatCardSubtitle,
    MatCardContent,
    FormsModule,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    MatSelect,
    MatOption,
    MatButton
  ]
})
export class RegisterComponent implements OnInit, OnDestroy, AfterViewInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private publicUserService = inject(PublicUserService);
  private alertService = inject(AlertService);
  private router = inject(Router);
  private titleService = inject(TitleService);
  private languageService = inject(LanguageService);

  readonly nicknameField = viewChild.required<ElementRef>('nickname');
  registerForm!: FormGroup<{
    nickname: FormControl<string | null>;
    firstname: FormControl<string | null>;
    lastname: FormControl<string | null>;
    email: FormControl<string | null>;
    password: FormControl<string | null>;
    passwordConfirm: FormControl<string | null>;
    locale: FormControl<string | null>;
  }>;

  private subscription!: Subscription;
  private realRegisterRequest!: boolean;

  ngOnInit(): void {
    this.titleService.setLocation('Registrierung');
    this.registerForm = new FormGroup({
      nickname: new FormControl('', {
        updateOn: 'blur',
        asyncValidators: this.publicUserService.uniqueNicknameValidator()
      }),
      firstname: new FormControl(''),
      lastname: new FormControl(''),
      email: new FormControl(''),
      password: new FormControl(''),
      passwordConfirm: new FormControl(''),
      locale: new FormControl('de-CH')
    });

    const equalValidator = equalValidation('password', 'passwordConfirm', 'passwordMissmatch');
    this.registerForm.setValidators(equalValidator);
    this.registerForm.updateValueAndValidity();
    this.subscription = this.userService.user$.subscribe(user => {
      if (user) {
        if (this.realRegisterRequest) {
          this.alertService.infoMessage(
            'Registration erfolgreich',
            'Sie haben sich erfolgreich bei PhaenoNet registriert.'
          );
          void this.router.navigateByUrl('/');
        } else {
          void this.router.navigateByUrl('/profile');
        }
      }
    });
  }

  ngAfterViewInit() {
    setTimeout(() => {
      try {
        (this.nicknameField().nativeElement as HTMLInputElement).focus();
      } catch {
        console.warn('Unable to set focus on nickname, already logged in?');
      }
    }, 0);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  register(): void {
    this.realRegisterRequest = true;
    void this.authService.register(
      this.registerForm.controls.email.value ?? '',
      this.registerForm.controls.password.value!,
      this.registerForm.controls.nickname.value!,
      this.registerForm.controls.firstname.value!,
      this.registerForm.controls.lastname.value!,
      this.registerForm.controls.locale.value!
    );
  }

  showRegisterForm(): boolean {
    return !this.authenticated();
  }

  authenticated(): boolean {
    return this.authService.authenticated();
  }

  changeLocale(event: MatSelectChange): void {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    void this.languageService.changeLocale(event.value);
  }
}
