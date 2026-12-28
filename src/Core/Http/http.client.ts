import axios from 'axios';
import { environment } from '../Enviornment/Enviornment';
import { setupAuthInterceptors } from '../Interceptors/auth.interceptor';

/** The one axios instance the whole app uses. */
export const http = axios.create({
  baseURL: environment.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
});

setupAuthInterceptors(http);