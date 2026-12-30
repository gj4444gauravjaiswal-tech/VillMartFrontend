import React, { useEffect, useState } from 'react';
import { MapPin, Navigation, Zap, Check } from 'lucide-react';
import { useStore } from '@/Core/Context/StoreContext';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { marketplaceService, type NearbyShopDto } from '@/Core/Services/marketplace.service';
import { Modal } from '@/Shared/Components/Modal';
import { Button } from '@/Shared/Components/Button';
import { FormInput, useForm } from '@/Shared/Components/Forms';
import { FORM_SCHEMAS } from '@/Shared/Validation/formValidation';
import './LocationModal.scss';

export const LocationModal: React.FC = () => {
  const {
    isLocationModalOpen,
    setLocationModalOpen,
    selectedHub,
    selectHubByPincode,
  } = useStore();
  const { showToast } = useNotifications();
  const [nearbyShops, setNearbyShops] = useState<NearbyShopDto[]>([]);
  const [loadingShops, setLoadingShops] = useState(false);

  const { values, errors, handleChange, handleBlur, validateAll, resetForm } = useForm({
    initialValues: { pincode: '' },
    schema: FORM_SCHEMAS.pincodeLookup,
  });

  useEffect(() => {
    if (!isLocationModalOpen) return;
    let active = true;
    const id = window.setTimeout(() => {
      setLoadingShops(true);
      marketplaceService
        .getNearbyShops()
        .then((res) => {
          if (!active) return;
          const list = res.data?.data;
          setNearbyShops(Array.isArray(list) ? list : []);
        })
        .catch(() => {
          if (active) setNearbyShops([]);
        })
        .finally(() => {
          if (active) setLoadingShops(false);
        });
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [isLocationModalOpen]);

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;
    const hub = selectHubByPincode(values.pincode.trim());
    showToast({
      title: 'Delivery Location Updated',
      body: `Delivering to ${hub.area} (${hub.pincode})`,
      variant: 'success',
    });
    resetForm();
    setLocationModalOpen(false);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast({
        title: 'GPS unavailable',
        body: 'Enter your PIN code below to check serviceability.',
        variant: 'warning',
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        marketplaceService
          .getNearbyShops(latitude, longitude, true)
          .then((res) => {
            const shops = res.data?.data ?? [];
            setNearbyShops(shops);
            if (shops.length > 0) {
              const nearest = shops[0];
              selectHubByPincode(
                selectedHub.pincode || 'GPS',
                `${nearest.shopName} (${nearest.distanceKm.toFixed(1)} km)`,
              );
              showToast({
                title: 'Location Detected',
                body: `Nearest shop: ${nearest.shopName} (~${nearest.estimatedMinutes} mins)`,
                variant: 'success',
              });
              setLocationModalOpen(false);
            } else {
              showToast({
                title: 'Location Detected',
                body: 'No active shops found within immediate radius. Enter a PIN code to browse.',
                variant: 'info',
              });
            }
          })
          .catch(() => {
            showToast({
              title: 'Could not check nearby shops',
              body: 'Please enter your PIN code below.',
              variant: 'error',
            });
          });
      },
      () => {
        showToast({
          title: 'Permission denied',
          body: 'Allow location access or enter your PIN code manually.',
          variant: 'warning',
        });
      },
    );
  };

  return (
    <Modal
      isOpen={isLocationModalOpen}
      onClose={() => setLocationModalOpen(false)}
      title="Select Delivery Location"
      subtitle="See nearby VillageMart shops and real-time delivery estimates."
      size="md"
    >
      <div className="space-y-5">
        <Button
          variant="outline"
          fullWidth
          leftIcon={<Navigation className="w-4 h-4 text-lime-600" />}
          onClick={handleDetectLocation}
        >
          Detect My Current Location (GPS)
        </Button>

        <form onSubmit={handlePincodeSubmit} noValidate className="flex items-start gap-2.5">
          <FormInput
            name="pincode"
            label="Enter Postal / PIN Code"
            placeholder="e.g. 226010"
            value={values.pincode}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.pincode}
            leftIcon={<MapPin className="w-4 h-4" />}
          />
          <Button type="submit" size="md" className="mt-6 shrink-0">
            Check
          </Button>
        </form>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Nearby Verified Shops
          </p>
          {loadingShops ? (
            <p className="text-xs text-slate-500 py-4 text-center">Loading nearby shops…</p>
          ) : nearbyShops.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center rounded-xl bg-slate-50">
              No shops available right now. Enter a PIN code to continue browsing.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {nearbyShops.map((shop) => {
                const active = selectedHub.area.includes(shop.shopName);
                return (
                  <button
                    key={shop.shopkeeperId}
                    type="button"
                    onClick={() => {
                      selectHubByPincode(selectedHub.pincode || 'LOCAL', shop.shopName);
                      showToast({
                        title: 'Shop Selected',
                        body: `${shop.shopName} • ~${shop.estimatedMinutes} mins ETA`,
                        variant: 'info',
                      });
                      setLocationModalOpen(false);
                    }}
                    className={`eco-location-modal__hub w-full text-left p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? 'border-lime-600 bg-lime-50/70'
                        : 'border-slate-100 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{shop.shopName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {shop.deliveryModeLabel} • {shop.distanceKm.toFixed(1)} km away
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-lime-700 bg-lime-100 px-2.5 py-1 rounded-full">
                        <Zap className="w-3 h-3 fill-lime-600" />
                        {shop.estimatedMinutes}m
                      </span>
                      {active && (
                        <span className="w-6 h-6 rounded-full bg-lime-600 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
