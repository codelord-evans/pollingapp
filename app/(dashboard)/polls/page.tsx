'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  PlusCircle,
  Search,
  Filter,
  SortDesc,
  Grid3X3,
  List,
  Loader2,
  AlertCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { useAuth } from '@/hooks/use-auth';
import { usePolls, usePollMutations } from '@/hooks/use-polls';
import { PollCard } from '@/components/polls/poll-card';
import { PollStatus, PollFilters, SortOptions } from '@/lib/types';

type ViewMode = 'grid' | 'list';

export default function PollsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { deletePoll } = usePollMutations();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<PollStatus | 'all'>(
    (searchParams.get('status') as PollStatus) || 'all'
  );
  const [sortOption, setSortOption] = useState<SortOptions>({
    field: 'createdAt',
    order: 'desc'
  });

  const filters: PollFilters = {
    ...(searchQuery && { search: searchQuery }),
    ...(statusFilter !== 'all' && { status: statusFilter }),
    creatorId: user?.id, // Only show user's polls
  };

  const { polls, loading, error, refetch, totalCount } = usePolls({
    filters,
    sort: sortOption,
    pagination: { page: 1, limit: 20 }
  });

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (statusFilter !== 'all') params.set('status', statusFilter);

    const newUrl = params.toString() ? `?${params.toString()}` : '';
    router.replace(`/polls${newUrl}`, { scroll: false });
  }, [searchQuery, statusFilter, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refetch();
  };

  const handleDeletePoll = async (pollId: string) => {
    if (window.confirm('Are you sure you want to delete this poll? This action cannot be undone.')) {
      try {
        await deletePoll(pollId);
        refetch();
      } catch (error) {
        console.error('Failed to delete poll:', error);
        alert('Failed to delete poll. Please try again.');
      }
    }
  };

  const handleEditPoll = (pollId: string) => {
    router.push(`/polls/${pollId}/edit`);
  };

  const getStatusBadgeProps = (status: PollStatus) => {
    switch (status) {
      case PollStatus.ACTIVE:
        return { variant: 'default' as const, label: 'Active' };
      case PollStatus.CLOSED:
        return { variant: 'destructive' as const, label: 'Closed' };
      case PollStatus.DRAFT:
        return { variant: 'secondary' as const, label: 'Draft' };
      case PollStatus.EXPIRED:
        return { variant: 'outline' as const, label: 'Expired' };
      default:
        return { variant: 'secondary' as const, label: status };
    }
  };

  const statusCounts = {
    all: totalCount,
    active: polls?.filter(p => p.status === PollStatus.ACTIVE).length || 0,
    closed: polls?.filter(p => p.status === PollStatus.CLOSED).length || 0,
    draft: polls?.filter(p => p.status === PollStatus.DRAFT).length || 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Polls</h1>
          <p className="text-gray-600 mt-1">
            Manage and view all your polls in one place
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/polls/create">
            <PlusCircle className="mr-2 h-5 w-5" />
            Create New Poll
          </Link>
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search your polls..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>

            <div className="flex gap-2">
              {/* Status Filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    Status: {statusFilter === 'all' ? 'All' : statusFilter}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                    All ({statusCounts.all})
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter(PollStatus.ACTIVE)}>
                    Active ({statusCounts.active})
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter(PollStatus.CLOSED)}>
                    Closed ({statusCounts.closed})
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter(PollStatus.DRAFT)}>
                    Draft ({statusCounts.draft})
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Sort */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <SortDesc className="h-4 w-4" />
                    Sort
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => setSortOption({ field: 'createdAt', order: 'desc' })}
                  >
                    Newest First
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setSortOption({ field: 'createdAt', order: 'asc' })}
                  >
                    Oldest First
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setSortOption({ field: 'totalVotes', order: 'desc' })}
                  >
                    Most Voted
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setSortOption({ field: 'title', order: 'asc' })}
                  >
                    Alphabetical
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* View Mode */}
              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Summary */}
      {polls && polls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            Total: {totalCount} polls
          </Badge>
          <Badge variant="default">
            {statusCounts.active} Active
          </Badge>
          <Badge variant="secondary">
            {statusCounts.draft} Draft
          </Badge>
          <Badge variant="destructive">
            {statusCounts.closed} Closed
          </Badge>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading your polls...</span>
          </div>
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load polls. Please try again later.
          </AlertDescription>
        </Alert>
      ) : !polls || polls.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="max-w-md mx-auto">
              <PlusCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchQuery || statusFilter !== 'all'
                  ? 'No polls found'
                  : 'No polls yet'
                }
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your search or filters to find what you\'re looking for.'
                  : 'Create your first poll to start engaging with your audience and gathering valuable insights.'
                }
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Button asChild size="lg">
                  <Link href="/polls/create">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create Your First Poll
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className={
          viewMode === 'grid'
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            : "space-y-4"
        }>
          {polls.map((poll) => (
            <PollCard
              key={poll.id}
              poll={poll}
              variant={viewMode === 'list' ? 'compact' : 'default'}
              onDelete={handleDeletePoll}
              onEdit={handleEditPoll}
            />
          ))}
        </div>
      )}

      {/* Load More / Pagination could be added here */}
      {polls && polls.length > 0 && totalCount > polls.length && (
        <div className="text-center pt-6">
          <p className="text-sm text-gray-600">
            Showing {polls.length} of {totalCount} polls
          </p>
          {/* Pagination component could be added here */}
        </div>
      )}
    </div>
  );
}
