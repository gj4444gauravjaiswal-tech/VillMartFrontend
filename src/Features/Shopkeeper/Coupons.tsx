import React from 'react';
import { CouponManager } from '@/Features/Common/CouponManager';
import { useShopId } from './useShopId';

const Coupons: React.FC = () => {
  const { shopId } = useShopId();
  return (
    <CouponManager
      title="Coupons & Offers"
      subtitle="Offers that apply to your shop."
      shopkeeperId={shopId}
      disabled={!shopId}
    />
  );
};

export default Coupons;
