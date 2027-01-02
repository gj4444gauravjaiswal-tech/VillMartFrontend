import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LocateFixed, MapPin, Navigation, RefreshCw } from 'lucide-react';
import { Alert, Button } from '@/components';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { portalService } from '@/services/portal.service';

interface Coordinates {
  lat: number;
  lng: number;
}

export const DeliveryLocation: React.FC = () => {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [autoShare, setAutoShare] = useState(false);
  const [locating, setLocating] = useState(false);
  const [lastSynced, setLastSynced] = useState('');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const syncOnce = useCallback(() => {
    if (!navigator.geolocation) {
      setAlert({ type: 'error', message: 'Geolocation is not supported in this browser.' });
      return;
    }

    setLocating(true);
    setAlert(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const nextCoords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        setCoords(nextCoords);
        try {
          await portalService.updateDeliveryLocation(nextCoords.lat, nextCoords.lng);
          setLastSynced(new Date().toLocaleTimeString());
          setAlert({ type: 'success', message: 'Your current location is synced.' });
        } catch (error) {
          setAlert({ type: 'error', message: getErrorMessage(error) });
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Allow location access in your browser to show your position on the map.'
            : error.code === error.TIMEOUT
              ? 'Could not get your location in time. Please try again.'
              : 'Could not determine your current location.';
        setAlert({ type: 'error', message });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    );
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(syncOnce, 0);
    return () => window.clearTimeout(initial);
  }, [syncOnce]);

  useEffect(() => {
    if (!autoShare) return;
    const interval = window.setInterval(syncOnce, 30000);
    return () => window.clearInterval(interval);
  }, [autoShare, syncOnce]);

  const mapUrl = useMemo(() => {
    if (!coords) return '';
    const padding = 0.01;
    const params = new URLSearchParams({
      bbox: [
        coords.lng - padding,
        coords.lat - padding,
        coords.lng + padding,
        coords.lat + padding,
      ].join(','),
      layer: 'mapnik',
      marker: `${coords.lat},${coords.lng}`,
    });
    return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
  }, [coords]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Live GPS Location</h1>
        <p className="text-sm text-slate-500">
          View your current position and share updates every 30 seconds while auto-share is on.
        </p>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="space-y-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-2">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime-100 text-lime-700">
              <MapPin className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-slate-900">
                {coords ? `${coords.lat}, ${coords.lng}` : locating ? 'Finding your location…' : 'Location unavailable'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {lastSynced ? `Last synced at ${lastSynced}` : 'Your browser will ask permission to access GPS.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              icon={<LocateFixed className="h-4 w-4" />}
              loading={locating}
              disabled={locating}
              onClick={syncOnce}
            >
              Update Location
            </Button>
            <Button
              variant={autoShare ? 'danger' : 'secondary'}
              disabled={locating}
              onClick={() => setAutoShare((value) => !value)}
            >
              {autoShare ? 'Stop Auto-Share' : 'Start Auto-Share'}
            </Button>
          </div>

          {coords && (
            <a
              href={`https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-lime-700 hover:text-lime-800"
            >
              <Navigation className="h-4 w-4" />
              Open larger map
            </a>
          )}

          <p className="border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
            Map data © OpenStreetMap contributors. Location access requires your browser permission.
          </p>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white p-2 shadow-2xs lg:col-span-3">
          {coords ? (
            <iframe
              title="Map showing your current delivery location"
              src={mapUrl}
              className="h-[320px] w-full rounded-2xl border-0 sm:h-[400px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex h-[320px] flex-col items-center justify-center gap-3 rounded-2xl bg-lime-50 px-6 text-center sm:h-[400px]">
              {locating ? (
                <RefreshCw className="h-8 w-8 animate-spin text-lime-700" />
              ) : (
                <MapPin className="h-9 w-9 text-lime-700" />
              )}
              <p className="text-sm font-bold text-slate-800">
                {locating ? 'Getting your GPS position…' : 'Your map will appear here'}
              </p>
              <p className="max-w-sm text-xs text-slate-500">
                Allow location access when your browser asks. The map uses OpenStreetMap and does not need a paid API key.
              </p>
              {!locating && (
                <Button size="sm" variant="secondary" onClick={syncOnce}>
                  Find my location
                </Button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DeliveryLocation;
