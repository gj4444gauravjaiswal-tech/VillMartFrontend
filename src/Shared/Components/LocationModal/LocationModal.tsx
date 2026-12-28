import React from 'react';
import { MapPin, Navigation, Zap, Check } from 'lucide-react';
import { DELIVERY_HUBS } from '@/Core/Data/catalog.data';
import { useStore } from '@/Core/Context/StoreContext';
import { useNotifications } from '@/Core/Context/NotificationContext';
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
    selectHub,
    selectHubByPincode,
  } = useStore();
  const { showToast } = useNotifications();

  const { values, errors, handleChange, handleBlur, validateAll, resetForm } = useForm({
    initialValues: { pincode: '' },
    schema: FORM_SCHEMAS.pincodeLookup,
  });

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;
    const hub = selectHubByPincode(values.pincode.trim());
    showToast({
      title: 'Delivery Location Updated',
      body: `Delivering in ${hub.etaMinutes} mins to ${hub.area} (${hub.pincode})`,
      variant: 'success',
    });
    resetForm();
    setLocationModalOpen(false);
  };

  const handleDetectLocation = () => {
    const hub = DELIVERY_HUBS[0];
    selectHub(hub.id);
    showToast({
      title: 'GPS Location Detected',
      body: `Connected to ${hub.hubName} (${hub.etaMinutes} min delivery)`,
      variant: 'success',
    });
    setLocationModalOpen(false);
  };

  return (
    <Modal
      isOpen={isLocationModalOpen}
      onClose={() => setLocationModalOpen(false)}
      title="Select Delivery Location"
      subtitle="We deliver fresh organic groceries in 10 minutes from your nearest dark store."
      size="md"
    >
      <div className="space-y-5">
        {/* GPS Quick Detect */}
        <Button
          variant="outline"
          fullWidth
          leftIcon={<Navigation className="w-4 h-4 text-lime-600" />}
          onClick={handleDetectLocation}
        >
          Detect My Current Location (GPS)
        </Button>

        {/* Pincode Form (using reusable FormInput + single-file validation) */}
        <form onSubmit={handlePincodeSubmit} noValidate className="flex items-start gap-2.5">
          <FormInput
            name="pincode"
            label="Enter Postal / PIN Code"
            placeholder="e.g. 560038 or 78701"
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

        {/* Express Dark Store Hubs */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Available Express Hubs
          </p>
          <div className="space-y-2">
            {DELIVERY_HUBS.map((hub) => {
              const active = selectedHub.id === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => {
                    selectHub(hub.id);
                    showToast({
                      title: 'Hub Switched',
                      body: `${hub.area} • ${hub.etaMinutes} mins express ETA`,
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
                    <p className="text-sm font-bold text-slate-900">
                      {hub.area}, {hub.city}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {hub.hubName} • PIN {hub.pincode}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-lime-700 bg-lime-100 px-2.5 py-1 rounded-full">
                      <Zap className="w-3 h-3 fill-lime-600" />
                      {hub.etaMinutes}m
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
        </div>
      </div>
    </Modal>
  );
};
