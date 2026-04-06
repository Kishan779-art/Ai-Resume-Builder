import { NextResponse } from "next/server";
import { authorizedBackendRequest } from "@/lib/server-backend";

type Context = {
  params: {
    resumeId: string;
  };
};

export async function GET(_request: Request, context: Context) {
  const { resumeId } = context.params;
  const result = await authorizedBackendRequest({
    method: "GET",
    url: `/resumes/${resumeId}`
  });

  if (!result.ok) {
    return NextResponse.json({ detail: result.detail }, { status: result.status });
  }

  return NextResponse.json(result.response.data);
}

export async function PUT(request: Request, context: Context) {
  const { resumeId } = context.params;
  const body = await request.json();
  const result = await authorizedBackendRequest({
    method: "PUT",
    url: `/resumes/${resumeId}`,
    data: body
  });

  if (!result.ok) {
    return NextResponse.json({ detail: result.detail }, { status: result.status });
  }

  return NextResponse.json(result.response.data);
}

export async function DELETE(_request: Request, context: Context) {
  const { resumeId } = context.params;
  const result = await authorizedBackendRequest({
    method: "DELETE",
    url: `/resumes/${resumeId}`
  });

  if (!result.ok) {
    return NextResponse.json({ detail: result.detail }, { status: result.status });
  }

  return new NextResponse(null, { status: 204 });
}
