import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import "./ForbiddenPage.scss";

export function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center bg-slate-50">
      <span className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center">
        <ShieldAlert className="w-9 h-9" />
      </span>
      <h1 className="text-3xl font-extrabold text-slate-900">403 — Not allowed</h1>
      <p className="text-sm text-slate-500 max-w-sm">Your account does not have permission to open this page.</p>
      <Link to="/" className="px-5 py-3 rounded-xl bg-lime-600 hover:bg-lime-700 text-white text-sm font-bold">
        Back to home
      </Link>
    </div>
  );
}
