import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { CATALOG_PRODUCTS } from "@/Core/Data/catalog.data";
import { useStore } from "@/Core/Context/StoreContext";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { Button, EmptyState, ProductCard } from "@/Shared";
import "./WishlistPage.scss";

export const WishlistPage: React.FC = () => {
  const { wishlist, addToCart, setCartDrawerOpen } = useStore();
  const { showToast } = useNotifications();

  const savedProducts = CATALOG_PRODUCTS.filter((p) => wishlist.includes(p.id));

  const moveAllToCart = () => {
    savedProducts.forEach((p) => addToCart(p.id));
    showToast({
      title: "Moved to Basket",
      body: `${savedProducts.length} saved items added for 10-min delivery!`,
      variant: "success",
    });
    setCartDrawerOpen(true);
  };

  return (
    <div className="eco-wishlist bg-slate-50/50 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Saved Wishlist
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {savedProducts.length} organic favorites saved for quick reorder.
            </p>
          </div>
          {savedProducts.length > 0 && (
            <Button
              leftIcon={<ShoppingBag className="w-4 h-4" />}
              onClick={moveAllToCart}
            >
              Add All To Basket
            </Button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-8 h-8" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any organic fruit, dairy, or cold-pressed juice to save it here."
            action={
              <Link to="/shop">
                <Button>Explore Products</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
