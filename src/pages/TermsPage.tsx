import React from 'react';
import { Link } from 'react-router-dom';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-gentle-rise">
      <div className="surface-card rounded-3xl p-6 sm:p-9 space-y-6">
        <div className="border-b border-stone-900/10 dark:border-white/10 pb-5 space-y-2">
          <div className="text-xs font-mono text-amber-800 dark:text-amber-300">Legal & Platform Guidelines</div>
          <h1 className="text-3xl font-bold tracking-tight">Terms & Conditions</h1>
          <p className="text-xs font-mono text-stone-500">Effective Date: December 2026</p>
        </div>

        <div className="space-y-5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#181512] dark:text-white">1. Purpose & Educational Use</h2>
            <p>
              Placementor is an educational C# data structures, algorithms, and live compilation platform created by
              Mayank Pal. By accessing or using the website, compiler workspace, roadmap lessons, or help desk, you
              agree to use the service strictly for lawful learning and interview preparation.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#181512] dark:text-white">2. Live Compiler Acceptable Use</h2>
            <p>
              Code submitted to the C# Roslyn execution environment runs in a sandboxed runtime with strict execution
              time and memory limits. You agree not to submit infinite resource-exhaustion loops, network-scanning
              payloads, file-system tampering code, or automated abuse against compilation endpoints.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#181512] dark:text-white">3. User Accounts & Submissions</h2>
            <p>
              You are responsible for maintaining the confidentiality of your account credentials. Your submitted C#
              solutions and help desk questions remain yours, while you grant the platform permission to store, compile,
              and evaluate them to track your progress and provide mentor feedback.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#181512] dark:text-white">4. Intellectual Property</h2>
            <p>
              Original problem statements, editorial walkthroughs, roadmap chapters, and platform interface assets are
              the intellectual property of Mayank Pal unless otherwise noted. You may reference solutions for personal
              study, but bulk scraping or commercial redistribution is prohibited.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-[#181512] dark:text-white">5. Disclaimer & Availability</h2>
            <p>
              The platform and live compiler are provided on an "as-is" and "as-available" basis without warranties of
              uninterrupted uptime. Features, problem archives, and roadmap modules may be updated or refined over time.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-stone-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <Link to="/about" className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline">
            About Mayank Pal {'\u2192'}
          </Link>
          <Link
            to="/"
            className="px-4 py-2 rounded-full surface-soft text-xs font-semibold hover:opacity-85"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};