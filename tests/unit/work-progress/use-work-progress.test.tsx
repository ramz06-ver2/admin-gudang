import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

vi.mock("@/shared/lib/supabaseClient", async () => {
  const m = await import("../../utils/fakeSupabase");
  return { supabaseClient: m.fakeSupabaseClient };
});

import { fakeDb } from "../../utils/fakeSupabase";
import { setStoredUser } from "@/app/providers/authProvider";
import { AuthenticationError, AuthorizationError } from "@/shared/lib/authGuard";
import { fetchAllWorkProgressRows } from "@/features/work-progress/api";
import { useWorkProgress } from "@/features/work-progress/useWorkProgress";
import { WORK_PROGRESS_STORAGE_KEY } from "@/features/work-progress/constants";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, cacheTime: 0 },
    },
  });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

const seedRows = () => {
  fakeDb.tables.progress_pekerjaan = [
    {
      id: 1,
      kode: "LPG",
      bangunan: "tamra",
      bagian_pekerjaan: "PEKERJAAN GAS",
      sub_bagian_pekerjaan: null,
      jenis_pekerjaan: "KATUP",
      sub_jenis_pekerjaan: null,
      lantai: null,
      nama_pekerjaan: "Tabung LPG 50 kg",
      keterangan: null,
      satuan: "buah",
      qty: 20,
      harga_satuan: 3_569_000,
      total: 71_380_000,
    },
    {
      id: 2,
      kode: "PL1",
      bangunan: "tamra",
      bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
      sub_bagian_pekerjaan: null,
      jenis_pekerjaan: "PANEL",
      sub_jenis_pekerjaan: null,
      lantai: "LANTAI 1",
      nama_pekerjaan: "Panel MDP",
      keterangan: null,
      satuan: "unit",
      qty: 1,
      harga_satuan: 28_620_000,
      total: 28_620_000,
    },
    {
      id: 3,
      kode: "PFE3",
      bangunan: "arrival",
      bagian_pekerjaan: "PEKERJAAN PEMADAM KEBAKARAN",
      sub_bagian_pekerjaan: null,
      jenis_pekerjaan: "FIRE EQUIPMENT",
      sub_jenis_pekerjaan: null,
      lantai: null,
      nama_pekerjaan: "APAR 3 Kg",
      keterangan: null,
      satuan: "buah",
      qty: 2,
      harga_satuan: 1_000_000,
      total: 2_000_000,
    },
  ];
};

describe("useWorkProgress & fetchAllWorkProgressRows", () => {
  beforeEach(() => {
    fakeDb.reset();
    localStorage.clear();
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });
  });

  it("paginates progress_pekerjaan across multiple 1,000-row pages", async () => {
    fakeDb.tables.progress_pekerjaan = Array.from({ length: 1205 }, (_, idx) => ({
      id: idx + 1,
      kode: `K-${idx + 1}`,
      bangunan: "tamra",
      bagian_pekerjaan: "PEKERJAAN GAS",
      sub_bagian_pekerjaan: null,
      jenis_pekerjaan: "PEMIPAAN",
      sub_jenis_pekerjaan: null,
      lantai: null,
      nama_pekerjaan: `Item ${idx + 1}`,
      keterangan: null,
      satuan: "buah",
      qty: 1,
      harga_satuan: 1000,
      total: 1000,
    }));

    const rows = await fetchAllWorkProgressRows();
    expect(rows).toHaveLength(1205);
    expect(fakeDb.queriesTo("progress_pekerjaan")).toBe(2);
  });

  it("loads data, updates zone/division progress, persists to localStorage, and resets cleanly", async () => {
    seedRows();

    const { result } = renderHook(() => useWorkProgress({ enabled: true }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.rows).toHaveLength(3);
    expect(result.current.zones).toHaveLength(9);

    act(() => {
      result.current.updateZoneProgress("tamra", 50);
    });
    expect(result.current.zones.find((z) => z.key === "tamra")?.progress).toBe(50);

    act(() => {
      result.current.boostZoneProgress("tamra", 10);
    });
    expect(result.current.zones.find((z) => z.key === "tamra")?.progress).toBe(60);

    act(() => {
      result.current.completeZone("arrival");
    });
    expect(result.current.zones.find((z) => z.key === "arrival")?.progress).toBe(100);

    act(() => {
      result.current.renameZone("arrival", "Arrival Gate");
    });
    expect(result.current.zones.find((z) => z.key === "arrival")?.name).toBe(
      "Arrival Gate",
    );

    // Persisted in localStorage
    expect(localStorage.getItem(WORK_PROGRESS_STORAGE_KEY)).toContain(
      "Arrival Gate",
    );

    // Division-level update rolls up into zone progress
    act(() => {
      result.current.updateDivisionProgress("tamra", "PEKERJAAN GAS", 100);
      result.current.updateDivisionProgress("tamra", "PEKERJAAN ELEKTRIKAL", 0);
    });
    // 71.38M / 100M ≈ 71%
    expect(result.current.zones.find((z) => z.key === "tamra")?.progress).toBe(71);

    act(() => {
      result.current.resetAllProgress();
    });
    expect(result.current.zones.find((z) => z.key === "tamra")?.progress).toBe(0);
    expect(result.current.zones.find((z) => z.key === "arrival")?.name).toBe(
      "Arrival",
    );
    expect(localStorage.getItem(WORK_PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it("blocks mutations for unauthenticated users and non-superuser roles", async () => {
    seedRows();
    const { result } = renderHook(() => useWorkProgress({ enabled: true }), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Admin is denied
    setStoredUser({
      id: "admin-1",
      email: "admin@admin.com",
      name: "Admin",
      role: "admin",
    });
    expect(() => result.current.updateZoneProgress("tamra", 80)).toThrow(
      AuthorizationError,
    );

    // Unauthenticated is denied
    setStoredUser(null);
    expect(() => result.current.resetAllProgress()).toThrow(AuthenticationError);
  });

  it("surfaces Supabase query errors cleanly", async () => {
    fakeDb.errors.progress_pekerjaan = { message: "Database unreachable" };

    const { result } = renderHook(() => useWorkProgress({ enabled: true }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toContain("Database unreachable");
  });
});
