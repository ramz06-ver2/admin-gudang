import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { App as AntdApp, ConfigProvider } from "antd";
import type { ReactNode } from "react";

import {
  AppHttpError,
  getHttpStatusMeta,
  reportErrorToServer,
  resolveHttpStatus,
} from "@/shared/lib/httpError";
import { HttpErrorView } from "@/shared/components/HttpErrorView";
import { ErrorBoundary } from "@/shared/components/ErrorBoundary";

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider>
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  );
}

function CrashingComponent(): never {
  throw new Error("SECRET_DB_PASSWORD_LEAK: relation spb does not exist");
}

describe("HTTP Error Handling (Web Status Only + Server/Commandline Detail Log)", () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it("resolveHttpStatus memetakan berbagai jenis error ke kode status HTTP yang akurat", () => {
    expect(resolveHttpStatus(new AppHttpError(409, "conflict"))).toBe(409);
    expect(resolveHttpStatus({ status: 404, message: "missing" })).toBe(404);
    expect(resolveHttpStatus({ statusCode: 422 })).toBe(422);
    expect(resolveHttpStatus({ name: "AuthGuardError", code: "UNAUTHENTICATED" })).toBe(401);
    expect(resolveHttpStatus({ name: "AuthGuardError", code: "FORBIDDEN" })).toBe(403);
    expect(resolveHttpStatus({ code: "PGRST116" })).toBe(404);
    expect(resolveHttpStatus({ code: "23505" })).toBe(409);
    expect(resolveHttpStatus({ code: "42501" })).toBe(403);
    expect(resolveHttpStatus({ code: "22P02" })).toBe(400);
    expect(resolveHttpStatus(new TypeError("Failed to fetch"))).toBe(503);
    expect(resolveHttpStatus(new Error("Request timed out"))).toBe(504);
    expect(resolveHttpStatus(new Error("Unexpected crash"))).toBe(500);
  });

  it("getHttpStatusMeta mengembalikan metadata standar untuk status dikenal dan fallback untuk kode lainnya", () => {
    expect(getHttpStatusMeta(404)).toMatchObject({
      status: 404,
      title: "Not Found",
      tone: "warning",
    });
    expect(getHttpStatusMeta(500)).toMatchObject({
      status: 500,
      title: "Internal Server Error",
      tone: "error",
    });
    expect(getHttpStatusMeta(418)).toMatchObject({
      status: 418,
      title: "Client Error",
      tone: "warning",
    });
  });

  it("reportErrorToServer mencatat detail error lengkap ke console dan mengirim payload ke /__client-error", () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue({ ok: true } as Response);

    const err = new AppHttpError(500, "SQL syntax error near SELECT * FROM spb", {
      code: "42601",
      technicalDetail: "line 1 col 12",
    });

    const report = reportErrorToServer(err, "TestContext");

    expect(report.status).toBe(500);
    expect(report.context).toBe("TestContext");
    expect(report.message).toBe("SQL syntax error near SELECT * FROM spb");
    expect(report.code).toBe("42601");
    expect(report.details).toContain("line 1 col 12");

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining("[HTTP 500] [TestContext]"),
      expect.objectContaining({ code: "42601" }),
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("/__client-error"),
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("HttpErrorView hanya menampilkan kode status HTTP dan TIDAK membocorkan pesan error internal ke web UI", () => {
    const onRetry = vi.fn();
    const internalError = new Error(
      "FATAL: password authentication failed for user postgres",
    );

    render(
      <HttpErrorView
        error={internalError}
        context="MonitoringSPBPage"
        onRetry={onRetry}
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByTestId("http-error-view")).toHaveAttribute(
      "data-http-status",
      "500",
    );
    expect(screen.getByText("HTTP 500")).toBeInTheDocument();
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByText("Internal Server Error")).toBeInTheDocument();
    expect(
      screen.queryByText(/password authentication failed/i),
    ).not.toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /coba lagi/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("HttpErrorView mode compact menampilkan status HTTP rapi tanpa membocorkan detail error", () => {
    const err = { code: "PGRST116", message: "JSON object requested, multiple rows returned" };

    render(
      <HttpErrorView
        error={err}
        context="CompactBanner"
        compact
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByText("HTTP 404")).toBeInTheDocument();
    expect(screen.getByText("Not Found")).toBeInTheDocument();
    expect(screen.queryByText(/JSON object requested/i)).not.toBeInTheDocument();
  });

  it("ErrorBoundary menangkap runtime crash, menampilkan HTTP 500 tanpa detail error mentah, dan mencatat ke console", () => {
    render(
      <ErrorBoundary>
        <CrashingComponent />
      </ErrorBoundary>,
      { wrapper: Wrapper },
    );

    expect(screen.getByTestId("http-error-view")).toHaveAttribute(
      "data-http-status",
      "500",
    );
    expect(screen.getByText("HTTP 500")).toBeInTheDocument();
    expect(
      screen.queryByText(/SECRET_DB_PASSWORD_LEAK/i),
    ).not.toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalled();
  });
});
