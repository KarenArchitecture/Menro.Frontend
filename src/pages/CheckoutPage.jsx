// src/pages/CheckoutPage.jsx
import React from "react";
import usePageStyles from "../hooks/usePageStyles";
import CheckoutHeader from "../components/checkout/CheckoutHeader";
import CartCard from "../components/checkout/CartCard";
import CheckoutFooter from "../components/checkout/CheckoutFooter";
import EmptyCartMessage from "../components/checkout/EmptyCartMessage";
import { useCart } from "../components/shop/CartContext";
import { checkoutCart } from "../api/cart";
import resolveFileUrl from "../utils/resolveFileUrl";
import useDocumentTitle from "../hooks/useDocumentTitle";
import usePendingOrders from "../hooks/usePendingOrders";
import PendingOrdersCard from "../components/checkout/PendingOrdersCard";

export default function CheckoutPage() {
  useDocumentTitle("تسویه حساب");
  usePageStyles("/styles-checkout.css");
  const cart = useCart();
  const pendingOrders = usePendingOrders();

  const localCart = cart.items.map((item) => ({
    id: item.id,
    key: `${item.foodId}:${item.variantId ?? "default"}`,
    validationMessage: item.validationMessage,
    title: [item.foodName, item.variantName].filter(Boolean).join(" - "),
    img: resolveFileUrl(item.imageUrl, "/images/checkout-pic.png"),
    rating: { score: item.rating ?? 4.5, count: item.voters ?? 0 },
    addons: item.addons,
    hasAddons: (item.availableAddons ?? []).length > 0,
    options: [{
      id: item.id,
      title: item.variantName || "تعداد",
      lineTotal: item.lineTotal,
      qty: item.quantity,
    }],
  }));

  const changeQty = async (itemId, _optionId, delta) => {
    const item = cart.items.find((ci) => ci.id === itemId);
    if (!item) return;
    await cart.setItem({
      foodId: item.foodId,
      variantId: item.variantId,
      quantity: Math.max(0, item.quantity + delta),
      addons: item.quantity + delta > 0 ? item.addons : [],
    });
  };

  const handleConfirmOrder = async (tableLabel) => {
    await cart.flushPending();
    if (cart.items.some(i => i.isAvailable === false)) throw new Error("اقلام ناموجود را از سبد حذف یا دوباره انتخاب کنید.");
    const result = await checkoutCart(
      tableLabel === undefined ? null : tableLabel,
    );
    await cart.refresh();
    return result;
  };

  return (
    <div className="checkout-container" dir="rtl">
      <CheckoutHeader />

      {cart.items.length === 0 ? (
        <EmptyCartMessage />
      ) : (
        <>
          <div className="checkout-cards">
            {localCart.map((item) => (
              <CartCard key={item.key} item={item} onChangeQty={changeQty} />
            ))}
          </div>
          <div className="footer-spacer" aria-hidden="true" />
        </>
      )}

      {/* حالت اول: سبد خالی + سفارش completed-نشده → این کارت کل فوتر رو جایگزین می‌کنه */}
      {cart.items.length === 0 && pendingOrders.length > 0 && (
        <>
          <PendingOrdersCard orders={pendingOrders} variant="empty" />
          <div className="footer-spacer" aria-hidden="true" />
        </>
      )}

      <CheckoutFooter
        total={cart.total}
        discount={0}
        onConfirm={handleConfirmOrder}
        restaurantId={cart.restaurantId}
        restaurantName={cart.restaurantName}
        restaurantSlug={cart.restaurantSlug}
        paymentMethod={cart.paymentMethod}
        hasItems={cart.items.length > 0}
        pendingOrders={pendingOrders}
      />
    </div>
  );
}