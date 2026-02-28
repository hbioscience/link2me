import { NextResponse } from 'next/server';

interface APISuccessResponse<T> {
  data: T;
  error: null;
}

interface APIErrorResponse {
  data: null;
  error: { message: string; code: string };
}

export function apiSuccess<T>(data: T, status = 200): NextResponse<APISuccessResponse<T>> {
  return NextResponse.json({ data, error: null }, { status });
}

export function apiError(message: string, status = 400, code?: string): NextResponse<APIErrorResponse> {
  return NextResponse.json(
    { data: null, error: { message, code: code ?? `ERR_${status}` } },
    { status }
  );
}

export function apiValidationError(errors: string[]): NextResponse<APIErrorResponse> {
  return NextResponse.json(
    {
      data: null,
      error: { message: errors.join(', '), code: 'VALIDATION_ERROR' },
    },
    { status: 422 }
  );
}
