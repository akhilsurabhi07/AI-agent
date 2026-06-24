import { NextResponse } from "next/server";
import { publishFree } from "@/lib/portfolio-store";
import { PUBLISH_CONFIG } from "@/lib/publish-config";
import type { ResumeData, TemplateId } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json() as { data: ResumeData; templateId: TemplateId };
    if (!body.data || !body.templateId) {
      return NextResponse.json({ error: "Missing portfolio data" }, { status: 400 });
    }

    const name = body.data.name || "portfolio";
    const portfolio = await publishFree(body.data, body.templateId, name);

    const publicUrl = `${PUBLISH_CONFIG.appUrl}/p/${portfolio.slug}`;
    return NextResponse.json({ slug: portfolio.slug, publicUrl });
  } catch (err) {
    console.error("[publish/free]", err);
    return NextResponse.json({ error: "Failed to publish portfolio" }, { status: 500 });
  }
}
