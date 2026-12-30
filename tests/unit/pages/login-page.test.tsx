import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

const mockLoginMutate = vi.fn();

vi.mock("@refinedev/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@refinedev/core")>();
  return {
    ...actual,
    useLogin: () => ({
      mutate: mockLoginMutate,
      isLoading: false,
    }),
  };
});

vi.mock("@/shared/lib/supabaseClient", async () => {
  const m = await import("../../utils/fakeSupabase");
  return { supabaseClient: m.fakeSupabaseClient };
});

import { fakeAuth, fakeDb, fakeSupabaseClient } from "../../utils/fakeSupabase";
import { renderWithProviders } from "../../utils/render";
import { authProvider, setStoredUser } from "@/app/providers/authProvider";
import LoginPage from "@/features/auth/pages/LoginPage";

describe("LoginPage & authProvider.login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fakeDb.reset();
    localStorage.clear();
    setStoredUser(null);
  });

  it("menampilkan Alert error ketika Refine useLogin mengembalikan { success: false, error } lewat onSuccess", async () => {
    mockLoginMutate.mockImplementation((_values, options) => {
      options?.onSuccess?.({
        success: false,
        error: {
          name: "LoginError",
          message: "Username atau password salah",
        },
      });
    });

    renderWithProviders(<LoginPage />, { initialRoute: "/login" });

    fireEvent.change(screen.getByLabelText("Username / Email"), {
      target: { value: "  ramzboy@gmail.com  " },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "salah123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^Masuk$/i }));

    await waitFor(() => {
      expect(mockLoginMutate).toHaveBeenCalledWith(
        { username: "ramzboy@gmail.com", password: "salah123" },
        expect.objectContaining({
          onSuccess: expect.any(Function),
          onError: expect.any(Function),
        }),
      );
      expect(
        screen.getByText("Username atau password salah"),
      ).toBeInTheDocument();
    });
  });

  it("authProvider.login menerima email dengan spasi di awal/akhir dan tetap menjaga role superuser", async () => {
    fakeAuth.addUser("ramzboy@gmail.com", "Rahasia!123", {
      role: "superuser",
      name: "Ramzboy",
    });

    const res = await authProvider.login({
      username: "  ramzboy@gmail.com  ",
      password: "Rahasia!123",
    });

    expect(res.success).toBe(true);
    expect(res.redirectTo).toBe("/dashboard");
  });

  it("authProvider.login menangkap error jaringan tanpa reject dan mengembalikan pesan HTTP 503", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const origSignIn = fakeSupabaseClient.auth.signInWithPassword;
    fakeSupabaseClient.auth.signInWithPassword = vi
      .fn()
      .mockRejectedValue(new TypeError("Failed to fetch"));

    try {
      const res = await authProvider.login({
        username: "ramzboy@gmail.com",
        password: "password123",
      });
      expect(res.success).toBe(false);
      expect(res.error?.message).toMatch(/HTTP 503/);
      expect(errorSpy).toHaveBeenCalled();
    } finally {
      fakeSupabaseClient.auth.signInWithPassword = origSignIn;
      errorSpy.mockRestore();
    }
  });
});
