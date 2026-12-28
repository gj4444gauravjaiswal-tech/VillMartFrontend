import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';

// Guards (kaun andar aa sakta hai)
import { ProtectedRoute, RoleRoute } from '@/Core';

// Layouts (page ke charon taraf ka frame: navbar etc. -> andar <Outlet />)
import {
  AdminLayout,
  AuthLayout,
  DeliveryLayout,
  HomeLayout,
  ShopkeeperLayout,
  UsersLayout,
} from '@/Layouts';

// Pages -- har module apne index.ts se
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from '@/Features/Auth';
import { HomePage, AboutPage, ContactPage, BecomeSellerPage } from '@/Features/Home';
import {
  ShopPage,
  ProductDetailPage,
  CartPage,
  WishlistPage,
  CheckoutPage,
  OrdersPage,
} from '@/Features/Shop';
import {
  AdminCommissions,
  AdminDashboard,
  ManageCategories,
  ManageCity,
  ManageCountry,
  ManageCoupons,
  ManageOrders,
  ManageProducts,
  ManageShopkeepers,
  ManageState,
  ManageUsers,
} from '@/Features/Admin';
import DeliveryDashboard from '@/Features/Delivery/DeliveryDashboard';
import {
  ShopkeeperDashboard,
  ShopCoupons,
  ShopCustomers,
  ShopOrders,
  ShopProducts,
  ShopProfile,
} from '@/Features/Shopkeeper';
import { UserDashboard, UserPayments, UserProfile, UserSettings } from '@/Features/Users';
import { AdminPage, ForbiddenPage, NotFoundPage } from '@/Pages';

// ---------------------------------------------------------------- AUTH
const authRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
];

// ---------------------------------------------------------------- HOME & QUICK-COMMERCE STOREFRONT
const homeRoutes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/shop', element: <ShopPage /> },
  { path: '/shop/:category', element: <ShopPage /> },
  { path: '/product/:slug', element: <ProductDetailPage /> },
  { path: '/cart', element: <CartPage /> },
  { path: '/wishlist', element: <WishlistPage /> },
  { path: '/checkout', element: <CheckoutPage /> },
  { path: '/orders', element: <OrdersPage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/contact', element: <ContactPage /> },
  { path: '/become-seller', element: <BecomeSellerPage /> },
];

// ---------------------------------------------------------------- ADMIN  (/admin/...)
const adminRoutes: RouteObject[] = [
  { index: true, element: <AdminPage /> },
  { path: 'dashboard', element: <AdminDashboard /> },
  { path: 'commissions', element: <AdminCommissions /> },
  { path: 'country', element: <ManageCountry /> },
  { path: 'users', element: <ManageUsers /> },
  { path: 'shopkeepers', element: <ManageShopkeepers /> },
  { path: 'categories', element: <ManageCategories /> },
  { path: 'products', element: <ManageProducts /> },
  { path: 'orders', element: <ManageOrders /> },
  { path: 'coupons', element: <ManageCoupons /> },
  { path: 'state', element: <ManageState /> },
  { path: 'city', element: <ManageCity /> },
];

// ---------------------------------------------------------------- SHOPKEEPER  (/shopkeeper/...)
const shopkeeperRoutes: RouteObject[] = [
  { index: true, element: <Navigate to="/shopkeeper/dashboard" replace /> },
  { path: 'dashboard', element: <ShopkeeperDashboard /> },
  { path: 'profile', element: <ShopProfile /> },
  { path: 'products', element: <ShopProducts /> },
  { path: 'orders', element: <ShopOrders /> },
  { path: 'customers', element: <ShopCustomers /> },
  { path: 'coupons', element: <ShopCoupons /> },
];

// ---------------------------------------------------------------- USER  (/user/...)
const userRoutes: RouteObject[] = [
  { index: true, element: <Navigate to="/user/dashboard" replace /> },
  { path: 'dashboard', element: <UserDashboard /> },
  { path: 'orders', element: <OrdersPage /> },
  { path: 'payments', element: <UserPayments /> },
  { path: 'profile', element: <UserProfile /> },
  { path: 'settings', element: <UserSettings /> },
];

// ---------------------------------------------------------------- ROUTER
export const router = createBrowserRouter([
  // 1) PUBLIC: Storefront + Auth
  { element: <HomeLayout />, children: homeRoutes },
  { element: <AuthLayout />, children: authRoutes },

  // 2) LOGGED-IN: Protected Panels
  {
    element: <ProtectedRoute />,
    children: [
      { path: 'user', element: <UsersLayout />, children: userRoutes },
      {
        element: <RoleRoute allowedRoles={['Admin']} />,
        children: [{ path: 'admin', element: <AdminLayout />, children: adminRoutes }],
      },
      {
        element: <RoleRoute allowedRoles={['Shopkeeper']} />,
        children: [{ path: 'shopkeeper', element: <ShopkeeperLayout />, children: shopkeeperRoutes }],
      },
      {
        element: <RoleRoute allowedRoles={['DeliveryPartner', 'Admin']} />,
        children: [
          {
            path: 'delivery',
            element: <DeliveryLayout />,
            children: [
              { index: true, element: <Navigate to="/delivery/dashboard" replace /> },
              { path: 'dashboard', element: <DeliveryDashboard /> },
            ],
          },
        ],
      },
    ],
  },

  // 3) Error pages
  { path: '/forbidden', element: <ForbiddenPage /> },
  { path: '*', element: <NotFoundPage /> },
]);
