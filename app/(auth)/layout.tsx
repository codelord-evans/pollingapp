import { Vote } from 'lucide-react';
import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Vote className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">PollApp</span>
            </Link>

            <nav className="flex items-center space-x-4">
              <Link
                href="/about"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                About
              </Link>
              <Link
                href="/help"
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                Help
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Vote className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-gray-600">
                © 2024 PollApp. All rights reserved.
              </span>
            </div>

            <div className="flex space-x-6">
              <Link
                href="/privacy"
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Terms of Service
              </Link>
              <Link
                href="/support"
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Support
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
