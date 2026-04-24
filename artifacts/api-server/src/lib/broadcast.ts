import { db, subscribersTable, broadcastLogTable } from "@workspace/db";
import type { MissingChildRow } from "@workspace/db";
import { and, eq } from "drizzle-orm";
import { sendSms, isTwilioConfigured, haversineKm } from "./twilio";
import { logger } from "./logger";

function buildMessage(c: MissingChildRow): string {
  const ageStr = Number.isInteger(c.age) ? `${c.age}` : `${c.age}`;
  const where = [c.lastSeenLocation, c.lastSeenCity, c.lastSeenState]
    .filter(Boolean)
    .join(", ");
  return (
    `MISSING CHILD ALERT (CCMAS): ${c.name}, age ${ageStr}, ${c.gender}. ` +
    `Last seen: ${where}. ${c.dressDescription ? `Wearing: ${c.dressDescription}. ` : ""}` +
    `If seen, call Police 112 or Childline 1098. Case ${c.id}.`
  );
}

export async function broadcastCase(caseRow: MissingChildRow): Promise<{
  attempted: number;
  sent: number;
  skipped: number;
  failed: number;
}> {
  if (!isTwilioConfigured()) {
    logger.info({ caseId: caseRow.id }, "Twilio not configured, skipping SMS broadcast");
    return { attempted: 0, sent: 0, skipped: 0, failed: 0 };
  }

  const stateCode = caseRow.lastSeenStateCode;
  const targets = await db
    .select()
    .from(subscribersTable)
    .where(and(eq(subscribersTable.optIn, true), eq(subscribersTable.stateCode, stateCode)));

  let sent = 0;
  let skipped = 0;
  let failed = 0;
  const message = buildMessage(caseRow);

  for (const sub of targets) {
    let inRange = true;
    if (
      caseRow.lastSeenLat != null &&
      caseRow.lastSeenLng != null &&
      sub.lat != null &&
      sub.lng != null
    ) {
      const distance = haversineKm(
        caseRow.lastSeenLat,
        caseRow.lastSeenLng,
        sub.lat,
        sub.lng,
      );
      inRange = distance <= sub.radiusKm;
    }
    if (!inRange) {
      skipped++;
      continue;
    }

    const result = await sendSms(sub.phone, message);
    const logId = `${caseRow.id}-${sub.phone}-${Date.now()}`;
    try {
      await db.insert(broadcastLogTable).values({
        id: logId,
        caseId: caseRow.id,
        phone: sub.phone,
        status: result.ok ? "sent" : "failed",
        errorMessage: result.error ?? null,
      });
    } catch {}

    if (result.ok) {
      sent++;
      try {
        await db
          .update(subscribersTable)
          .set({ lastNotifiedAt: new Date() })
          .where(eq(subscribersTable.phone, sub.phone));
      } catch {}
    } else {
      failed++;
    }
  }

  logger.info(
    { caseId: caseRow.id, attempted: targets.length, sent, skipped, failed },
    "SMS broadcast completed",
  );
  return { attempted: targets.length, sent, skipped, failed };
}
