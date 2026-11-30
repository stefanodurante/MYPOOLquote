import fs from "node:fs";
import { eq } from "drizzle-orm";

if (!process.env.DATABASE_URL && fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
    const separator = line.indexOf("=");
    if (separator > 0) {
      const key = line.slice(0, separator).trim();
      const value = line.slice(separator + 1).trim();
      if (key && value && !process.env[key]) process.env[key] = value;
    }
  }
}

const editions = [
  {
    plan: "lite" as const,
    email: process.env.LITE_EMAIL ?? "lite@mypoolquote.local",
    password: process.env.LITE_PASSWORD,
    name: process.env.LITE_NAME ?? "Utente LITE",
    organizationId: "org-lite",
    organizationName: "MYPOOL LITE",
    legalName: "MYPOOL LITE S.r.l.",
    taxId: "IT00000000001",
    quotePrefix: "LT",
  },
  {
    plan: "pro" as const,
    email: process.env.PRO_EMAIL ?? "pro@mypoolquote.local",
    password: process.env.PRO_PASSWORD,
    name: process.env.PRO_NAME ?? "Utente PRO",
    organizationId: "org-pro",
    organizationName: "MYPOOL PRO",
    legalName: "MYPOOL PRO S.r.l.",
    taxId: "IT00000000002",
    quotePrefix: "PR",
  },
];

async function main() {
  const missing = editions.filter((edition) => !edition.password || edition.password.length < 12);
  if (missing.length > 0) {
    throw new Error("Set LITE_PASSWORD and PRO_PASSWORD, each with at least 12 characters.");
  }

  const { auth } = await import("../lib/auth");
  const { db } = await import("../lib/db");
  const { organizations, user } = await import("../lib/db/schema");

  for (const edition of editions) {
    await db
      .insert(organizations)
      .values({
        id: edition.organizationId,
        name: edition.organizationName,
        legalName: edition.legalName,
        taxId: edition.taxId,
        address: "Via Roma 1",
        postalCode: "20100",
        city: "Milano",
        phone: "0200000000",
        email: edition.email,
        quotePrefix: edition.quotePrefix,
        profileCompleted: true,
      })
      .onConflictDoUpdate({
        target: organizations.id,
        set: {
          name: edition.organizationName,
          legalName: edition.legalName,
          taxId: edition.taxId,
          address: "Via Roma 1",
          postalCode: "20100",
          city: "Milano",
          phone: "0200000000",
          email: edition.email,
          quotePrefix: edition.quotePrefix,
          profileCompleted: true,
          updatedAt: new Date(),
        },
      });

    const [existing] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, edition.email))
      .limit(1);

    if (existing) {
      await db
        .update(user)
        .set({
          role: "professional",
          plan: edition.plan,
          organizationId: edition.organizationId,
          name: edition.name,
        })
        .where(eq(user.id, existing.id));
      console.log(`Edition user updated: ${edition.email} (${edition.plan})`);
      continue;
    }

    const result = await auth.api.signUpEmail({
      body: { email: edition.email, password: edition.password!, name: edition.name },
    });
    if (!result.user?.id) throw new Error(`Unable to create ${edition.email}.`);
    await db
      .update(user)
      .set({ role: "professional", plan: edition.plan, organizationId: edition.organizationId })
      .where(eq(user.id, result.user.id));
    console.log(`Edition user created: ${edition.email} (${edition.plan})`);
  }

  await db.$client.end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
