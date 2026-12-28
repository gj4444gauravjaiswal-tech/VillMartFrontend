/** Where a user lands after login, based on role. */
export function dashboardPathFor(role?: string | null): string {
  switch (role) {
    case 'Admin':
      return '/admin/dashboard';
    case 'Shopkeeper':
      return '/shopkeeper/dashboard';
    case 'DeliveryPartner':
      return '/delivery/dashboard';
    default:
      return '/user/dashboard';
  }
}
