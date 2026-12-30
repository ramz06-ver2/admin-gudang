import { useQuery } from "@tanstack/react-query";
import { supabaseClient } from "../../shared/lib/supabaseClient";
import { TABLES } from "../../shared/lib/constants";
import { USE_MOCK } from "../../shared/lib/config";
import { QUERY_KEYS, STALE_TIMES } from "../../shared/lib/queryKeys";
import { mockProducts } from "../../mocks/products";
import { mapProduct } from "../../shared/lib/mappers";
import {
  scoreSmartMatch,
  tokenizeQuery,
} from "../../shared/lib/smartSearch";
import type { Product } from "../../shared/types";

const sanitizePostgrestToken = (str: string) =>
  str.replace(/[%_(),\\'"]/g, "").trim();

const rankProducts = (products: Product[], keyword: string, limit: number) => {
  if (!keyword.trim()) return products.slice(0, limit);
  return products
    .map((p) => ({
      product: p,
      score: scoreSmartMatch(
        [p.name, p.size, p.specification, p.code, p.category, p.unit],
        keyword,
      ),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.product);
};

export const useProductSearch = (keyword: string, limit = 30) => {
  const trimmed = keyword.trim();

  const { data, isLoading, refetch } = useQuery<Product[]>({
    queryKey: QUERY_KEYS.productSearch(trimmed, limit),
    queryFn: async () => {
      if (USE_MOCK) {
        return rankProducts(mockProducts, trimmed, limit);
      }

      if (!trimmed) {
        const { data, error } = await supabaseClient
          .from(TABLES.products)
          .select("*")
          .limit(limit)
          .order("nama", { ascending: true });
        if (error) throw error;
        return (data ?? []).map(mapProduct);
      }

      const tokens = tokenizeQuery(trimmed)
        .map((t) => sanitizePostgrestToken(t))
        .filter(Boolean);

      let query = supabaseClient
        .from(TABLES.products)
        .select("*")
        .limit(Math.max(limit * 4, 120))
        .order("nama", { ascending: true });

      if (tokens.length > 0) {
        const orConditions = tokens
          .map(
            (w) =>
              `nama.ilike.%${w}%,ukuran.ilike.%${w}%,spesifikasi.ilike.%${w}%,kode.ilike.%${w}%`,
          )
          .join(",");
        query = query.or(orConditions);
      }

      const { data, error } = await query;
      if (error) throw error;
      const mapped = (data ?? []).map(mapProduct);
      return rankProducts(mapped, trimmed, limit);
    },
    staleTime: STALE_TIMES.PRODUCT_SEARCH,
  });

  return { products: data ?? [], isLoading, refetch };
};
