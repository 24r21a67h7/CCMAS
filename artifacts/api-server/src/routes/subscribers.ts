import { Router, type IRouter } from "express";
import { db, subscribersTable, missingChildrenTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { normalizeIndianPhone, isTwilioConfigured } from "../lib/twilio";
import { broadcastCase } from "../lib/broadcast";

const router: IRouter = Router();

router.get("/subscribers/status", (_req, res) => {
  res.json({ smsEnabled: isTwilioConfigured() });
});

router.post("/subscribers", async (req, res) => {
  try {
    const body = req.body ?? {};
    const phone = normalizeIndianPhone(String(body.phone ?? ""));
    if (!phone) {
      res.status(400).json({ error: "Invalid phone number. Use 10-digit Indian mobile or +91 format." });
      return;
    }
    if (!body.state || !body.stateCode) {
      res.status(400).json({ error: "state and stateCode are required" });
      return;
    }
    const radiusKm = Number(body.radiusKm ?? 50);
    if (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 1000) {
      res.status(400).json({ error: "radiusKm must be between 1 and 1000" });
      return;
    }
    const values = {
      phone,
      name: body.name ?? null,
      state: String(body.state),
      stateCode: String(body.stateCode),
      city: body.city ?? null,
      lat: body.lat != null ? Number(body.lat) : null,
      lng: body.lng != null ? Number(body.lng) : null,
      radiusKm,
      optIn: body.optIn !== false,
      updatedAt: new Date(),
    };
    await db
      .insert(subscribersTable)
      .values(values)
      .onConflictDoUpdate({
        target: subscribersTable.phone,
        set: {
          name: values.name,
          state: values.state,
          stateCode: values.stateCode,
          city: values.city,
          lat: values.lat,
          lng: values.lng,
          radiusKm: values.radiusKm,
          optIn: values.optIn,
          updatedAt: values.updatedAt,
        },
      });
    res.status(201).json({ ok: true, phone, smsEnabled: isTwilioConfigured() });
  } catch (err: any) {
    res.status(500).json({ error: "Failed to subscribe", detail: String(err?.message) });
  }
});

router.delete("/subscribers/:phone", async (req, res) => {
  try {
    const phone = normalizeIndianPhone(req.params.phone);
    if (!phone) {
      res.status(400).json({ error: "Invalid phone number" });
      return;
    }
    await db.delete(subscribersTable).where(eq(subscribersTable.phone, phone));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to unsubscribe" });
  }
});

router.post("/cases/:id/broadcast", async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await db
      .select()
      .from(missingChildrenTable)
      .where(eq(missingChildrenTable.id, id))
      .limit(1);
    if (rows.length === 0) {
      res.status(404).json({ error: "Case not found" });
      return;
    }
    const result = await broadcastCase(rows[0]);
    res.json({ ok: true, ...result });
  } catch (err: any) {
    res.status(500).json({ error: "Broadcast failed", detail: String(err?.message) });
  }
});

export default router;
