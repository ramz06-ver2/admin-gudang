import { useQuery } from "@tanstack/react-query";
import { supabaseClient } from "../../shared/lib/supabaseClient";
import { TABLES } from "../../shared/lib/constants";
import { USE_MOCK } from "../../shared/lib/config";
import { QUERY_KEYS, STALE_TIMES } from "../../shared/lib/queryKeys";
import { mockProducts } from "../../mocks/products";
import { mapProduct } from "../../shared/lib/mappers";
import type { Product } from "../../shared/types";

export const useProducts = (category?: string) => {
  const { data, isLoading, refetch } = useQuery<Product[]>({
    queryKey: QUERY_KEYS.products(category),
    staleTime: STALE_TIMES.PRODUCTS,
    queryFn: async () => {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 300));
        const filtered = category
          ? mockProducts.filter((p) => p.category === category)
          : mockProducts;
        return [...filtered].sort((a, b) => b.stock - a.stock);
      }

      const PAGE_SIZE = 1000;
      const allRows: Record<string, unknown>[] = [];
      let from = 0;

      for (let guard = 0; guard < 50; guard += 1) {
        let query = supabaseClient
          .from(TABLES.products)
          .select("*")
          // Urutkan berdasarkan stok terbanyak terlebih dahulu
          .order("stok", { ascending: false })
          .order("nama", { ascending: true });

        if (category) {
          query = query.eq("kategori", category);
        }

        const hasRange = typeof query?.range === "function";
        const { data: chunk, error } = hasRange
          ? await query.range(from, from + PAGE_SIZE - 1)
          : await query;

        if (error) throw error;
        const rows = (chunk as Record<string, unknown>[] | null) ?? [];
        allRows.push(...rows);
        if (!hasRange || rows.length < PAGE_SIZE) break;
        from += PAGE_SIZE;
      }

      return allRows.map(mapProduct);
    },
  });

  return {
    products: data ?? [],
    isLoading,
    refetch,
  };
};