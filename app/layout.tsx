import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VocabMaster - AI-Powered Vocabulary Learning",
  description: "Learn advanced vocabulary with AI-powered practice and spaced repetition",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {/* Header / Navigation */}
          <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                {/* Logo */}
                <Link href="/" className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-blue-600">📚</span>
                  <span className="text-xl font-bold text-gray-900">VocabMaster</span>
                </Link>

                {/* Navigation Links */}
                <div className="flex space-x-6">
                  <Link
                    href="/"
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                  >
                    Home
                  </Link>
                  <Link
                    href="/words"
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                  >
                    Words
                  </Link>
                  <Link
                    href="/practice"
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                  >
                    Practice
                  </Link>
                  <Link
                    href="/progress"
                    className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
                  >
                    Progress
                  </Link>
                </div>
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="bg-white border-t border-gray-200 mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <p className="text-center text-gray-600 text-sm">
                VocabMaster - Built with AI to help you master advanced vocabulary
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
