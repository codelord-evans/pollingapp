'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import {
  MoreHorizontal,
  Edit,
  Trash2,
  ExternalLink,
  Users,
  Clock,
  Eye,
  BarChart3
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

import { Poll, PollStatus, PollOption } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';

interface PollCardProps {
  poll: Poll;
  showActions?: boolean;
  onVote?: (optionId: string) => Promise<void>;
  onDelete?: (pollId: string) => Promise<void>;
  onEdit?: (pollId: string) => void;
  variant?: 'default' | 'compact';
}

export function PollCard({
  poll,
  showActions = true,
  onVote,
  onDelete,
  onEdit,
  variant = 'default'
}: PollCardProps) {
  const { user } = useAuth();
  const [isVoting, setIsVoting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = user?.id === poll.creatorId;
  const isExpired = poll.expiresAt && new Date(poll.expiresAt) < new Date();
  const canVote = poll.status === PollStatus.ACTIVE && !isExpired;

  const handleVote = async (optionId: string) => {
    if (!onVote || !canVote) return;

    setIsVoting(true);
    try {
      await onVote(optionId);
    } catch (error) {
      console.error('Failed to vote:', error);
    } finally {
      setIsVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;

    setIsDeleting(true);
    try {
      await onDelete(poll.id);
    } catch (error) {
      console.error('Failed to delete poll:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = () => {
    if (isExpired) {
      return <Badge variant="secondary">Expired</Badge>;
    }

    switch (poll.status) {
      case PollStatus.ACTIVE:
        return <Badge variant="default">Active</Badge>;
      case PollStatus.CLOSED:
        return <Badge variant="destructive">Closed</Badge>;
      case PollStatus.DRAFT:
        return <Badge variant="outline">Draft</Badge>;
      default:
        return null;
    }
  };

  const getTopOption = (): PollOption | null => {
    if (poll.options.length === 0) return null;
    return poll.options.reduce((top, option) =>
      option.voteCount > top.voteCount ? option : top
    );
  };

  const getUserInitials = (creator: any) => {
    if (creator?.firstName && creator?.lastName) {
      return `${creator.firstName[0]}${creator.lastName[0]}`.toUpperCase();
    }
    if (creator?.username) {
      return creator.username.slice(0, 2).toUpperCase();
    }
    if (creator?.email) {
      return creator.email.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  const topOption = getTopOption();

  if (variant === 'compact') {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Link href={`/polls/${poll.id}`}>
                  <h3 className="font-semibold text-sm hover:text-blue-600 transition-colors line-clamp-2">
                    {poll.title}
                  </h3>
                </Link>
                {getStatusBadge()}
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  <span>{poll.totalVotes} votes</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>

            {showActions && isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem onClick={() => onEdit(poll.id)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem asChild>
                    <Link href={`/polls/${poll.id}`}>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  {onDelete && (
                    <DropdownMenuItem
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      {isDeleting ? 'Deleting...' : 'Delete'}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Link href={`/polls/${poll.id}`}>
                <CardTitle className="text-lg hover:text-blue-600 transition-colors line-clamp-2">
                  {poll.title}
                </CardTitle>
              </Link>
              {getStatusBadge()}
            </div>

            {poll.description && (
              <CardDescription className="line-clamp-2 mb-3">
                {poll.description}
              </CardDescription>
            )}

            <div className="flex items-center gap-2 mb-3">
              <Avatar className="h-6 w-6">
                <AvatarImage src={poll.creator.avatar} alt={poll.creator.username} />
                <AvatarFallback className="text-xs">
                  {getUserInitials(poll.creator)}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm text-gray-600">
                {poll.creator.firstName && poll.creator.lastName
                  ? `${poll.creator.firstName} ${poll.creator.lastName}`
                  : poll.creator.username}
              </span>
              <span className="text-sm text-gray-400">•</span>
              <span className="text-sm text-gray-500">
                {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}
              </span>
            </div>
          </div>

          {showActions && isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(poll.id)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href={`/polls/${poll.id}`}>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Results
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/polls/${poll.id}?share=true`}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Share Poll
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {onDelete && (
                  <DropdownMenuItem
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="text-red-600"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {/* Poll Options Preview */}
        <div className="space-y-3 mb-4">
          {poll.options.slice(0, 3).map((option) => {
            const percentage = poll.totalVotes > 0 ? (option.voteCount / poll.totalVotes) * 100 : 0;

            return (
              <div key={option.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium line-clamp-1">{option.text}</span>
                  <span className="text-gray-500">
                    {option.voteCount} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <Progress value={percentage} className="h-2" />
              </div>
            );
          })}

          {poll.options.length > 3 && (
            <div className="text-sm text-gray-500 text-center">
              +{poll.options.length - 3} more options
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{poll.totalVotes} votes</span>
            </div>
            {poll.expiresAt && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>
                  Expires {formatDistanceToNow(new Date(poll.expiresAt), { addSuffix: true })}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!poll.isPublic && (
              <Badge variant="outline" className="text-xs">
                Private
              </Badge>
            )}
            {poll.allowMultipleVotes && (
              <Badge variant="outline" className="text-xs">
                Multiple Choice
              </Badge>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button asChild className="flex-1">
            <Link href={`/polls/${poll.id}`}>
              {canVote ? 'Vote Now' : 'View Results'}
            </Link>
          </Button>

          {canVote && topOption && poll.totalVotes > 0 && (
            <Button
              variant="outline"
              disabled={isVoting}
              onClick={() => handleVote(topOption.id)}
              className="flex-shrink-0"
            >
              {isVoting ? 'Voting...' : `Quick Vote: ${topOption.text.slice(0, 20)}${topOption.text.length > 20 ? '...' : ''}`}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
