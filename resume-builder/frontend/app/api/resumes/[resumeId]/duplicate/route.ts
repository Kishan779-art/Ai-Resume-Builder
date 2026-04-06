import { NextResponse } from "next/server";
import { authorizedBackendRequest } from "@/lib/server-backend";

type Context = {
  params: {
    resumeId: string;
  };
};

export async function POST(_request: Request, context: Context) {
  const { resumeId } = context.params;
  const result = await authorizedBackendRequest({
    method: "POST",
    url: `/resumes/${resumeId}/duplicate`
  });

  if (!result.ok) {
    return NextResponse.json({ detail: result.detail }, { status: result.status });
  }

  return NextResponse.json(result.response.data, { status: 201 });
}
