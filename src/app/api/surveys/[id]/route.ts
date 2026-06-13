import { NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  await ensureSchema();
  const { id } = await params;
  const rows = await sql`
    SELECT id, title, json, published, created_at AS "createdAt", updated_at AS "updatedAt"
    FROM surveys
    WHERE id = ${id}
  `;
  if (!rows.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(rows[0]);
}

export async function PUT(request: Request, { params }: Params) {
  await ensureSchema();
  const { id } = await params;
  const body = await request.json();
  const { title, json, published } = body;

  const rows = await sql`
    UPDATE surveys
    SET
      title      = COALESCE(${title ?? null}, title),
      json       = COALESCE(${json ? JSON.stringify(json) : null}::jsonb, json),
      published  = COALESCE(${published ?? null}, published),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id, title, json, published, created_at AS "createdAt", updated_at AS "updatedAt"
  `;
  if (!rows.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(rows[0]);
}

export async function DELETE(_req: Request, { params }: Params) {
  await ensureSchema();
  const { id } = await params;
  await sql`DELETE FROM surveys WHERE id = ${id}`;
  return new NextResponse(null, { status: 204 });
}
