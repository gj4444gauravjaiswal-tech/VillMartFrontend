import React from 'react';
import { OrderBoard } from '@/Features/Common/OrderBoard';

export const ManageOrders: React.FC = () => (
  <OrderBoard title="All Orders" subtitle="Assign riders and track order status across every shop." canAssignRider />
);

export default ManageOrders;
