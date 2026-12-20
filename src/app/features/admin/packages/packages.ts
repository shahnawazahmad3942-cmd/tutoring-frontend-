// Admin credit-packages page: list active and inactive packages, create/edit via a typed form, deactivate with confirmation.
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CreditPackageService } from '../../../core/services/credit-package.service';
import { CreditPackageRequest, CreditPackageResponse } from '../../../core/models/domain.models';
import { toApiError } from '../../../core/models/api-error';
import { notBlank } from '../../../shared/validators/not-blank';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../../shared/components/error-state/error-state';
import { LoadingState } from '../../../shared/components/loading-state/loading-state';
import { PageHeader } from '../../../shared/components/page-header/page-header';

/** Mirrors @Digits(integer=8, fraction=2): at most two decimal places. */
export function maxTwoDecimals(c: AbstractControl): ValidationErrors | null {
  const v = c.value;
  if (typeof v !== 'number') return null;
  return Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? null : { decimals: true };
}
/** Mirrors @Min(1) on an Integer. */
export function wholeNumber(c: AbstractControl): ValidationErrors | null {
  const v = c.value;
  return typeof v === 'number' && !Number.isInteger(v) ? { whole: true } : null;
}

@Component({
  selector: 'app-admin-packages',
  imports: [
    RouterLink,
    CurrencyPipe,
    ReactiveFormsModule,
    EmptyState,
    ErrorState,
    LoadingState,
    PageHeader,
  ],
  templateUrl: './packages.html',
  styleUrl: '../admin-common.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPackages {
  private readonly api = inject(CreditPackageService);

  protected readonly packages = signal<CreditPackageResponse[] | null>(null);
  protected readonly loadError = signal<string | null>(null);
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<number | null>(null);
  protected readonly saving = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly confirmingId = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank, Validators.maxLength(255)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    price: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
      Validators.max(99999999.99),
      maxTwoDecimals,
    ]),
    credits: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      wholeNumber,
    ]),
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loadError.set(null);
    this.api.listAll().subscribe({
      next: (list) => this.packages.set(list),
      error: (e) => this.loadError.set(toApiError(e).message),
    });
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', description: '', price: null, credits: null });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(p: CreditPackageResponse): void {
    this.editingId.set(p.id);
    this.form.reset({
      name: p.name,
      description: p.description ?? '',
      price: p.price,
      credits: p.credits,
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    const v = this.form.getRawValue();
    const req: CreditPackageRequest = {
      name: v.name.trim(),
      description: v.description.trim() || null,
      price: v.price as number,
      credits: v.credits as number,
    };
    const id = this.editingId();
    this.saving.set(true);
    this.formError.set(null);
    (id === null ? this.api.create(req) : this.api.update(id, req)).subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.load();
      },
      error: (e) => {
        this.saving.set(false);
        this.formError.set(toApiError(e).message);
      },
    });
  }

  protected askDeactivate(id: number): void {
    this.actionError.set(null);
    this.confirmingId.set(id);
  }

  protected cancelDeactivate(): void {
    this.confirmingId.set(null);
  }

  protected deactivate(id: number): void {
    this.api.deactivate(id).subscribe({
      next: () => {
        this.confirmingId.set(null);
        this.load();
      },
      error: (e) => {
        this.confirmingId.set(null);
        this.actionError.set(toApiError(e).message);
      },
    });
  }
}
