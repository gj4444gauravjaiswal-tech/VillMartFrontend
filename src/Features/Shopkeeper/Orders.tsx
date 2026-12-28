import React from 'react';
import { OrderBoard } from '@/Features/Common/OrderBoard';
import { useShopId } from './useShopId';

const Orders: React.FC = () => {
  const { shopId } = useShopId();
  return <OrderBoard title="Shop Orders" subtitle="Confirm, pack and hand over orders." shopkeeperId={shopId} />;
};

export default Orders;
