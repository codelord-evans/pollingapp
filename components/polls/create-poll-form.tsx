'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X, Calendar, Users, Lock, Unlock, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

import { usePollMutations } from '@/hooks/use-polls';
import { createPollSchema, CreatePollFormData } from '@/lib/validations/schemas';

interface CreatePollFormProps {
  onSuccess?: (pollId: string) => void;
}

export function CreatePollForm({ onSuccess }: CreatePollFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { createPoll } = usePollMutations();

  const form = useForm<CreatePollFormData>({
    resolver: zodResolver(createPollSchema),
    defaultValues: {
      title: '',
      description: '',
      options: ['', ''],
      isPublic: true,
      allowMultipleVotes: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'options',
  });

  const watchedOptions = form.watch('options');

  const onSubmit = async (data: CreatePollFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      // Filter out empty options
      const filteredOptions = data.options.filter(option => option.trim() !== '');

      const pollData = {
        ...data,
        options: filteredOptions,
      };

      const poll = await createPoll(pollData);

      if (onSuccess) {
        onSuccess(poll.id);
      } else {
        router.push(`/polls/${poll.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create poll');
    } finally {
      setIsLoading(false);
    }
  };

  const addOption = () => {
    if (fields.length < 10) {
      append('');
    }
  };

  const removeOption = (index: number) => {
    if (fields.length > 2) {
      remove(index);
    }
  };

  const canAddMoreOptions = fields.length < 10;
  const canRemoveOptions = fields.length > 2;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create New Poll</CardTitle>
          <CardDescription>
            Create an engaging poll to gather opinions and insights from your audience
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Basic Information</h3>

                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Poll Title *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="What's your question?"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Write a clear and engaging question for your poll
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add more context or details about your poll..."
                          rows={3}
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide additional context to help people understand your poll
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              {/* Poll Options */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Poll Options</h3>
                  <span className="text-sm text-gray-500">
                    {fields.length}/10 options
                  </span>
                </div>

                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <FormField
                      key={field.id}
                      control={form.control}
                      name={`options.${index}`}
                      render={({ field: formField }) => (
                        <FormItem>
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <FormControl>
                                <Input
                                  placeholder={`Option ${index + 1}`}
                                  {...formField}
                                  disabled={isLoading}
                                />
                              </FormControl>
                              <FormMessage />
                            </div>
                            {canRemoveOptions && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => removeOption(index)}
                                disabled={isLoading}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </FormItem>
                      )}
                    />
                  ))}
                </div>

                {canAddMoreOptions && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addOption}
                    disabled={isLoading}
                    className="w-full"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Option
                  </Button>
                )}

                <p className="text-sm text-gray-500">
                  You need at least 2 options and can have up to 10 options
                </p>
              </div>

              <Separator />

              {/* Poll Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Poll Settings</h3>

                <FormField
                  control={form.control}
                  name="isPublic"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="flex items-center gap-2">
                          {field.value ? (
                            <Unlock className="h-4 w-4 text-green-600" />
                          ) : (
                            <Lock className="h-4 w-4 text-gray-600" />
                          )}
                          Public Poll
                        </FormLabel>
                        <FormDescription>
                          {field.value
                            ? "Anyone can view and participate in this poll"
                            : "Only people with the link can access this poll"
                          }
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isLoading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="allowMultipleVotes"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Allow Multiple Votes
                        </FormLabel>
                        <FormDescription>
                          {field.value
                            ? "Participants can select multiple options"
                            : "Participants can only select one option"
                          }
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isLoading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Expiration Date (Optional)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          {...field}
                          value={field.value ? field.value.toISOString().slice(0, -1) : ''}
                          onChange={(e) => {
                            const date = e.target.value ? new Date(e.target.value) : undefined;
                            field.onChange(date);
                          }}
                          disabled={isLoading}
                          min={new Date().toISOString().slice(0, -1)}
                        />
                      </FormControl>
                      <FormDescription>
                        Set when this poll should stop accepting votes
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={isLoading}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading || watchedOptions.filter(opt => opt.trim()).length < 2}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Poll'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Preview</CardTitle>
          <CardDescription>
            This is how your poll will appear to voters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-lg">
                {form.watch('title') || 'Your poll title will appear here'}
              </h4>
              {form.watch('description') && (
                <p className="text-gray-600 mt-2">{form.watch('description')}</p>
              )}
            </div>

            <div className="space-y-2">
              {watchedOptions
                .filter(option => option.trim() !== '')
                .map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div className={`w-4 h-4 border-2 border-gray-300 ${
                      form.watch('allowMultipleVotes') ? 'rounded' : 'rounded-full'
                    }`} />
                    <span className="flex-1">{option}</span>
                  </div>
                ))}

              {watchedOptions.filter(opt => opt.trim()).length === 0 && (
                <p className="text-gray-500 italic">Add options to see the preview</p>
              )}
            </div>

            <div className="flex gap-2 text-xs text-gray-500">
              {!form.watch('isPublic') && (
                <span className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  Private
                </span>
              )}
              {form.watch('allowMultipleVotes') && (
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Multiple Choice
                </span>
              )}
              {form.watch('expiresAt') && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Expires {new Date(form.watch('expiresAt')).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
