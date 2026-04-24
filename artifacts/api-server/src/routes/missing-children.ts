import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, missingChildrenTable, caseLeadsTable } from "@workspace/db";
import type { MissingChildRow } from "@workspace/db";
import { broadcastCase } from "../lib/broadcast";

function shouldBroadcast(row: MissingChildRow): boolean {
  return row.status === "Missing" && row.aiReviewStatus === "Passed";
}

const router: IRouter = Router();

function rowToAlert(row: MissingChildRow & { leads?: any[] }) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    gender: row.gender,
    photo: row.photo ?? "",
    description: row.description,
    dressDescription: row.dressDescription,
    lastSeenLocation: row.lastSeenLocation,
    lastSeenCity: row.lastSeenCity,
    lastSeenState: row.lastSeenState,
    lastSeenStateCode: row.lastSeenStateCode,
    lastSeenLat: row.lastSeenLat ?? undefined,
    lastSeenLng: row.lastSeenLng ?? undefined,
    reportedAt: row.reportedAt,
    contactName: row.contactName,
    contactPhone: row.contactPhone,
    officerBadgeNumber: row.officerBadgeNumber ?? undefined,
    officerStation: row.officerStation ?? undefined,
    officerPosition: row.officerPosition ?? undefined,
    status: row.status as "Missing" | "Found" | "Closed",
    additionalInfo: row.additionalInfo ?? undefined,
    resolutionNotes: row.resolutionNotes ?? undefined,
    aiReviewStatus: (row.aiReviewStatus ?? "Pending") as "Pending" | "Passed" | "FalseReport" | "NeedsModification",
    aiReviewNotes: row.aiReviewNotes ?? undefined,
    aiReviewedAt: row.aiReviewedAt ?? undefined,
    leads: row.leads ?? [],
  };
}

router.get("/cases", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(missingChildrenTable)
      .orderBy(desc(missingChildrenTable.reportedAt));

    const leadsRows = await db.select().from(caseLeadsTable);
    const leadsByCase: Record<string, any[]> = {};
    for (const lead of leadsRows) {
      if (!leadsByCase[lead.caseId]) leadsByCase[lead.caseId] = [];
      leadsByCase[lead.caseId].push({
        id: lead.id,
        description: lead.description,
        location: lead.location ?? undefined,
        addedAt: lead.addedAt,
        broadcastedTo: lead.broadcastedTo ?? [],
      });
    }

    const alerts = rows.map((r) => rowToAlert({ ...r, leads: leadsByCase[r.id] ?? [] }));
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: "Failed to load cases" });
  }
});

router.post("/cases", async (req, res) => {
  try {
    const body = req.body;
    if (!body.id || !body.name || !body.age || !body.description) {
      res.status(400).json({ error: "Required fields missing: id, name, age, description" });
      return;
    }
    await db.insert(missingChildrenTable).values({
      id: body.id,
      name: body.name,
      age: Number(body.age),
      gender: body.gender ?? "Male",
      photo: body.photo ?? null,
      description: body.description,
      dressDescription: body.dressDescription ?? "",
      lastSeenLocation: body.lastSeenLocation ?? "",
      lastSeenCity: body.lastSeenCity ?? "",
      lastSeenState: body.lastSeenState ?? "",
      lastSeenStateCode: body.lastSeenStateCode ?? "",
      lastSeenLat: body.lastSeenLat ?? null,
      lastSeenLng: body.lastSeenLng ?? null,
      reportedAt: body.reportedAt ? new Date(body.reportedAt) : new Date(),
      contactName: body.contactName ?? "",
      contactPhone: body.contactPhone ?? "",
      officerBadgeNumber: body.officerBadgeNumber ?? null,
      officerStation: body.officerStation ?? null,
      officerPosition: body.officerPosition ?? null,
      status: body.status ?? "Missing",
      additionalInfo: body.additionalInfo ?? null,
      resolutionNotes: body.resolutionNotes ?? null,
      aiReviewStatus: body.aiReviewStatus ?? "Pending",
      aiReviewNotes: body.aiReviewNotes ?? null,
      aiReviewedAt: body.aiReviewedAt ? new Date(body.aiReviewedAt) : null,
    });
    const [created] = await db
      .select()
      .from(missingChildrenTable)
      .where(eq(missingChildrenTable.id, body.id))
      .limit(1);
    let broadcast: any = undefined;
    if (created && shouldBroadcast(created)) {
      broadcast = await broadcastCase(created).catch(() => undefined);
    }
    res.status(201).json({ ok: true, id: body.id, broadcast });
  } catch (err: any) {
    if (err?.code === "23505") {
      res.status(409).json({ error: "Case ID already exists" });
    } else {
      res.status(500).json({ error: "Failed to save case", detail: String(err?.message) });
    }
  }
});

router.put("/cases/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;

    const updates: Record<string, any> = { updatedAt: new Date() };
    const fieldMap: Record<string, string> = {
      name: "name", age: "age", gender: "gender", photo: "photo",
      description: "description", dressDescription: "dressDescription",
      lastSeenLocation: "lastSeenLocation", lastSeenCity: "lastSeenCity",
      lastSeenState: "lastSeenState", lastSeenStateCode: "lastSeenStateCode",
      lastSeenLat: "lastSeenLat", lastSeenLng: "lastSeenLng",
      contactName: "contactName", contactPhone: "contactPhone",
      officerBadgeNumber: "officerBadgeNumber", officerStation: "officerStation",
      officerPosition: "officerPosition", status: "status",
      additionalInfo: "additionalInfo", resolutionNotes: "resolutionNotes",
      aiReviewStatus: "aiReviewStatus", aiReviewNotes: "aiReviewNotes",
    };
    for (const [bodyKey, colKey] of Object.entries(fieldMap)) {
      if (body[bodyKey] !== undefined) updates[colKey] = body[bodyKey];
    }
    if (body.aiReviewedAt) updates.aiReviewedAt = new Date(body.aiReviewedAt);
    if (body.reportedAt) updates.reportedAt = new Date(body.reportedAt);

    const [before] = await db
      .select()
      .from(missingChildrenTable)
      .where(eq(missingChildrenTable.id, id))
      .limit(1);
    await db.update(missingChildrenTable).set(updates).where(eq(missingChildrenTable.id, id));
    const [after] = await db
      .select()
      .from(missingChildrenTable)
      .where(eq(missingChildrenTable.id, id))
      .limit(1);

    let broadcast: any = undefined;
    const wasBroadcastable = before ? shouldBroadcast(before) : false;
    const isBroadcastable = after ? shouldBroadcast(after) : false;
    if (after && !wasBroadcastable && isBroadcastable) {
      broadcast = await broadcastCase(after).catch(() => undefined);
    }

    res.json({ ok: true, broadcast });
  } catch (err) {
    res.status(500).json({ error: "Failed to update case" });
  }
});

router.delete("/cases/:id", async (req, res) => {
  try {
    await db.delete(missingChildrenTable).where(eq(missingChildrenTable.id, req.params.id));
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Failed to delete case" });
  }
});

router.post("/cases/:id/leads", async (req, res) => {
  try {
    const { id: caseId } = req.params;
    const body = req.body;
    if (!body.id || !body.description) {
      res.status(400).json({ error: "Required: id, description" });
      return;
    }
    await db.insert(caseLeadsTable).values({
      id: body.id,
      caseId,
      description: body.description,
      location: body.location ?? null,
      addedAt: body.addedAt ? new Date(body.addedAt) : new Date(),
      broadcastedTo: body.broadcastedTo ?? [],
    });
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to add lead" });
  }
});

export default router;
