// Cross-field validators for the change-password form (match + must differ), limits mirror RegisterRequest.
import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Error `mismatch` on the group when newPassword and confirmPassword differ (only once both are filled). */
export function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const n = group.get('newPassword')?.value as string;
  const c = group.get('confirmPassword')?.value as string;
  return c && n !== c ? { mismatch: true } : null;
}

/** Error `sameAsCurrent` on the group when the new password equals the current one. */
export function newDiffersFromCurrent(group: AbstractControl): ValidationErrors | null {
  const cur = group.get('currentPassword')?.value as string;
  const n = group.get('newPassword')?.value as string;
  return n && cur === n ? { sameAsCurrent: true } : null;
}
