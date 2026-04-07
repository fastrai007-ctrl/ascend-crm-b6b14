"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";

export async function createClient(data: {
  companyName: string; contactName: string; email: string; phone?: string;
  platform?: string; monthlyRetainer?: number; setupFee?: number; status?: string;
  listSize?: number; revenueTarget?: number; website?: string; notes?: string;
}) {
  await prisma.client.create({ data: { ...data, startDate: new Date() } });
  revalidatePath("/clients");
}

export async function updateClient(id: string, data: Partial<{
  companyName: string; contactName: string; email: string; phone: string;
  platform: string; monthlyRetainer: number; setupFee: number; status: string;
  listSize: number; revenueTarget: number; website: string; notes: string;
}>) {
  await prisma.client.update({ where: { id }, data });
  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
}

export async function deleteClient(id: string) {
  await prisma.client.delete({ where: { id } });
  revalidatePath("/clients");
}

export async function createCampaign(data: {
  name: string; clientId: string; type?: string; status?: string;
  subject?: string; sendDate?: string; openRate?: number; clickRate?: number;
  revenue?: number; notes?: string;
}) {
  const { sendDate, ...rest } = data;
  await prisma.campaign.create({
    data: { ...rest, sendDate: sendDate ? new Date(sendDate) : undefined },
  });
  revalidatePath("/campaigns");
  revalidatePath(`/clients/${data.clientId}`);
}

export async function updateCampaign(id: string, data: Partial<{
  name: string; type: string; status: string; subject: string;
  sendDate: string; openRate: number; clickRate: number; revenue: number; notes: string;
}>) {
  const { sendDate, ...rest } = data;
  await prisma.campaign.update({
    where: { id },
    data: { ...rest, sendDate: sendDate ? new Date(sendDate) : undefined },
  });
  revalidatePath("/campaigns");
}

export async function deleteCampaign(id: string) {
  await prisma.campaign.delete({ where: { id } });
  revalidatePath("/campaigns");
}

export async function createFlow(data: {
  name: string; clientId: string; type?: string; status?: string;
  revenueGenerated?: number; emailCount?: number; notes?: string;
}) {
  await prisma.flow.create({ data });
  revalidatePath("/flows");
  revalidatePath(`/clients/${data.clientId}`);
}

export async function updateFlow(id: string, data: Partial<{
  name: string; type: string; status: string;
  revenueGenerated: number; emailCount: number; notes: string;
}>) {
  await prisma.flow.update({ where: { id }, data });
  revalidatePath("/flows");
}

export async function deleteFlow(id: string) {
  await prisma.flow.delete({ where: { id } });
  revalidatePath("/flows");
}

export async function createLead(data: {
  name: string; email?: string; phone?: string; company?: string;
  platform?: string; monthlyRevenue?: number; source?: string; stage?: string; notes?: string;
}) {
  await prisma.lead.create({ data });
  revalidatePath("/leads");
}

export async function updateLeadStage(id: string, stage: string) {
  await prisma.lead.update({ where: { id }, data: { stage } });
  revalidatePath("/leads");
}

export async function deleteLead(id: string) {
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/leads");
}

export async function createExpense(data: { title: string; amount: number; purpose?: string; month: string }) {
  await prisma.expense.create({ data });
  revalidatePath("/financials");
}

export async function deleteExpense(id: string) {
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/financials");
}
