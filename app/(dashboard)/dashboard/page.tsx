'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  PlusCircle,
  BarChart3,
  Users,
  TrendingUp,
  Clock,
  Vote,
  Eye,
  ChevronRight
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

import { useAuth } from '@/hooks/use-auth';
import { useUserPolls } from '@/hooks/use-polls';
import { PollCard } from '@/components/polls/poll-card';
import { Poll, PollStatus } from '@/lib/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const { polls, loading, error } = useUserPolls(user?.id);
  const [stats, setStats] = useState({
    totalPolls: 0,
    activePolls: 0,
    totalVotes: 0,
    totalViews: 0
  });

  // Calculate stats from polls data
  useEffect(() => {
    if (polls) {
      const totalPolls = polls.length;
      const activePolls = polls.filter(poll => poll.status === PollStatus.ACTIVE).length;
      const totalVotes = polls.reduce((sum, poll) => sum + poll.totalVotes, 0);
      // TODO: Add view count when available from API
      const totalViews = polls.length * 15; // Placeholder

      setStats({
        totalPolls,
        activePolls,
        totalVotes,
        totalViews
      });
    }
  }, [polls]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const recentPolls = polls?.slice(0, 3) || [];
  const hasPolls = polls && polls.length > 0;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {getGreeting()}, {user?.firstName || user?.username || 'there'}! 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Here's what's happening with your polls today.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild size="lg" className="flex-1 sm:flex-none">
          <Link href="/polls/create" className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5" />
            Create New Poll
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="flex-1 sm:flex-none">
          <Link href="/polls" className="flex items-center gap-2">
            <Vote className="h-5 w-5" />
            View All Polls
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Polls</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPolls}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activePolls} currently active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Votes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVotes}</div>
            <p className="text-xs text-muted-foreground">
              Across all your polls
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Polls</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activePolls}</div>
            <p className="text-xs text-muted-foreground">
              Currently accepting votes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalViews}</div>
            <p className="text-xs text-muted-foreground">
              Poll page visits
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Polls</CardTitle>
                  <CardDescription>
                    Your most recently created polls
                  </CardDescription>
                </div>
                {hasPolls && (
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/polls" className="flex items-center gap-1">
                      View All
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-red-600">Failed to load polls</p>
                </div>
              ) : hasPolls ? (
                <div className="space-y-4">
                  {recentPolls.map((poll) => (
                    <PollCard
                      key={poll.id}
                      poll={poll}
                      variant="compact"
                      showActions={false}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Vote className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No polls yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Create your first poll to get started and engage with your audience.
                  </p>
                  <Button asChild>
                    <Link href="/polls/create">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Create Your First Poll
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed / Tips */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">📊 Engaging Polls</h4>
                <p className="text-sm text-gray-600">
                  Ask clear, specific questions to get better responses from your audience.
                </p>
              </div>
              <Separator />
              <div className="space-y-2">
                <h4 className="font-medium text-sm">🎯 Better Reach</h4>
                <p className="text-sm text-gray-600">
                  Share your polls on social media to increase participation.
                </p>
              </div>
              <Separator />
              <div className="space-y-2">
                <h4 className="font-medium text-sm">⏰ Timing Matters</h4>
                <p className="text-sm text-gray-600">
                  Set expiration dates to create urgency and boost engagement.
                </p>
              </div>
            </CardContent>
          </Card>

          {hasPolls && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Poll Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentPolls.slice(0, 2).map((poll) => (
                    <div key={poll.id} className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {poll.title}
                        </p>
                        <p className="text-xs text-gray-500">
                          {poll.totalVotes} votes
                        </p>
                      </div>
                      <Badge variant={poll.status === PollStatus.ACTIVE ? 'default' : 'secondary'}>
                        {poll.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
