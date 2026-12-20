// Student feature routes, mounted at /student; the auth and STUDENT role guards are inherited from the parent route.
import { Routes } from '@angular/router';

export const STUDENT_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Dashboard',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'subjects',
    title: 'Subjects',
    loadComponent: () => import('./subjects/subjects').then((m) => m.Subjects),
  },
  {
    path: 'subjects/:id',
    title: 'Subject',
    loadComponent: () =>
      import('./subjects/subject-detail/subject-detail').then((m) => m.SubjectDetail),
  },
  {
    path: 'slots/:id',
    title: 'Slot',
    loadComponent: () => import('./slots/slot-detail/slot-detail').then((m) => m.SlotDetail),
  },
  {
    path: 'packages/:id',
    title: 'Package',
    loadComponent: () =>
      import('./packages/package-detail/package-detail').then((m) => m.PackageDetail),
  },
  {
    path: 'slots',
    title: 'Find a slot',
    loadComponent: () => import('./slots/slots').then((m) => m.Slots),
  },
  {
    path: 'bookings',
    title: 'My bookings',
    loadComponent: () => import('./bookings/bookings').then((m) => m.Bookings),
  },
  {
    path: 'packages',
    title: 'Credit packages',
    loadComponent: () => import('./packages/packages').then((m) => m.Packages),
  },
  {
    path: 'credits',
    title: 'Credits',
    loadComponent: () => import('./credits/credits').then((m) => m.Credits),
  },
];
