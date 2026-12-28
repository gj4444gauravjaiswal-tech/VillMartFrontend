import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import './index.css';
import { AuthProvider } from './Core/Context/AuthProvider';
import { NotificationProvider } from './Core/Context/NotificationProvider';
import { StoreProvider } from './Core/Context/StoreProvider';
import { ToastContainer } from './Shared/Components/NotificationCenter';
import { router } from './Routes/app.routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <NotificationProvider>
        <StoreProvider>
          <ToastContainer />
          <RouterProvider router={router} />
        </StoreProvider>
      </NotificationProvider>
    </AuthProvider>
  </StrictMode>,
);
