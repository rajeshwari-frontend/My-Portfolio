import { z } from "zod";
export function failure(error: string, status: number) {
  return Response.json({ data: null, error }, { status });
}
export async function respond(query: () => Promise<unknown>, status = 200) {
  try {
    const data = await query();
    if (data === null) return failure("Record not found", 404);
    return Response.json({ data, error: null }, { status });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "P2002")
        return failure("This record already exists", 409);
      if (error.code === "P2025")
        return failure("Record not found. Save your profile first.", 404);
    }
    console.error(
      "Portfolio database request failed",
      error instanceof Error ? error.name : "Unknown error",
    );
    return failure("Database unavailable", 503);
  }
}
export function detail(query: (id: string) => Promise<unknown>) {
  return async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
  ) {
    const id = z.cuid().safeParse((await params).id);
    if (!id.success) return failure("Invalid ID", 400);
    return respond(() => query(id.data));
  };
}
