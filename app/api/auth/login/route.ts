import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validations/schemas';
import { ApiResponse, UserSession } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validatedData = loginSchema.parse(body);

    // TODO: Implement actual authentication logic
    // This is a placeholder implementation

    // Simulate database user lookup
    const user = {
      id: 'user-123',
      email: validatedData.email,
      username: 'demo_user',
      firstName: 'Demo',
      lastName: 'User',
      avatar: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // TODO: Verify password with hashed password from database
    // For now, we'll accept any password for demo purposes
    if (validatedData.password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid credentials',
          message: 'Email or password is incorrect',
        } as ApiResponse,
        { status: 401 }
      );
    }

    // TODO: Generate proper JWT token
    const token = `demo-token-${Date.now()}`;

    const session: UserSession = {
      user,
      token,
    };

    const response: ApiResponse<UserSession> = {
      success: true,
      data: session,
      message: 'Login successful',
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Login error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          message: 'Invalid input data',
        } as ApiResponse,
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        message: 'An unexpected error occurred',
      } as ApiResponse,
      { status: 500 }
    );
  }
}
