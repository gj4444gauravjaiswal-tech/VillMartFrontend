import { Link } from 'react-router-dom';
import "./NotFoundPage.scss";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center bg-slate-50">
      <p className="text-7xl sm:text-8xl font-black text-lime-600">404</p>
      <h1 className="text-2xl font-extrabold text-slate-900">Page not found</h1>
      <p className="text-sm text-slate-500 max-w-sm">The page you are looking for has moved or does not exist.</p>
      <Link to="/" className="px-5 py-3 rounded-xl bg-lime-600 hover:bg-lime-700 text-white text-sm font-bold">
        Back to home
      </Link>
    </div>
  );
}
