import { useAuth } from '@/Core/Context/useAuth';
import { villageMartApi } from '@/Core/Services/villagemart.service';
import { useLoad } from '@/Shared/Components/Panel';

/**
 * Numeric id of the signed-in shop. Pages must not list or save anything while it is
 * unknown, otherwise the API would answer with every shop's data.
 */
export function useShopId() {
  const { user } = useAuth();
  const known = user?.shopkeeperId ?? null;
  const shop = useLoad(
    async () => (known ? null : ((await villageMartApi.getMyShop())?.numericId ?? null)),
    null as number | null,
    [known],
  );
  const shopId = known ?? shop.data;
  return { shopId, loading: !known && shop.loading, missing: !shopId && !shop.loading };
}
