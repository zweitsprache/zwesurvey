import { NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";

export async function GET() {
  await ensureSchema();
  const rows = await sql`
    SELECT id, title, published, created_at AS "createdAt", updated_at AS "updatedAt"
    FROM surveys
    ORDER BY created_at DESC
  `;
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  await ensureSchema();
  const body = await request.json();
  const { id, title, json, published } = body;

  const rows = await sql`
    INSERT INTO surveys (id, title, json, published)
    VALUES (${id}, ${title}, ${JSON.stringify(json)}, ${published ?? false})
    RETURNING id, title, published, created_at AS "createdAt", updated_at AS "updatedAt"
  `;
  return NextResponse.json(rows[0], { status: 201 });
}
