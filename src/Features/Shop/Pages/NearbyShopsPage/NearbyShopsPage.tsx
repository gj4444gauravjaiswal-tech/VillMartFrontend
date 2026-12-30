import { useEffect, useState } from 'react';
import { Clock, MapPin, Navigation, Store, Star, Truck } from 'lucide-react';
import { marketplaceService, type NearbyShopDto } from '@/Core/Services/marketplace.service';

export function NearbyShopsPage() {
  const [shops, setShops] = useState<NearbyShopDto[]>([]);
  const [onlyDeliverable, setOnlyDeliverable] = useState(false);
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShops = async (lat?: number, lng?: number, deliverableOnly = onlyDeliverable) => {
    setLoading(true);
    setError(null);
    try {
      const res = await marketplaceService.getNearbyShops(lat, lng, deliverableOnly);
      setShops(res.data?.data ?? []);
    } catch {
      setError('Could not load nearby shops yet. Ensure the V3 SQL schema script has been run.');
      setShops([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadShops(coords.lat, coords.lng, onlyDeliverable);
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyDeliverable]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(next);
        void loadShops(next.lat, next.lng, onlyDeliverable);
      },
      () => setError('Location permission denied. Showing all registered shops instead.')
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
            <Store className="h-6 w-6 text-emerald-600" />
            Nearby Shops
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Nearby deliverable shops are shown first. All other shops remain visible so you can explore every product.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={detectLocation}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Navigation className="h-4 w-4" />
            Use My Location
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={onlyDeliverable}
              onChange={(e) => setOnlyDeliverable(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-600"
            />
            Deliverable only
          </label>
        </div>
      </div>

      {coords.lat !== undefined && (
        <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5" />
          Using coordinates: {coords.lat.toFixed(4)}, {coords.lng?.toFixed(4)}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : shops.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          No shops found for this filter.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => (
            <div
              key={shop.shopkeeperId}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold text-slate-900">{shop.shopName}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      shop.isDeliverable
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {shop.isDeliverable ? 'Deliverable' : 'Out of range'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-4 w-4 text-amber-500" />
                    {Number(shop.rating).toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {Number(shop.distanceKm).toFixed(2)} km
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-4 w-4 text-emerald-500" />
                    {shop.estimatedMinutes} min
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  <Truck className="h-3.5 w-3.5" />
                  {shop.deliveryModeLabel}
                </span>
                <span className="text-xs text-slate-500">Radius: {shop.deliveryRadiusKm} km</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default NearbyShopsPage;
