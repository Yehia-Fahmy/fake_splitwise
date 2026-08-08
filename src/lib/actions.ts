"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { equalSplit } from "./balances";
import { makeJoinCode } from "./codes";
import {
  DEFAULT_RATES_PER_USD,
  parseAmountToCents,
  SUPPORTED_CURRENCIES,
} from "./currencies";
import { prisma } from "./db";
import { clearSession, requireUser, setSessionUser } from "./session";

const currencyCodes = SUPPORTED_CURRENCIES.map((c) => c.code) as [string, ...string[]];

async function seedRates(tripId: string) {
  await prisma.exchangeRate.createMany({
    data: Object.entries(DEFAULT_RATES_PER_USD).map(([currency, rate]) => ({
      tripId,
      currency,
      rate,
    })),
  });
}

async function joinTripForUser(userId: string, joinCodeRaw: string) {
  const joinCode = joinCodeRaw.trim().toUpperCase();
  if (!joinCode) throw new Error("Enter a join code");

  const trip = await prisma.trip.findUnique({ where: { joinCode } });
  if (!trip) throw new Error("No trip found for that code");

  await prisma.tripMember.upsert({
    where: { tripId_userId: { tripId: trip.id, userId } },
    create: { tripId: trip.id, userId },
    update: {},
  });

  return trip;
}

export async function signInAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 1 || name.length > 40) {
    throw new Error("Name must be between 1 and 40 characters");
  }

  const joinCode = String(formData.get("joinCode") ?? "").trim();
  const user = await prisma.user.create({ data: { name } });
  await setSessionUser(user.id);

  if (joinCode) {
    const trip = await joinTripForUser(user.id, joinCode);
    redirect(`/trips/${trip.id}`);
  }

  redirect("/");
}

export async function signOutAction() {
  await clearSession();
  redirect("/");
}

export async function createTripAction(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const baseCurrency = String(formData.get("baseCurrency") ?? "USD");
  if (name.length < 1 || name.length > 80) {
    throw new Error("Trip name must be between 1 and 80 characters");
  }
  if (!currencyCodes.includes(baseCurrency)) {
    throw new Error("Unsupported currency");
  }

  let joinCode = makeJoinCode();
  let available = false;
  for (let i = 0; i < 5; i++) {
    const clash = await prisma.trip.findUnique({ where: { joinCode } });
    if (!clash) {
      available = true;
      break;
    }
    joinCode = makeJoinCode();
  }
  if (!available) {
    throw new Error("Could not generate a unique join code. Please try again.");
  }

  const trip = await prisma.trip.create({
    data: {
      name,
      joinCode,
      baseCurrency,
      createdById: user.id,
      members: { create: { userId: user.id } },
    },
  });
  await seedRates(trip.id);
  redirect(`/trips/${trip.id}`);
}

export async function joinTripAction(formData: FormData) {
  const user = await requireUser();
  const joinCode = String(formData.get("joinCode") ?? "");
  const trip = await joinTripForUser(user.id, joinCode);
  redirect(`/trips/${trip.id}`);
}

async function requireMembership(tripId: string, userId: string) {
  const member = await prisma.tripMember.findUnique({
    where: { tripId_userId: { tripId, userId } },
  });
  if (!member) throw new Error("You are not a member of this trip");
  return member;
}

export async function addExpenseAction(formData: FormData) {
  const user = await requireUser();
  const tripId = String(formData.get("tripId") ?? "");
  await requireMembership(tripId, user.id);

  const description = String(formData.get("description") ?? "").trim();
  const currency = String(formData.get("currency") ?? "USD");
  const paidById = String(formData.get("paidById") ?? "");
  const amountRaw = String(formData.get("amount") ?? "");
  const participantIds = formData.getAll("participantIds").map(String);

  if (description.length < 1 || description.length > 120) {
    throw new Error("Description must be between 1 and 120 characters");
  }
  if (!currencyCodes.includes(currency)) throw new Error("Unsupported currency");
  if (participantIds.length === 0) throw new Error("Select at least one person to split with");

  const amountCents = parseAmountToCents(amountRaw);
  const members = await prisma.tripMember.findMany({ where: { tripId } });
  const memberIds = new Set(members.map((m) => m.id));
  if (!memberIds.has(paidById)) throw new Error("Payer is not on this trip");
  for (const id of participantIds) {
    if (!memberIds.has(id)) throw new Error("Invalid participant");
  }

  const splits = equalSplit(amountCents, participantIds);
  await prisma.expense.create({
    data: {
      tripId,
      description,
      amountCents,
      currency,
      paidById,
      createdById: user.id,
      splits: { create: splits },
    },
  });

  revalidatePath(`/trips/${tripId}`);
  redirect(`/trips/${tripId}`);
}

export async function addSettlementAction(formData: FormData) {
  const user = await requireUser();
  const tripId = String(formData.get("tripId") ?? "");
  await requireMembership(tripId, user.id);

  const fromId = String(formData.get("fromId") ?? "");
  const toId = String(formData.get("toId") ?? "");
  const currency = String(formData.get("currency") ?? "USD");
  const amountRaw = String(formData.get("amount") ?? "");
  const note = String(formData.get("note") ?? "").trim() || null;

  if (fromId === toId) throw new Error("Payer and recipient must be different people");
  if (!currencyCodes.includes(currency)) throw new Error("Unsupported currency");

  const amountCents = parseAmountToCents(amountRaw);
  const members = await prisma.tripMember.findMany({ where: { tripId } });
  const memberIds = new Set(members.map((m) => m.id));
  if (!memberIds.has(fromId) || !memberIds.has(toId)) {
    throw new Error("Both people must be trip members");
  }

  await prisma.settlement.create({
    data: {
      tripId,
      fromId,
      toId,
      amountCents,
      currency,
      note,
      createdById: user.id,
    },
  });

  revalidatePath(`/trips/${tripId}`);
  redirect(`/trips/${tripId}?tab=balances`);
}

export async function updateDisplayCurrencyAction(formData: FormData) {
  const tripId = String(formData.get("tripId") ?? "");
  const currency = String(formData.get("currency") ?? "USD");
  if (!currencyCodes.includes(currency)) throw new Error("Unsupported currency");
  redirect(`/trips/${tripId}?currency=${currency}&tab=balances`);
}

export async function updateRatesAction(formData: FormData) {
  const user = await requireUser();
  const tripId = String(formData.get("tripId") ?? "");
  await requireMembership(tripId, user.id);

  const updates: { currency: string; rate: number }[] = [];
  for (const { code } of SUPPORTED_CURRENCIES) {
    const raw = formData.get(`rate_${code}`);
    if (raw == null || String(raw).trim() === "") continue;
    const rate = Number(raw);
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error(`Invalid rate for ${code}`);
    }
    updates.push({ currency: code, rate: code === "USD" ? 1 : rate });
  }

  for (const update of updates) {
    await prisma.exchangeRate.upsert({
      where: { tripId_currency: { tripId, currency: update.currency } },
      create: { tripId, currency: update.currency, rate: update.rate },
      update: { rate: update.rate },
    });
  }

  revalidatePath(`/trips/${tripId}`);
  redirect(`/trips/${tripId}?tab=rates`);
}
