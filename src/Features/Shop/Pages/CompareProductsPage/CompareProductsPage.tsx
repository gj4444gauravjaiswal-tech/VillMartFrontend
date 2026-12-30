import { useState } from 'react';
import { Award, Scale, Search, Star } from 'lucide-react';
import { marketplaceService, type ComparedProductDto } from '@/Core/Services/marketplace.service';

export function CompareProductsPage() {
  const [inputIds, setInputIds] = useState('');
  const [products, setProducts] = useState<ComparedProductDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    const ids = inputIds
      .split(',')
      .map((v) => Number(v.trim()))
      .filter((v) => Number.isFinite(v) && v > 0);

    if (ids.length === 0) {
      setError('Enter 2 to 4 product IDs separated by commas (e.g. 1, 2, 3).');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await marketplaceService.compareProducts(ids);
      setProducts(res.data?.data ?? []);
    } catch {
      setError('Could not compare these products. Verify the product IDs and try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const allSpecKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specifications ?? {})))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Scale className="h-6 w-6 text-indigo-600" />
          Compare Products
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Compare prices, ratings, delivery ETA, seller details, and specifications side-by-side to find the best value.
        </p>

        <form onSubmit={handleCompare} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={inputIds}
            onChange={(e) => setInputIds(e.target.value)}
            placeholder="Enter Product IDs (e.g. 1, 2, 3)"
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? 'Comparing...' : 'Compare'}
          </button>
        </form>

        {error && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
            {error}
          </div>
        )}
      </div>

      {products.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="w-44 p-4 font-semibold text-slate-700">Feature</th>
                {products.map((p) => (
                  <th key={p.productId} className="p-4 align-top">
                    <div className="flex flex-col gap-1">
                      {p.isBestValue && (
                        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                          <Award className="h-3.5 w-3.5" />
                          Best Value
                        </span>
                      )}
                      <span className="text-base font-bold text-slate-900">{p.productName}</span>
                      <span className="text-xs font-normal text-slate-500">{p.categoryName ?? 'General'}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4 font-medium text-slate-600">Price</td>
                {products.map((p) => (
                  <td key={p.productId} className="p-4 font-semibold text-slate-900">
                    ₹{p.price}
                    {p.oldPrice && p.oldPrice > p.price && (
                      <span className="ml-2 text-xs font-normal text-slate-400 line-through">
                        ₹{p.oldPrice}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Rating</td>
                {products.map((p) => (
                  <td key={p.productId} className="p-4">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {Number(p.rating).toFixed(1)}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Seller</td>
                {products.map((p) => (
                  <td key={p.productId} className="p-4 text-slate-700">{p.shopName ?? 'VillageMart'}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Estimated Delivery</td>
                {products.map((p) => (
                  <td key={p.productId} className="p-4 text-emerald-700">{p.etaMinutes} min</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Stock</td>
                {products.map((p) => (
                  <td key={p.productId} className="p-4 text-slate-700">
                    {p.stockQuantity > 0 ? `${p.stockQuantity} available` : 'Out of stock'}
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((key) => (
                <tr key={key}>
                  <td className="p-4 font-medium text-slate-600">{key}</td>
                  {products.map((p) => (
                    <td key={p.productId} className="p-4 text-slate-700">
                      {p.specifications?.[key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CompareProductsPage;
