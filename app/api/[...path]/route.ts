import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_BASE_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_API_URL ||
  "https://leonardodcomp--auralex-consulta-api.us-east.modal.run"
).replace(/\/+$/, "");

const PROXY_TIMEOUT_MS = 70_000;

async function forwardRequest(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  const { path } = await params;
  const targetPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  const search = request.nextUrl.search;
  const targetUrl = `${BACKEND_BASE_URL}/${targetPath}${search}`;

  const method = request.method.toUpperCase();
  const isMutation = method === "POST" || method === "PUT" || method === "PATCH";
  const apiKey =
    request.headers.get("x-api-key") || process.env.NEXT_PUBLIC_API_KEY || "";

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (isMutation) {
    headers["Content-Type"] = "application/json";
  }
  if (apiKey) {
    headers["x-api-key"] = apiKey;
  }

  const body = isMutation ? await request.text() : undefined;

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(PROXY_TIMEOUT_MS),
    });

    const responseContentType =
      upstreamResponse.headers.get("content-type") || "application/json";
    const responseBody = await upstreamResponse.text();

    if (!upstreamResponse.ok) {
      console.log("[Aura Lex Proxy Error]", {
        targetUrl,
        status: upstreamResponse.status,
        hasApiKey: Boolean(apiKey),
        responseBody,
      });
    }

    return new Response(responseBody, {
      status: upstreamResponse.status,
      headers: {
        "content-type": responseContentType,
      },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError");

    return Response.json(
      {
        detail: isTimeout
          ? "A API demorou além do esperado para responder (cold start). Tente novamente em instantes."
          : "Não foi possível alcançar a API do Aura Lex no momento. Tente novamente em instantes.",
      },
      { status: isTimeout ? 504 : 503 }
    );
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  return forwardRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  return forwardRequest(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  return forwardRequest(request, context);
}
