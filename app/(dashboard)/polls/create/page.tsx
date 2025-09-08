import { Metadata } from 'next';
import { CreatePollForm } from '@/components/polls/create-poll-form';

export const metadata: Metadata = {
  title: 'Create Poll | PollApp',
  description: 'Create a new poll to gather opinions and insights from your audience.',
};

export default function CreatePollPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900">Create New Poll</h1>
        <p className="text-gray-600 mt-2">
          Design an engaging poll to gather valuable insights from your audience.
          Make your questions clear and provide compelling options to maximize participation.
        </p>
      </div>

      {/* Form */}
      <CreatePollForm />

      {/* Help Text */}
      <div className="max-w-2xl mx-auto">
        <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-3">💡 Tips for Better Polls</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start gap-2">
              <span className="font-medium">•</span>
              <span>Keep your question clear and specific to avoid confusion</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium">•</span>
              <span>Provide balanced options that cover all reasonable possibilities</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium">•</span>
              <span>Consider adding a deadline to create urgency and boost engagement</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium">•</span>
              <span>Use the description field to provide additional context when needed</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
