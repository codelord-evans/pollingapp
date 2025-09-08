'use client';

import { useState, useEffect, useCallback } from 'react';
import { Poll, CreatePollData, UpdatePollData, PollFilters, SortOptions, PaginationOptions, PaginatedResponse, Vote } from '@/lib/types';
import { useAuthApi } from './use-auth';

interface UsePollsOptions {
  filters?: PollFilters;
  sort?: SortOptions;
  pagination?: PaginationOptions;
}

export function usePolls(options: UsePollsOptions = {}) {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { authFetch } = useAuthApi();

  const fetchPolls = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const searchParams = new URLSearchParams();

      if (options.filters?.search) searchParams.append('search', options.filters.search);
      if (options.filters?.status) searchParams.append('status', options.filters.status);
      if (options.filters?.isPublic !== undefined) searchParams.append('isPublic', String(options.filters.isPublic));
      if (options.filters?.creatorId) searchParams.append('creatorId', options.filters.creatorId);
      if (options.sort?.field) searchParams.append('sortBy', options.sort.field);
      if (options.sort?.order) searchParams.append('sortOrder', options.sort.order);
      if (options.pagination?.page) searchParams.append('page', String(options.pagination.page));
      if (options.pagination?.limit) searchParams.append('limit', String(options.pagination.limit));

      const response = await authFetch(`/api/polls?${searchParams.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to fetch polls');
      }

      const data: PaginatedResponse<Poll> = await response.json();

      setPolls(data.data);
      setTotalCount(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [authFetch, options]);

  useEffect(() => {
    fetchPolls();
  }, [fetchPolls]);

  const refetch = useCallback(() => {
    fetchPolls();
  }, [fetchPolls]);

  return {
    polls,
    loading,
    error,
    totalCount,
    totalPages,
    refetch,
  };
}

export function usePoll(pollId: string) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { authFetch } = useAuthApi();

  const fetchPoll = useCallback(async () => {
    if (!pollId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await authFetch(`/api/polls/${pollId}`);

      if (!response.ok) {
        throw new Error('Failed to fetch poll');
      }

      const data = await response.json();
      setPoll(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [authFetch, pollId]);

  useEffect(() => {
    fetchPoll();
  }, [fetchPoll]);

  const refetch = useCallback(() => {
    fetchPoll();
  }, [fetchPoll]);

  return {
    poll,
    loading,
    error,
    refetch,
  };
}

export function usePollMutations() {
  const { authFetch } = useAuthApi();

  const createPoll = async (data: CreatePollData): Promise<Poll> => {
    const response = await authFetch('/api/polls', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create poll');
    }

    const result = await response.json();
    return result.data;
  };

  const updatePoll = async (pollId: string, data: UpdatePollData): Promise<Poll> => {
    const response = await authFetch(`/api/polls/${pollId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update poll');
    }

    const result = await response.json();
    return result.data;
  };

  const deletePoll = async (pollId: string): Promise<void> => {
    const response = await authFetch(`/api/polls/${pollId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete poll');
    }
  };

  const votePoll = async (pollId: string, optionIds: string[]): Promise<Vote[]> => {
    const response = await authFetch('/api/votes', {
      method: 'POST',
      body: JSON.stringify({ pollId, optionIds }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to vote');
    }

    const result = await response.json();
    return result.data;
  };

  const removeVote = async (pollId: string): Promise<void> => {
    const response = await authFetch(`/api/votes/${pollId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to remove vote');
    }
  };

  return {
    createPoll,
    updatePoll,
    deletePoll,
    votePoll,
    removeVote,
  };
}

export function useUserPolls(userId?: string) {
  const filters: PollFilters = userId ? { creatorId: userId } : {};
  const sort: SortOptions = { field: 'createdAt', order: 'desc' };

  return usePolls({ filters, sort });
}

export function usePublicPolls() {
  const filters: PollFilters = { isPublic: true };
  const sort: SortOptions = { field: 'createdAt', order: 'desc' };

  return usePolls({ filters, sort });
}

export function usePollSearch(searchQuery: string) {
  const filters: PollFilters = { search: searchQuery, isPublic: true };
  const sort: SortOptions = { field: 'totalVotes', order: 'desc' };

  return usePolls({ filters, sort });
}

export function usePollStats(pollId: string) {
  const [stats, setStats] = useState<{
    totalVotes: number;
    uniqueVoters: number;
    viewCount: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { authFetch } = useAuthApi();

  const fetchStats = useCallback(async () => {
    if (!pollId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await authFetch(`/api/polls/${pollId}/stats`);

      if (!response.ok) {
        throw new Error('Failed to fetch poll stats');
      }

      const data = await response.json();
      setStats(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [authFetch, pollId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    refetch: fetchStats,
  };
}
