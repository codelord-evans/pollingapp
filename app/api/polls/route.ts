import { NextRequest, NextResponse } from 'next/server';
import { createPollSchema, pollSearchSchema } from '@/lib/validations/schemas';
import { ApiResponse, PaginatedResponse, Poll, PollStatus } from '@/lib/types';

// Mock data for demonstration
const mockPolls: Poll[] = [
  {
    id: 'poll-1',
    title: 'What is your favorite programming language?',
    description: 'Help us understand the most popular programming languages among developers.',
    creatorId: 'user-123',
    creator: {
      id: 'user-123',
      email: 'demo@example.com',
      username: 'demo_user',
      firstName: 'Demo',
      lastName: 'User',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    options: [
      {
        id: 'option-1',
        pollId: 'poll-1',
        text: 'JavaScript',
        order: 0,
        votes: [],
        voteCount: 15,
      },
      {
        id: 'option-2',
        pollId: 'poll-1',
        text: 'Python',
        order: 1,
        votes: [],
        voteCount: 12,
      },
      {
        id: 'option-3',
        pollId: 'poll-1',
        text: 'TypeScript',
        order: 2,
        votes: [],
        voteCount: 8,
      },
      {
        id: 'option-4',
        pollId: 'poll-1',
        text: 'Go',
        order: 3,
        votes: [],
        voteCount: 5,
      },
    ],
    isPublic: true,
    allowMultipleVotes: false,
    expiresAt: null,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    totalVotes: 40,
    status: PollStatus.ACTIVE,
  },
  {
    id: 'poll-2',
    title: 'Best time for team meetings?',
    description: 'Let\'s find the optimal time for our weekly team meetings.',
    creatorId: 'user-123',
    creator: {
      id: 'user-123',
      email: 'demo@example.com',
      username: 'demo_user',
      firstName: 'Demo',
      lastName: 'User',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    options: [
      {
        id: 'option-5',
        pollId: 'poll-2',
        text: '9:00 AM',
        order: 0,
        votes: [],
        voteCount: 3,
      },
      {
        id: 'option-6',
        pollId: 'poll-2',
        text: '11:00 AM',
        order: 1,
        votes: [],
        voteCount: 7,
      },
      {
        id: 'option-7',
        pollId: 'poll-2',
        text: '2:00 PM',
        order: 2,
        votes: [],
        voteCount: 4,
      },
    ],
    isPublic: false,
    allowMultipleVotes: true,
    expiresAt: new Date('2024-02-01'),
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-10'),
    totalVotes: 14,
    status: PollStatus.ACTIVE,
  },
];

// GET /api/polls - Fetch polls with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Extract query parameters
    const queryParams = {
      search: searchParams.get('search') || undefined,
      status: searchParams.get('status') || undefined,
      isPublic: searchParams.get('isPublic') ? searchParams.get('isPublic') === 'true' : undefined,
      creatorId: searchParams.get('creatorId') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    };

    // Validate query parameters
    const validatedParams = pollSearchSchema.parse(queryParams);

    // TODO: Implement actual database query
    // For now, we'll filter the mock data
    let filteredPolls = [...mockPolls];

    // Apply filters
    if (validatedParams.search) {
      const searchTerm = validatedParams.search.toLowerCase();
      filteredPolls = filteredPolls.filter(poll =>
        poll.title.toLowerCase().includes(searchTerm) ||
        poll.description?.toLowerCase().includes(searchTerm)
      );
    }

    if (validatedParams.status) {
      filteredPolls = filteredPolls.filter(poll => poll.status === validatedParams.status);
    }

    if (validatedParams.isPublic !== undefined) {
      filteredPolls = filteredPolls.filter(poll => poll.isPublic === validatedParams.isPublic);
    }

    if (validatedParams.creatorId) {
      filteredPolls = filteredPolls.filter(poll => poll.creatorId === validatedParams.creatorId);
    }

    // Apply sorting
    filteredPolls.sort((a, b) => {
      const field = validatedParams.sortBy!;
      const order = validatedParams.sortOrder!;

      let aValue: any = a[field as keyof Poll];
      let bValue: any = b[field as keyof Poll];

      if (field === 'createdAt' || field === 'updatedAt') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (order === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    // Apply pagination
    const total = filteredPolls.length;
    const totalPages = Math.ceil(total / validatedParams.limit!);
    const startIndex = (validatedParams.page! - 1) * validatedParams.limit!;
    const endIndex = startIndex + validatedParams.limit!;
    const paginatedPolls = filteredPolls.slice(startIndex, endIndex);

    const response: PaginatedResponse<Poll> = {
      success: true,
      data: paginatedPolls,
      pagination: {
        page: validatedParams.page!,
        limit: validatedParams.limit!,
        total,
        totalPages,
      },
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('GET /api/polls error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          message: 'Invalid query parameters',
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

// POST /api/polls - Create a new poll
export async function POST(request: NextRequest) {
  try {
    // TODO: Extract user from JWT token
    const userId = 'user-123'; // Placeholder

    const body = await request.json();

    // Validate request body
    const validatedData = createPollSchema.parse(body);

    // TODO: Implement actual poll creation logic
    // This is a placeholder implementation

    const pollId = `poll-${Date.now()}`;
    const now = new Date();

    // Create poll options
    const options = validatedData.options.map((optionText, index) => ({
      id: `option-${Date.now()}-${index}`,
      pollId,
      text: optionText,
      order: index,
      votes: [],
      voteCount: 0,
    }));

    // Create new poll
    const newPoll: Poll = {
      id: pollId,
      title: validatedData.title,
      description: validatedData.description || null,
      creatorId: userId,
      creator: {
        id: userId,
        email: 'demo@example.com',
        username: 'demo_user',
        firstName: 'Demo',
        lastName: 'User',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      },
      options,
      isPublic: validatedData.isPublic,
      allowMultipleVotes: validatedData.allowMultipleVotes,
      expiresAt: validatedData.expiresAt || null,
      createdAt: now,
      updatedAt: now,
      totalVotes: 0,
      status: PollStatus.ACTIVE,
    };

    // TODO: Save poll to database
    // await db.poll.create({ data: newPoll });

    // Add to mock data for demonstration
    mockPolls.unshift(newPoll);

    const response: ApiResponse<Poll> = {
      success: true,
      data: newPoll,
      message: 'Poll created successfully',
    };

    return NextResponse.json(response, { status: 201 });

  } catch (error) {
    console.error('POST /api/polls error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          message: 'Invalid poll data',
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
