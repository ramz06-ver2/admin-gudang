// src/shared/lib/httpError.ts

export interface HttpStatusMeta {
  status: number;
  title: string;
  description: string;
  tone: "warning" | "error";
}

export interface ClientErrorReport {
  timestamp: string;
  status: number;
  context: string;
  name: string;
  message: string;
  code?: string;
  details?: string;
  stack?: string;
  url?: string;
}

export class AppHttpError extends Error {
  public readonly status: number;
  public readonly context?: string;
  public readonly code?: string;
  public readonly technicalDetail?: string;

  constructor(
    status: number,
    message: string,
    options?: {
      context?: string;
      code?: string;
      technicalDetail?: string;
      cause?: unknown;
    },
  ) {
    super(message);
    this.name = "AppHttpError";
    this.status = status;
    this.context = options?.context;
    this.code = options?.code;
    this.technicalDetail = options?.technicalDetail;
    if (options?.cause !== undefined) {
      (this as { cause?: unknown }).cause = options.cause;
    }
  }
}

const HTTP_STATUS_CATALOG: Record<number, Omit<HttpStatusMeta, "status">> = {
  400: {
    title: "Bad Request",
    description: "Permintaan tidak dapat diproses.",
    tone: "warning",
  },
  401: {
    title: "Unauthorized",
    description: "Autentikasi diperlukan untuk mengakses halaman ini.",
    tone: "warning",
  },
  403: {
    title: "Forbidden",
    description: "Anda tidak memiliki izin untuk mengakses sumber daya ini.",
    tone: "warning",
  },
  404: {
    title: "Not Found",
    description: "Halaman atau sumber daya yang diminta tidak ditemukan.",
    tone: "warning",
  },
  408: {
    title: "Request Timeout",
    description: "Waktu tunggu permintaan telah habis.",
    tone: "warning",
  },
  409: {
    title: "Conflict",
    description: "Terjadi konflik data saat memproses permintaan.",
    tone: "warning",
  },
  422: {
    title: "Unprocessable Entity",
    description: "Data permintaan tidak dapat diproses.",
    tone: "warning",
  },
  429: {
    title: "Too Many Requests",
    description: "Terlalu banyak permintaan. Silakan coba lagi sebentar lagi.",
    tone: "warning",
  },
  500: {
    title: "Internal Server Error",
    description: "Terjadi gangguan pada server saat memproses permintaan.",
    tone: "error",
  },
  502: {
    title: "Bad Gateway",
    description: "Layanan tidak merespons dengan benar.",
    tone: "error",
  },
  503: {
    title: "Service Unavailable",
    description: "Layanan sedang tidak tersedia. Silakan coba beberapa saat lagi.",
    tone: "error",
  },
  504: {
    title: "Gateway Timeout",
    description: "Waktu tunggu koneksi ke server telah habis.",
    tone: "error",
  },
};

const POSTGREST_CODE_TO_HTTP: Record<string, number> = {
  PGRST100: 400,
  PGRST102: 400,
  PGRST103: 416,
  PGRST116: 404,
  PGRST204: 400,
  PGRST301: 401,
  PGRST302: 401,
  "22P02": 400,
  "23502": 400,
  "23503": 400,
  "23505": 409,
  "42501": 403,
};

const isValidHttpErrorStatus = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 400 &&
  value <= 599;

/**
 * Memetakan berbagai jenis error (AppHttpError, AuthGuardError, Supabase/PostgREST,
 * network error, atau Error standar) ke kode status HTTP yang sesuai.
 */
