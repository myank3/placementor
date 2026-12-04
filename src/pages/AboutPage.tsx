import React from 'react';
import { Link } from 'react-router-dom';

const PROJECTS = [
  {
    name: 'Orbital',
    url: 'https://orbitalhq.vercel.app',
    stack: 'React \u2022 TypeScript \u2022 ASP.NET Core \u2022 SignalR \u2022 WebRTC',
    summary:
      'Real-time direct and group messaging platform with WebRTC audio/video calling, Firebase push notifications, and installable mobile support.',
  },
  {
    name: 'Taxila AI',
    url: 'https://taxilaai.vercel.app',
    stack: 'ASP.NET Core Web API \u2022 React \u2022 JWT \u2022 Multi-Model AI',
    summary:
      'AI chat companion web application supporting cloud and local model endpoints with persistent conversation sessions.',
  },
  {
    name: 'Shelf',
    url: 'https://shelf-bookstore.vercel.app',
    stack: 'React \u2022 ASP.NET Core Web API \u2022 EF Core \u2022 Stripe',
    summary:
      'Multi-vendor bookstore e-commerce platform featuring transactional email notifications and webhook-verified Stripe payments.',
  },
  {
    name: 'Bookstore',
    url: 'https://bookshelff.runasp.net',
    stack: 'ASP.NET Core MVC \u2022 Dapper \u2022 SQL Server \u2022 PayPal & Stripe',
    summary:
      'Single-admin e-commerce storefront backed by SQL Server stored procedures, OAuth sign-in, and dual payment gateways.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-gentle-rise">
      <section className="surface-card rounded-3xl p-6 sm:p-9 space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-soft text-xs font-mono text-amber-800 dark:text-amber-300">
          <i className="fa-solid fa-user-astronaut" aria-hidden="true" />
          <span>About the Developer</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Mayank Pal</h1>
          <p className="text-sm font-mono text-stone-600 dark:text-stone-400">
            Full-Stack .NET & React Software Developer {'\u2022'} Chandigarh, India
          </p>
        </div>

        <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed">
          I build end-to-end web applications with clean backend architecture and responsive interfaces. My core
          engineering stack centers on C#, ASP.NET Core (Web API, MVC, SignalR, Roslyn), Entity Framework Core,
          Dapper, and Microsoft SQL Server on the backend, paired with React, TypeScript, and Tailwind CSS on the
          frontend.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 pt-2">
          <div className="surface-soft rounded-2xl p-4 space-y-1">
            <div className="text-xs font-mono text-amber-800 dark:text-amber-300">Backend Architecture</div>
            <div className="text-sm font-bold">ASP.NET Core & SQL Server</div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              Clean separation across Models, DTOs, Repositories, Services, and Controllers with stored procedures and JWT/OAuth security.
            </p>
          </div>

          <div className="surface-soft rounded-2xl p-4 space-y-1">
            <div className="text-xs font-mono text-amber-800 dark:text-amber-300">Compiler & Real-Time</div>
            <div className="text-sm font-bold">Roslyn, SignalR & WebRTC</div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              In-browser C# compilation with live diagnostics, real-time sockets, and peer-to-peer media streaming.
            </p>
          </div>

          <div className="surface-soft rounded-2xl p-4 space-y-1">
            <div className="text-xs font-mono text-amber-800 dark:text-amber-300">Frontend & Mobile</div>
            <div className="text-sm font-bold">React, TypeScript & Capacitor</div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              Fast, minimalist dark and cream interfaces packaged for both web and Android environments.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Deployed Applications</h2>
        <div className="grid md:grid-cols-2 gap-5">
          {PROJECTS.map((proj) => (
            <a
              key={proj.name}
              href={proj.url}
              target="_blank"
              rel="noopener noreferrer"
              className="surface-card rounded-3xl p-6 space-y-3 hover:-translate-y-0.5 transition-transform"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold">{proj.name}</h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <span>Open App</span>
                  <i className="fa-solid fa-arrow-up-right-from-square text-[10px]" aria-hidden="true" />
                </span>
              </div>
              <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400">{proj.stack}</div>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {proj.summary}
              </p>
            </a>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/problems"
          className="px-5 py-2.5 rounded-full bg-[#181512] text-[#faf7f0] dark:bg-amber-400 dark:text-[#181512] text-xs font-semibold"
        >
          Practice C# Problems
        </Link>
        <Link
          to="/terms"
          className="px-5 py-2.5 rounded-full surface-card text-xs font-semibold"
        >
          Terms & Conditions
        </Link>
      </div>
    </div>
  );
};