import twilio from "twilio";
import { logger } from "./logger";

let cachedClient: ReturnType<typeof twilio> | null = null;

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  if (!cachedClient) {
    cachedClient = twilio(sid, token);
  }
  return cachedClient;
}

export function isTwilioConfigured(): boolean {
  return !!(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  );
}

export async function sendSms(to: string, body: string): Promise<{ ok: boolean; error?: string }> {
  const client = getClient();
  const from = process.env.TWILIO_PHONE_NUMBER;
  if (!client || !from) {
    return { ok: false, error: "Twilio not configured" };
  }
  try {
    await client.messages.create({ to, from, body });
    return { ok: true };
  } catch (err: any) {
    logger.warn({ err: String(err?.message), to }, "SMS send failed");
    return { ok: false, error: String(err?.message ?? err) };
  }
}

export function normalizeIndianPhone(input: string): string | null {
  const cleaned = input.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) {
    if (cleaned.length >= 11 && cleaned.length <= 16) return cleaned;
    return null;
  }
  if (cleaned.length === 10) return `+91${cleaned}`;
  if (cleaned.length === 12 && cleaned.startsWith("91")) return `+${cleaned}`;
  return null;
}

export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
