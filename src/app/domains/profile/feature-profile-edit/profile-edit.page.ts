import {
  Component,
  effect,
  inject,
  OnDestroy,
  OnInit,
  signal,
  Signal,
  WritableSignal,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { BaseDetailComponent } from '@core/components/base-detail.component';
import { PhenonetUser } from '@core/core.model';
import { AuthService } from '@core/services/auth.service';
import { LanguageService } from '@core/services/language.service';
import { TitleService } from '@core/services/title.service';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicUserService } from '@shared/services/public-user.service';
import { UserService } from '@shared/services/user.service';
import { Subscription } from 'rxjs';
import { first } from 'rxjs/operators';
import { ChangeEmailDialogComponent } from './change-email-dialog.component';
import { ChangeEmailData } from './change-email.model';
import { ChangePasswordDialogComponent } from './change-password-dialog.component';
import { ChangePasswordData } from './change-password.model';

@Component({
  templateUrl: './profile-edit.page.html',
  styleUrls: ['./profile-edit.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslatePipe,
    FormsModule,
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatError,
    MatIcon,
    MatSuffix,
    MatSelect,
    MatOption,
    MatButton
  ]
})
export class ProfileEditComponent extends BaseDetailComponent<PhenonetUser> implements OnInit, OnDestroy {
  private titleService = inject(TitleService);
  private userService = inject(UserService);
  protected resourceService = this.userService;
  private publicUserService = inject(PublicUserService);
  dialog = inject(MatDialog);
  private languageService = inject(LanguageService);
  private authService = inject(AuthService);

  editForm: FormGroup<{
    nickname: FormControl<string | null>;
    firstname: FormControl<string | null>;
    lastname: FormControl<string | null>;
    locale: FormControl<string | null>;
  }>;
  private subscriptions = new Subscription();
  private initialLanguage!: string;
  email!: Signal<string | null>;
  formInitialized: WritableSignal<boolean> = signal(false);

  constructor() {
    super();

    this.editForm = new FormGroup({
      nickname: new FormControl('', {
        asyncValidators: this.publicUserService.uniqueNicknameValidator(this.userService.user()?.nickname)
      }),
      firstname: new FormControl(''),
      lastname: new FormControl(''),
      locale: new FormControl('de-CH')
    });

    // user will be initialy undefined if page is loaded from URL,
    // updates validator once the user is set - enabling to save the page entering the current username
    effect(() => {
      this.editForm
        .get('nickname')!
        .setAsyncValidators(this.publicUserService.uniqueNicknameValidator(this.userService.user()?.nickname));
      this.editForm.get('nickname')!.updateValueAndValidity();
    });
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.titleService.setLocation('Profil bearbeiten');
    this.initialLanguage = this.languageService.determineCurrentLang();
    this.email = this.authService.email;

    this.subscriptions.add(
      this.detailSubject$.subscribe(detail => {
        this.editForm.reset(detail);
        this.formInitialized.set(true);
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  save() {
    this.detailSubject$.pipe(first()).subscribe(detail => {
      // merge the detail with the new values from the form
      const user: PhenonetUser = { ...detail, ...this.editForm.value } as PhenonetUser;

      this.userService.upsert('ProfileEditPage.save', user, this.detailId).subscribe(() => {
        void this.router.navigate(['profile']);
      });
    });
  }

  cancel() {
    this.userService.changeLanguage('ProfileEditPage.cancel', this.initialLanguage);
    void this.router.navigate(['profile']);
  }

  changePassword(): void {
    const dialogRef = this.dialog.open(ChangePasswordDialogComponent, {
      width: '615px',
      panelClass: 'phenonet-dialog-component'
    });

    dialogRef.afterClosed().subscribe((result: ChangePasswordData) => {
      if (result) {
        void this.authService.changePassword(result.currentPassword, result.password);
      }
    });
  }

  changeEmail(): void {
    const dialogRef = this.dialog.open(ChangeEmailDialogComponent, {
      width: '615px',
      panelClass: 'phenonet-dialog-component'
    });

    dialogRef.afterClosed().subscribe((result: ChangeEmailData) => {
      if (result) {
        void this.authService.changeEmail(result.email, result.password);
      }
    });
  }

  changeLocale(event: MatSelectChange): void {
    this.userService.changeLanguage('ProfileEditPage.changeLocale', event.value as string);
  }

  isOwner(): boolean {
    return this.authService.uid() === this.detailId;
  }
}
