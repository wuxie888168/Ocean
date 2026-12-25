import { describe, expect, it } from "vitest";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

async function json(path: string, init?: RequestInit) {
  const response = await fetch(`${BASE}${path}`, init);
  const body = await response.json();
  return { response, body };
}

describe("public APIs", () => {
  it("masks listing price for guests", async () => {
    const { response, body } = await json("/api/public/listings/SS10001");
    expect(response.status).toBe(200);
    expect(body.data.price).toBe("***");
    expect(body.data.contactPhone).toBe("***");
    expect(body.data.vesselName).toBe("***");
  });

  it("rejects invalid listing filters without crashing", async () => {
    const { response, body } = await json("/api/public/listings?page=1&dwtMin=abc");
    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
  });

  it("requires admin session for listing management", async () => {
    const { response } = await json("/api/admin/listings");
    expect(response.status).toBe(401);
  });

  it("requires member session for listing photo upload", async () => {
    const form = new FormData();
    form.set("file", new File(["demo"], "ship.jpg", { type: "image/jpeg" }));
    const { response } = await json("/api/member/media", { method: "POST", body: form });
    expect(response.status).toBe(401);
  });
});
