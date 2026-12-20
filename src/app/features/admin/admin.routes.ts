// Admin feature routes, mounted at /admin. Guards are inherited from the parent route in app.routes.ts.
import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Admin dashboard',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'subjects',
    title: 'Manage subjects',
    loadComponent: () => import('./subjects/subjects').then((m) => m.AdminSubjects),
  },
  {
    path: 'slots',
    title: 'Manage slots',
    loadComponent: () => import('./slots/slots').then((m) => m.AdminSlots),
  },
  {
    path: 'packages',
    title: 'Manage packages',
    loadComponent: () => import('./packages/packages').then((m) => m.AdminPackages),
  },
  {
    path: 'bookings',
    title: 'Complete bookings',
    loadComponent: () => import('./bookings/bookings').then((m) => m.AdminBookings),
  },
  {
    path: 'all-bookings',
    title: 'All bookings',
    loadComponent: () => import('./all-bookings/all-bookings').then((m) => m.AdminAllBookings),
  },
  {
    path: 'users',
    title: 'Users',
    loadComponent: () => import('./users/users').then((m) => m.AdminUsers),
  },
];
