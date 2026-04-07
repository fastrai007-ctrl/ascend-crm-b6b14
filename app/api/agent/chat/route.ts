import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

async function callGroq(messages: object[], tools: object[], toolChoice: string | object = "auto") {
  const body: Record<string, unknown> = {
    model: MODEL,
    max_tokens: 2000,
    temperature: 0.3,
    messages,
  };
  if (tools.length > 0) {
    body.tools = tools;
    body.tool_choice = toolChoice;
  }
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Groq error: ${await res.text()}`);
  return res.json();
}

const TOOLS = [
  // ── READ ──────────────────────────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "list_clients",
      description: "List all email marketing clients. Use when asked about clients, retainers, platforms, who is active.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", description: "Filter: ACTIVE, ONBOARDING, PAUSED, CHURNED. Omit for all." },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_campaigns",
      description: "List email campaigns. Use when asked about sends, promos, scheduled campaigns, open rates.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", description: "Filter: DRAFT, SCHEDULED, SENT, PAUSED. Omit for all." },
          clientId: { type: "string", description: "Filter by client ID. Omit for all." },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_flows",
      description: "List email flows/automations. Use when asked about flows, sequences, abandoned cart, welcome series.",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", description: "Filter: DRAFT, ACTIVE, PAUSED. Omit for all." },
          clientId: { type: "string", description: "Filter by client ID. Omit for all." },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_leads",
      description: "List leads/pipeline. Use when asked about leads, prospects, new inquiries.",
      parameters: {
        type: "object",
        properties: {
          stage: { type: "string", description: "Filter: NEW, CONTACTED, QUALIFIED, PROPOSAL, CLOSED_WON, CLOSED_LOST. Omit for all." },
        },
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_expenses",
      description: "List expenses, optionally filtered by month (YYYY-MM).",
      parameters: {
        type: "object",
        properties: {
          month: { type: "string", description: "Filter by month string e.g. '2026-04'." },
        },
      },
    },
  },
  // ── CREATE ────────────────────────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "create_client",
      description: "Add a new client to the CRM. Ask for required fields before calling.",
      parameters: {
        type: "object",
        properties: {
          companyName: { type: "string" },
          contactName: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          platform: { type: "string", description: "e.g. Shopify, WooCommerce, Klaviyo, BigCommerce" },
          monthlyRetainer: { type: "number" },
          setupFee: { type: "number" },
          status: { type: "string", description: "ACTIVE, ONBOARDING, PAUSED, CHURNED" },
          listSize: { type: "number", description: "Email list size" },
          revenueTarget: { type: "number", description: "Monthly revenue target in dollars" },
          website: { type: "string" },
          notes: { type: "string" },
        },
        required: ["companyName", "contactName", "email"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_client",
      description: "Update an existing client's details. Only include fields to change.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string", description: "Client ID — get from list_clients first" },
          companyName: { type: "string" },
          contactName: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          platform: { type: "string" },
          monthlyRetainer: { type: "number" },
          setupFee: { type: "number" },
          status: { type: "string" },
          listSize: { type: "number" },
          revenueTarget: { type: "number" },
          website: { type: "string" },
          notes: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_client",
      description: "Delete a client by ID. This also removes their campaigns and flows. Always confirm before deleting.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_campaign",
      description: "Create a new email campaign for a client.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string" },
          clientId: { type: "string" },
          type: { type: "string", description: "PROMO, WELCOME, SALE, ABANDONED, FLASH" },
          status: { type: "string", description: "DRAFT, SCHEDULED, SENT, PAUSED" },
          subject: { type: "string", description: "Email subject line" },
          sendDate: { type: "string", description: "ISO date e.g. 2026-05-01" },
          openRate: { type: "number", description: "Open rate percentage" },
          clickRate: { type: "number", description: "Click rate percentage" },
          revenue: { type: "number", description: "Revenue attributed in dollars" },
          notes: { type: "string" },
        },
        required: ["name", "clientId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_campaign",
      description: "Update a campaign's status, metrics, or details.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          type: { type: "string" },
          status: { type: "string" },
          subject: { type: "string" },
          sendDate: { type: "string" },
          openRate: { type: "number" },
          clickRate: { type: "number" },
          revenue: { type: "number" },
          notes: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_flow",
      description: "Create a new email flow/automation for a client.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string" },
          clientId: { type: "string" },
          type: { type: "string", description: "WELCOME, ABANDONED_CART, BROWSE_ABANDON, WINBACK, POST_PURCHASE, VIP" },
          status: { type: "string", description: "DRAFT, ACTIVE, PAUSED" },
          revenueGenerated: { type: "number" },
          emailCount: { type: "number" },
          notes: { type: "string" },
        },
        required: ["name", "clientId"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_flow",
      description: "Update a flow's status, revenue, or details.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          type: { type: "string" },
          status: { type: "string" },
          revenueGenerated: { type: "number" },
          emailCount: { type: "number" },
          notes: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_lead",
      description: "Add a new lead/prospect to the pipeline.",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          company: { type: "string" },
          platform: { type: "string", description: "Their ecom platform" },
          monthlyRevenue: { type: "number", description: "Their monthly revenue" },
          source: { type: "string", description: "e.g. Referral, Website, Social, Cold Outreach" },
          stage: { type: "string", description: "NEW, CONTACTED, QUALIFIED, PROPOSAL, CLOSED_WON, CLOSED_LOST" },
          notes: { type: "string" },
        },
        required: ["name"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "update_lead",
      description: "Update a lead's stage, notes, or info.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" },
          company: { type: "string" },
          platform: { type: "string" },
          monthlyRevenue: { type: "number" },
          source: { type: "string" },
          stage: { type: "string" },
          notes: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_lead",
      description: "Delete a lead by ID.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string" },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_expense",
      description: "Log a new expense.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          amount: { type: "number", description: "Amount in dollars" },
          purpose: { type: "string" },
          month: { type: "string", description: "YYYY-MM format e.g. 2026-04" },
        },
        required: ["title", "amount", "month"],
      },
    },
  },
  // ── MEMORY ────────────────────────────────────────────────────────────────────
  {
    type: "function",
    function: {
      name: "save_memory",
      description: "Save a fact to persistent memory for future conversations.",
      parameters: {
        type: "object",
        properties: {
          key: { type: "string" },
          value: { type: "string" },
        },
        required: ["key", "value"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "delete_memory",
      description: "Delete a fact from persistent memory.",
      parameters: {
        type: "object",
        properties: {
          key: { type: "string" },
        },
        required: ["key"],
      },
    },
  },
];

async function executeTool(name: string, args: Record<string, unknown>): Promise<string> {
  try {
    switch (name) {
      // ── READ ────────────────────────────────────────────────────────────────
      case "list_clients": {
        const where = args.status ? { status: args.status as string } : {};
        const clients = await prisma.client.findMany({ where, include: { campaigns: true, flows: true }, orderBy: { createdAt: "desc" } });
        return JSON.stringify(clients);
      }
      case "list_campaigns": {
        const where: Record<string, unknown> = {};
        if (args.status) where.status = args.status;
        if (args.clientId) where.clientId = args.clientId;
        const campaigns = await prisma.campaign.findMany({ where, include: { client: true }, orderBy: { createdAt: "desc" }, take: 50 });
        return JSON.stringify(campaigns);
      }
      case "list_flows": {
        const where: Record<string, unknown> = {};
        if (args.status) where.status = args.status;
        if (args.clientId) where.clientId = args.clientId;
        const flows = await prisma.flow.findMany({ where, include: { client: true }, orderBy: { createdAt: "desc" }, take: 50 });
        return JSON.stringify(flows);
      }
      case "list_leads": {
        const where = args.stage ? { stage: args.stage as string } : {};
        const leads = await prisma.lead.findMany({ where, orderBy: { createdAt: "desc" }, take: 50 });
        return JSON.stringify(leads);
      }
      case "list_expenses": {
        const where = args.month ? { month: args.month as string } : {};
        const expenses = await prisma.expense.findMany({ where, orderBy: { createdAt: "desc" } });
        return JSON.stringify(expenses);
      }

      // ── CLIENTS ─────────────────────────────────────────────────────────────
      case "create_client": {
        const client = await prisma.client.create({
          data: {
            companyName: args.companyName as string,
            contactName: args.contactName as string,
            email: args.email as string,
            phone: args.phone as string | undefined,
            platform: (args.platform as string) ?? "Shopify",
            monthlyRetainer: args.monthlyRetainer ? Number(args.monthlyRetainer) : undefined,
            setupFee: args.setupFee ? Number(args.setupFee) : undefined,
            status: (args.status as string) ?? "ACTIVE",
            listSize: args.listSize ? Number(args.listSize) : undefined,
            revenueTarget: args.revenueTarget ? Number(args.revenueTarget) : undefined,
            website: args.website as string | undefined,
            notes: args.notes as string | undefined,
          },
        });
        return `Client created: ${client.companyName} (ID: ${client.id})`;
      }
      case "update_client": {
        const { id, ...fields } = args;
        if (fields.monthlyRetainer !== undefined) fields.monthlyRetainer = Number(fields.monthlyRetainer);
        if (fields.setupFee !== undefined) fields.setupFee = Number(fields.setupFee);
        if (fields.listSize !== undefined) fields.listSize = Number(fields.listSize);
        if (fields.revenueTarget !== undefined) fields.revenueTarget = Number(fields.revenueTarget);
        const client = await prisma.client.update({ where: { id: id as string }, data: fields as Record<string, unknown> });
        return `Client updated: ${client.companyName}`;
      }
      case "delete_client": {
        await prisma.client.delete({ where: { id: args.id as string } });
        return `Client deleted (ID: ${args.id})`;
      }

      // ── CAMPAIGNS ───────────────────────────────────────────────────────────
      case "create_campaign": {
        const campaign = await prisma.campaign.create({
          data: {
            name: args.name as string,
            clientId: args.clientId as string,
            type: (args.type as string) ?? "PROMO",
            status: (args.status as string) ?? "DRAFT",
            subject: args.subject as string | undefined,
            sendDate: args.sendDate ? new Date(args.sendDate as string) : undefined,
            openRate: args.openRate ? Number(args.openRate) : undefined,
            clickRate: args.clickRate ? Number(args.clickRate) : undefined,
            revenue: args.revenue ? Number(args.revenue) : undefined,
            notes: args.notes as string | undefined,
          },
        });
        return `Campaign created: ${campaign.name} (ID: ${campaign.id})`;
      }
      case "update_campaign": {
        const { id, sendDate, ...fields } = args;
        if (fields.openRate !== undefined) fields.openRate = Number(fields.openRate);
        if (fields.clickRate !== undefined) fields.clickRate = Number(fields.clickRate);
        if (fields.revenue !== undefined) fields.revenue = Number(fields.revenue);
        const campaign = await prisma.campaign.update({
          where: { id: id as string },
          data: { ...fields as Record<string, unknown>, ...(sendDate ? { sendDate: new Date(sendDate as string) } : {}) },
        });
        return `Campaign updated: ${campaign.name}`;
      }

      // ── FLOWS ───────────────────────────────────────────────────────────────
      case "create_flow": {
        const flow = await prisma.flow.create({
          data: {
            name: args.name as string,
            clientId: args.clientId as string,
            type: (args.type as string) ?? "WELCOME",
            status: (args.status as string) ?? "DRAFT",
            revenueGenerated: args.revenueGenerated ? Number(args.revenueGenerated) : undefined,
            emailCount: args.emailCount ? Number(args.emailCount) : undefined,
            notes: args.notes as string | undefined,
          },
        });
        return `Flow created: ${flow.name} (ID: ${flow.id})`;
      }
      case "update_flow": {
        const { id, ...fields } = args;
        if (fields.revenueGenerated !== undefined) fields.revenueGenerated = Number(fields.revenueGenerated);
        if (fields.emailCount !== undefined) fields.emailCount = Number(fields.emailCount);
        const flow = await prisma.flow.update({ where: { id: id as string }, data: fields as Record<string, unknown> });
        return `Flow updated: ${flow.name}`;
      }

      // ── LEADS ───────────────────────────────────────────────────────────────
      case "create_lead": {
        const lead = await prisma.lead.create({
          data: {
            name: args.name as string,
            email: args.email as string | undefined,
            phone: args.phone as string | undefined,
            company: args.company as string | undefined,
            platform: args.platform as string | undefined,
            monthlyRevenue: args.monthlyRevenue ? Number(args.monthlyRevenue) : undefined,
            source: args.source as string | undefined,
            stage: (args.stage as string) ?? "NEW",
            notes: args.notes as string | undefined,
          },
        });
        return `Lead created: ${lead.name} (ID: ${lead.id})`;
      }
      case "update_lead": {
        const { id, ...fields } = args;
        if (fields.monthlyRevenue !== undefined) fields.monthlyRevenue = Number(fields.monthlyRevenue);
        const lead = await prisma.lead.update({ where: { id: id as string }, data: fields as Record<string, unknown> });
        return `Lead updated: ${lead.name}`;
      }
      case "delete_lead": {
        await prisma.lead.delete({ where: { id: args.id as string } });
        return `Lead deleted (ID: ${args.id})`;
      }

      // ── EXPENSES ────────────────────────────────────────────────────────────
      case "create_expense": {
        const expense = await prisma.expense.create({
          data: {
            title: args.title as string,
            amount: Number(args.amount),
            purpose: args.purpose as string | undefined,
            month: args.month as string,
          },
        });
        return `Expense logged: ${expense.title} — $${expense.amount}`;
      }

      // ── MEMORY ──────────────────────────────────────────────────────────────
      case "save_memory": {
        await prisma.agentMemory.upsert({
          where: { key: args.key as string },
          create: { key: args.key as string, value: args.value as string },
          update: { value: args.value as string },
        });
        return `Remembered: ${args.key} = ${args.value}`;
      }
      case "delete_memory": {
        await prisma.agentMemory.delete({ where: { key: args.key as string } }).catch(() => {});
        return `Deleted memory: ${args.key}`;
      }

      default:
        return `Unknown tool: ${name}`;
    }
  } catch (e: unknown) {
    return `Tool error: ${e instanceof Error ? e.message : String(e)}`;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId } = await req.json();
    if (!message || !sessionId) {
      return NextResponse.json({ error: "message and sessionId required" }, { status: 400 });
    }

    const [memoryRows, historyRows] = await Promise.all([
      prisma.agentMemory.findMany({ orderBy: { updatedAt: "desc" } }),
      prisma.agentConversation.findMany({
        where: { sessionId },
        orderBy: { createdAt: "asc" },
        take: 20,
      }),
    ]);

    const memorySection = memoryRows.length > 0
      ? `\n\n[PERSISTENT MEMORY]\n${memoryRows.map((m) => `• ${m.key}: ${m.value}`).join("\n")}\n`
      : "";

    const systemPrompt = `You are an AI assistant for Ascend Marketing AS, an ecommerce email marketing agency. You manage clients' Klaviyo/Shopify email strategy — campaigns, flows, and list growth.

You have full read and write access to the CRM. You can:
- List, create, update, and delete clients (ecom brands on Shopify/WooCommerce/etc.)
- List, create, and update campaigns (one-time email sends: promos, sales, flash events)
- List, create, and update flows (automated sequences: welcome, abandoned cart, winback, etc.)
- List, create, update, and delete leads in the sales pipeline
- Log expenses

Rules:
1. Never guess or hallucinate — use list tools first or ask the user
2. Ask before write operations — confirm what you're about to do before executing
3. Always fetch live data before answering questions about it
4. Warn before deleting — always ask for confirmation first
5. Be direct and concise in your responses
6. If required fields are missing, ask for them conversationally — do not make them up${memorySection}`;

    const apiMessages: object[] = [
      ...historyRows.map((r) => ({ role: r.role, content: r.content })),
      { role: "user", content: message },
    ];

    let loopMessages = [...apiMessages];
    let finalReply = "";
    let iterations = 0;

    let data = await callGroq([{ role: "system", content: systemPrompt }, ...loopMessages], TOOLS, "auto");

    while (data.choices?.[0]?.finish_reason === "tool_calls" && iterations < 8) {
      iterations++;
      const assistantMsg = data.choices[0].message;
      const toolCalls = assistantMsg.tool_calls ?? [];

      const toolResults = await Promise.all(
        toolCalls.map(async (tc: { id: string; function: { name: string; arguments: string } }) => ({
          role: "tool" as const,
          tool_call_id: tc.id,
          content: await executeTool(tc.function.name, JSON.parse(tc.function.arguments || "{}")),
        }))
      );

      loopMessages = [
        ...loopMessages,
        { role: "assistant", content: assistantMsg.content ?? null, tool_calls: toolCalls },
        ...toolResults,
      ];

      data = await callGroq([{ role: "system", content: systemPrompt }, ...loopMessages], TOOLS, "auto");
    }

    finalReply = data.choices?.[0]?.message?.content ?? "Done.";

    await prisma.agentConversation.createMany({
      data: [
        { sessionId, role: "user", content: message },
        { sessionId, role: "assistant", content: finalReply },
      ],
    });

    return NextResponse.json({ reply: finalReply });
  } catch (e: unknown) {
    console.error("Agent chat error:", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "Agent error" }, { status: 500 });
  }
}
