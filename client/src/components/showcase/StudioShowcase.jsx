import {
  ArrowRight,
  Globe,
  Layers,
  MessageSquare,
  Palette,
  PenTool,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND } from '../../config/brand.js';
import { BeeLogo } from '../common/BeeLogo.jsx';
import { Button } from '../common/Button.jsx';

const SERVICE_ICONS = [Globe, Layers, PenTool, Palette, ShieldCheck, Wrench];

export function StudioShowcase({ onOpenChat }) {
  return (
    <div className="min-h-screen bg-bee-bg text-bee-text">
      {/* Subtle top navigation */}
      <header className="sticky top-0 z-30 border-b border-bee-borderSubtle bg-bee-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <BeeLogo className="h-9 w-9" />
            <div>
              <p className="font-display text-xl font-semibold tracking-wide text-bee-text">
                BEE Digital Studio
              </p>
              <p className="text-[10.5px] uppercase tracking-[0.22em] text-bee-gold/80">
                Creative Technology
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-6">
            <a
              href="#services"
              className="hidden text-xs font-medium tracking-wide text-bee-muted transition-colors hover:text-bee-text sm:inline"
            >
              Services
            </a>
            <a
              href="#hosting"
              className="hidden text-xs font-medium tracking-wide text-bee-muted transition-colors hover:text-bee-text sm:inline"
            >
              Hosting &amp; Care
            </a>
            <Link
              to="/admin"
              className="text-xs font-medium tracking-wide text-bee-muted transition-colors hover:text-bee-gold"
            >
              Admin
            </Link>
            <Button size="sm" onClick={() => onOpenChat()}>
              <MessageSquare className="h-3.5 w-3.5" />
              Ask BEE Assistant
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="relative overflow-hidden border-b border-bee-borderSubtle">
          <div
            className="pointer-events-none absolute right-[-12%] top-[-20%] h-[460px] w-[460px] rounded-full bg-bee-green/15 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-6xl px-6 py-24 sm:py-32">
            <div className="max-w-3xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-bee-gold/30 bg-bee-surface px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-bee-gold">
                <span className="h-1.5 w-1.5 rounded-full bg-bee-gold" />
                International Digital Craft
              </p>
              <h1 className="font-display text-5xl font-semibold leading-[1.08] tracking-tight text-bee-text sm:text-6xl lg:text-7xl">
                Turning ambitious ideas into{' '}
                <span className="italic text-bee-gold">extraordinary</span> digital
                brands.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-bee-muted sm:text-lg">
                BEE Digital Studio partners with growing international businesses to
                craft bespoke websites, intuitive UI/UX, cohesive brand identities, and
                dependable ongoing support.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button size="lg" onClick={() => onOpenChat('Get a project quotation')}>
                  Start a conversation
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => onOpenChat('Explore our services')}
                >
                  Explore our services
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Services grid */}
        <section id="services" className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bee-gold">
                Capabilities
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-bee-text sm:text-4xl">
                Six disciplines, one cohesive studio.
              </h2>
            </div>
            <p className="max-w-md text-sm text-bee-muted">
              Select any capability to ask BEE Assistant how it fits your goals.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BRAND.services.map((service, index) => {
              const Icon = SERVICE_ICONS[index] || Globe;
              return (
                <article
                  key={service.title}
                  className="group flex flex-col justify-between rounded-2xl border border-bee-borderSubtle bg-bee-surface/70 p-6 transition-all duration-200 hover:border-bee-gold/40 hover:bg-bee-surface"
                >
                  <div>
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-bee-gold/25 bg-bee-bg/80 text-bee-gold transition-colors group-hover:border-bee-gold/50">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-bee-text">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-bee-muted">
                      {service.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenChat(`Tell me more about ${service.title}.`)}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-bee-gold transition-transform group-hover:translate-x-0.5 focus-gold"
                  >
                    Discuss with BEE Assistant
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* All-inclusive hosting note */}
        <section id="hosting" className="border-t border-bee-borderSubtle bg-bee-surface/40">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-bee-gold">
                Seamless Launch
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-bee-text sm:text-4xl">
                All-inclusive hosting &amp; domain arrangement.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-bee-muted sm:text-base">
                Every agreed BEE Digital Studio website package includes an all-inclusive
                hosting and domain arrangement—so your business avoids juggling fragmented
                technical providers while keeping full clarity on scope and ongoing care.
              </p>
            </div>
            <div className="rounded-2xl border border-bee-border bg-bee-surface p-7 shadow-soft">
              <p className="font-display text-2xl font-semibold text-bee-text">
                Tailored to your business
              </p>
              <p className="mt-2 text-sm leading-relaxed text-bee-muted">
                Every engagement is scoped individually. Share your project requirements
                with BEE Assistant and our team will follow up with a clear recommendation
                and tailored quotation.
              </p>
              <Button
                className="mt-6 w-full"
                onClick={() => onOpenChat('I need a website')}
              >
                Explore your project with BEE Assistant
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-bee-borderSubtle px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-bee-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BEE Digital Studio. All rights reserved.</p>
          <p>
            Powered by <span className="text-bee-gold">BEE Assistant</span> — never share
            passwords or payment details in chat.
          </p>
        </div>
      </footer>
    </div>
  );
}
