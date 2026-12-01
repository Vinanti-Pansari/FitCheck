// Unit tests for the shared error helpers in apiError.js.

import {
  AppError,
  createHttpError,
  normalizeAxiosError,
  getErrorMessage,
  getUploadErrorMessage,
  DEFAULT_MESSAGE,
} from "./apiError";

describe("createHttpError", () => {
  it("shows the server message for 4xx replies", () => {
    const err = createHttpError({ status: 409, serverMessage: "Email already in use" });
    expect(err).toBeInstanceOf(AppError);
    expect(err.message).toBe("Email already in use");
    expect(err.status).toBe(409);
    expect(err.code).toBe("http/409");
  });

  it("hides the server message for 5xx replies", () => {
    const err = createHttpError({ status: 500, serverMessage: "NullPointerException at db.js" });
    expect(err.message).toBe("The server had a problem. Please try again in a moment.");
  });

  it("uses a friendly default for 401 when there is no server message", () => {
    const err = createHttpError({ status: 401 });
    expect(err.message).toBe("Your session has expired. Please sign in again.");
  });
});

describe("normalizeAxiosError", () => {
  it("maps a timeout", () => {
    const err = normalizeAxiosError({ code: "ECONNABORTED" });
    expect(err.code).toBe("timeout");
  });

  it("maps a network failure (request sent, no reply)", () => {
    const err = normalizeAxiosError({ request: {} });
    expect(err.code).toBe("network");
  });

  it("maps an HTTP reply using the server's message", () => {
    const err = normalizeAxiosError({
      response: { status: 400, data: { message: "Name is required" } },
    });
    expect(err.status).toBe(400);
    expect(err.message).toBe("Name is required");
  });

  it("returns an existing AppError unchanged", () => {
    const original = new AppError("Already handled", { code: "x" });
    expect(normalizeAxiosError(original)).toBe(original);
  });

  it("falls back to the default message for unknown errors", () => {
    const err = normalizeAxiosError(new Error("boom"));
    expect(err.message).toBe(DEFAULT_MESSAGE);
  });
});

describe("getErrorMessage", () => {
  it("returns the message of an AppError", () => {
    expect(getErrorMessage(new AppError("Friendly"), "Fallback")).toBe("Friendly");
  });

  it("never shows raw text from plain errors", () => {
    expect(getErrorMessage(new Error("TypeError: x is undefined"), "Fallback")).toBe("Fallback");
  });
});

describe("getUploadErrorMessage", () => {
  it("maps known Firebase Storage codes", () => {
    expect(getUploadErrorMessage({ code: "storage/quota-exceeded" })).toMatch(/Storage is full/);
  });

  it("uses the fallback for unknown codes", () => {
    expect(getUploadErrorMessage({ code: "storage/other" }, "Try again")).toBe("Try again");
  });
});
