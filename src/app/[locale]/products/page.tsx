"use client";

import React from "react";
import { PackageOpen } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { getWebsiteItems, ItemResource, PaginationMeta } from "@/actions/finance/item.actions";
import ProductCard from "@/components/layout/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const PER_PAGE = 12;

export default function ProductsPage() {
  const t = useTranslations();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [items, setItems] = React.useState<ItemResource[]>([]);
  const [meta, setMeta] = React.useState<PaginationMeta | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    getWebsiteItems(page, PER_PAGE).then((result) => {
      if (!active) return;
      if (result.success) {
        setItems(result.data.data);
        setMeta(result.data.meta ?? null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [page]);

  const lastPage = meta?.last_page ?? 1;

  const pageNumbers = React.useMemo(() => {
    const start = Math.max(1, page - 2);
    const end = Math.min(lastPage, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [page, lastPage]);

  return (
    <div className="min-h-[80vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        <header className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            {t("shop.products", { defaultValue: "Products" })}
          </h1>
        </header>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: PER_PAGE }).map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed py-20 text-center">
            <PackageOpen className="h-10 w-10 text-muted-foreground/60" />
            <p className="text-muted-foreground">
              {t("shop.no_products", { defaultValue: "No products available." })}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {!loading && lastPage > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href={`/${locale}/products?page=${Math.max(1, page - 1)}`}
                />
              </PaginationItem>
              {pageNumbers.map((num) => (
                <PaginationItem key={num}>
                  <PaginationLink
                    href={`/${locale}/products?page=${num}`}
                    isActive={num === page}
                  >
                    {num}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href={`/${locale}/products?page=${Math.min(lastPage, page + 1)}`}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  );
}
