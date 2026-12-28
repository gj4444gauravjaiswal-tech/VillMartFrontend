import { Map } from 'lucide-react';
import { LocationManager, type LocationConfig } from '@/Features/Common/LocationManager';

// ASSUMPTION: field names follow your Country API. Adjust to match the State controller.
const CONFIG: LocationConfig = {
  entity: 'State',
  plural: 'States',
  nameKey: 'st_Name',
  listAction: 'Get-All-State',
  parent: { entity: 'Country', idKey: 'con_Id', nameKey: 'con_Name' },
};

export function ManageState() {
  return <LocationManager config={CONFIG} icon={<Map className="w-5 h-5" />} />;
}

export default ManageState;
