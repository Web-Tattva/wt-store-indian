"use client";

import Link from "next/link";

import { Icon } from "@/components/primitives/icon";
import { useStore } from "@/components/store/store-provider";

export function HeaderStoreActions() {
  const { cartCount, wishlist, openCart, storeUi } = useStore();

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/search"
        aria-label={storeUi.searchLabel}
        className="inline-flex size-10 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
      >
        <Icon name="search" className="size-4.5" />
      </Link>

      <Link
        href="/wishlist"
        aria-label={storeUi.wishlistLabel}
        className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
      >
        <Icon name="heart" className="size-4.5" />
        {wishlist.length > 0 ? (
          <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {wishlist.length}
          </span>
        ) : null}
      </Link>

      <button
        type="button"
        onClick={openCart}
        aria-label={storeUi.cartLabel}
        className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-accent hover:text-foreground"
      >
        <Icon name="shopping-bag" className="size-4.5" />
        {cartCount > 0 ? (
          <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {cartCount}
          </span>
        ) : null}
      </button>
    </div>
  );
}