export function resolveHttpStatus(error: unknown, fallbackStatus = 500): number {
  if (error instanceof AppHttpError && isValidHttpErrorStatus(error.status)) {
    return error.status;
  }

  if (error && typeof error === "object") {
    const errObj = error as Record<string, unknown>;

    if (isValidHttpErrorStatus(errObj.status)) return errObj.status;
    if (isValidHttpErrorStatus(errObj.statusCode)) return errObj.statusCode;

    if (errObj.name === "AuthGuardError") {
      if (errObj.code === "UNAUTHENTICATED") return 401;
      return 403;
    }

    if (typeof errObj.code === "string" && POSTGREST_CODE_TO_HTTP[errObj.code]) {
      return POSTGREST_CODE_TO_HTTP[errObj.code];
    }

    const msg = typeof errObj.message === "string" ? errObj.message.toLowerCase() : "";
    if (
      msg.includes("failed to fetch") ||
      msg.includes("networkerror") ||
      msg.includes("network error") ||
      msg.includes("econnrefused") ||
      msg.includes("fetch failed")
    ) {
      return 503;
    }
    if (msg.includes("timeout") || msg.includes("timed out")) {
      return 504;
    }
    if (msg.includes("unauthorized") || msg.includes("jwt expired")) {
      return 401;
    }
    if (msg.includes("forbidden") || msg.includes("permission denied")) {
      return 403;
    }
    if (msg.includes("not found")) {
      return 404;
    }
  }

  return isValidHttpErrorStatus(fallbackStatus) ? fallbackStatus : 500;
}

export function getHttpStatusMeta(status: number): HttpStatusMeta {
  const safeStatus = isValidHttpErrorStatus(status) ? status : 500;
  const entry = HTTP_STATUS_CATALOG[safeStatus];
  if (entry) {
    return { status: safeStatus, ...entry };
  }
  return {
    status: safeStatus,
    title: safeStatus >= 500 ? "Server Error" : "Client Error",
    description: "Terjadi kesalahan saat memproses permintaan.",
    tone: safeStatus >= 500 ? "error" : "warning",
  };
}

export function buildClientErrorReport(
  error: unknown,
  context = "Application",
  explicitStatus?: number,
): ClientErrorReport {
  const status = explicitStatus ?? resolveHttpStatus(error);
  const errObj =
    error && typeof error === "object"
      ? (error as Record<string, unknown>)
      : null;

  const message =
    error instanceof Error
      ? error.message
      : typeof errObj?.message === "string"
        ? errObj.message
        : String(error ?? "Unknown error");

  const name =
    error instanceof Error
      ? error.name
      : typeof errObj?.name === "string"
        ? errObj.name
        : "Error";

  const code = typeof errObj?.code === "string" ? errObj.code : undefined;

  const detailsParts: string[] = [];
  if (typeof errObj?.details === "string" && errObj.details) {
    detailsParts.push(errObj.details);
  }
  if (typeof errObj?.hint === "string" && errObj.hint) {
    detailsParts.push(`Hint: ${errObj.hint}`);
  }
  if (typeof errObj?.technicalDetail === "string" && errObj.technicalDetail) {
    detailsParts.push(errObj.technicalDetail);
  }

  const stack =
    error instanceof Error && error.stack ? error.stack : undefined;

  const url =
    typeof window !== "undefined" && window.location?.href
      ? window.location.href
      : undefined;

  return {
    timestamp: new Date().toISOString(),
    status,
    context,
    name,
    message,
    code,
    details: detailsParts.length > 0 ? detailsParts.join(" | ") : undefined,
    stack,
    url,
  };
}

/**
 * Mencatat detail error lengkap ke console dan meneruskannya ke commandline/server
 * melalui endpoint `/__client-error` agar detail teknis tidak bocor ke layar web.
 */
export function reportErrorToServer(
  error: unknown,
  context = "Application",
  explicitStatus?: number,
): ClientErrorReport {
  const report = buildClientErrorReport(error, context, explicitStatus);

  console.error(
    `[HTTP ${report.status}] [${report.context}] ${report.name}: ${report.message}`,
    {
      code: report.code,
      details: report.details,
      url: report.url,
      timestamp: report.timestamp,
      stack: report.stack,
    },
  );

  if (
    typeof window !== "undefined" &&
    typeof fetch === "function" &&
    /^https?:\/\//i.test(window.location?.origin ?? "")
  ) {
    try {
      const endpoint = new URL(
        "/__client-error",
        window.location.origin,
      ).toString();
      void fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(report),
        keepalive: true,
      }).catch(() => {
        // Abaikan jika endpoint logging server tidak tersedia (mis. static hosting)
      });
    } catch {
      // Abaikan kegagalan pengiriman log non-kritis
    }
  }

  return report;
}
