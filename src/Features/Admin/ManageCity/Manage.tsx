import { Building2 } from 'lucide-react';
import { LocationManager, type LocationConfig } from '@/Features/Common/LocationManager';

// ASSUMPTION: field names follow your Country API. Adjust to match the City controller.
const CONFIG: LocationConfig = {
  entity: 'City',
  plural: 'Cities',
  nameKey: 'cityName',
  listAction: 'GetAllCity',
  deleteInBody: true,
  parent: { entity: 'State', idKey: 'stateId', nameKey: 'st_Name' },
};

export function ManageCity() {
  return <LocationManager config={CONFIG} icon={<Building2 className="w-5 h-5" />} />;
}

export default ManageCity;
