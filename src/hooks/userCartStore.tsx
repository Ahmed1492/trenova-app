import { WixClientType } from "@/context/wixContext";
import { cart, currentCart } from "@wix/ecom";
import { WixClient } from "@wix/sdk";
import { create } from "zustand";

type CartItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string; // optional
  variantId?: string; // optional
};

type CartState = {
  cart: currentCart.Cart;

  isLoading: boolean;
  counter: number;

  getCart: (wixClient: WixClientType , isLoggedIn: boolean) => Promise<void>;
  addItem: (
    wixClient: WixClientType ,
    productId: string,
    variantId: string,
    quantity: number,
    isLoggedIn: boolean,
  ) => Promise<void>;

  removeItem: (wixClient: WixClientType, itemId: string) => Promise<void>;
  updateQuantity: (wixClient: WixClientType, itemId: string, quantity: number) => Promise<void>;
  resetCart: (wixClient: WixClientType) => Promise<void>;
  moveGuestCartToUser: (wixClient: WixClientType, lineItems: any[]) => Promise<void>;
};

export const useCartStore = create<CartState>((set) => ({
  cart: [] as currentCart.Cart ,
  isLoading: true,
  counter: 0,

  getCart: async (wixClient, isLoggedIn) => {
    try {
      const fetchedCart = await wixClient?.currentCart?.getCurrentCart();
      set({
        cart: fetchedCart || ([] as currentCart.Cart),
        isLoading: false,
        counter: fetchedCart?.lineItems?.length || 0,
      });
    } catch (error) {
      console.log(error);
    } finally {
      set({
        isLoading: false,
      });
    }
  },

  addItem: async (wixClient, productId, variantId, quantity, isLoggedIn) => {
    set((state) => ({ ...state, isLoading: true }));

    const lineItem = {
      catalogReference: {
        appId: process.env.NEXT_PUBLIC_WIX_APP_ID,
        catalogItemId: productId,
        ...(variantId && { options: { variantId } }),
      },
      quantity,
    };

    let response;

    try {
      response = await wixClient.currentCart.addToCurrentCart({
        lineItems: [lineItem],
      });

      set({
        cart: response.cart,
        counter: response.cart?.lineItems?.length,
        isLoading: false,
      });
    } catch (err) {
      console.error("Failed to add item:", err);
      set({ isLoading: false });
      throw err; // let the button show the failure instead of "Added"
    } finally {
      set({ isLoading: false }); // Always clear loading
    }
  },

  // Called once after login with the visitor cart's items (read before the
  // session switched). It used to run every time the cart drawer opened and
  // added the same items again each time.
  moveGuestCartToUser: async (wixClient, lineItems) => {
    localStorage.removeItem("guestCart"); // left over from the old approach
    if (!lineItems?.length) return;
    try {
      await wixClient.currentCart.addToCurrentCart({ lineItems });
    } catch (err) {
      console.error("Error moving guest cart:", err);
    }
  },
  removeItem: async (wixClient, itemId) => {
    set({ isLoading: true });

    if (!wixClient || !wixClient.currentCart) {
      console.error("Invalid wixClient or currentCart is undefined");
      set({ isLoading: false });
      return;
    }

    try {
      const response =
        await wixClient.currentCart.removeLineItemsFromCurrentCart([itemId]);

      if (response?.cart) {
        set({
          cart: response.cart,
          counter: response.cart.lineItems?.length || 0,
          isLoading: false,
        });
      } else {
        console.warn("No cart returned in removeItem response");
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Error removing item from cart:", error);
      set({ isLoading: false });
    }
  },
  // No page-wide loading state here, so the list doesn't flash while one row updates
  updateQuantity: async (wixClient, itemId, quantity) => {
    if (quantity < 1) return;
    const response = await wixClient.currentCart.updateCurrentCartLineItemQuantity([
      { _id: itemId, quantity },
    ]);
    if (response?.cart) {
      set({ cart: response.cart, counter: response.cart.lineItems?.length || 0 });
    }
  },
  resetCart: async (wixClient) => {
    set({ isLoading: true });

    try {
      const current = await wixClient?.currentCart?.getCurrentCart();

      const lineItemIds = (current?.lineItems
        ?.map((item) => item._id)
        .filter(Boolean) || []) as string[];

      if (lineItemIds.length > 0) {
        const response =
          await wixClient.currentCart.removeLineItemsFromCurrentCart(
            lineItemIds,
          );

        set({
          cart: response.cart,
          counter: response.cart?.lineItems?.length || 0,
          isLoading: false,
        });
      } else {
        set({
          cart: current,
          counter: 0,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error("Failed to reset cart:", error);
      set({ isLoading: false });
    }
  },
}));
