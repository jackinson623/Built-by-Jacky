import { ArrowRight, Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getYouTubeEmbedUrl } from '../utils/quoteback';

/**
 * Add your walkthrough video URL here when ready:
 * - Self-hosted MP4/WebM (recommended: zero third-party scripts): "/videos/demo.mp4"
 * - Or a YouTube Unlisted link: "https://youtu.be/VIDEO_ID"
 *
 * Neither a <video> stream nor a YouTube <iframe> is loaded until a visitor clicks Play.
 */
export const DEMO_VIDEO_URL = 'https://www.youtube-nocookie.com/embed/lFlWyJer-QU?rel=0';

/**
 * Optional lightweight poster image (e.g. "/assets/optimized/demo-poster.webp").
 * When empty, a crisp matte charcoal stage is shown with zero extra network requests.
 */
export const DEMO_VIDEO_POSTER = '/assets/optimized/demo-poster-blur.webp';

interface QuoteRecoverySectionProps {
  onAskAboutSystem: (context?: string) => void;
}

const RECOVERY_STEPS = [
  {
    number: '01',
    title: 'Send your 45–60 day backlog',
    description:
      'A simple CSV with First Name, Email, Project, and Amount from shopVOX, CoreBridge, QuickBooks, or Excel — no passwords ever.',
  },
  {
    number: '02',
    title: 'Plain-text check-ins under your shop name',
    description:
      'Short human-sounding emails send from a verified shop subdomain, or from our verified Quote Checkin domain with zero DNS setup.',
  },
  {
    number: '03',
    title: 'Stops automatically on reply',
    description:
      'Follow-ups shut off the moment a customer writes back and forward their reply straight to your inbox so you can close the job.',
  },
];

const TRUST_ITEMS = [
  {
    title: 'No passwords required',
    detail: '2–3 DNS records, restricted delegate invite, or zero-DNS Quote Checkin domain.',
  },
  {
    title: 'Stops automatically on reply',
    detail: 'Includes required shop street address footer and clean opt-out handling.',
  },
  {
    title: 'One-time sprint, not software',
    detail: 'No monthly software seats or long-term retainers — just your 45–60 day backlog worked.',
  },
];

function isDirectVideoFile(url: string): boolean {
  const clean = url.split('?')[0].toLowerCase();
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov');
}

export function QuoteRecoverySection({ onAskAboutSystem }: QuoteRecoverySectionProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const trimmedUrl = DEMO_VIDEO_URL.trim();
  const isNativeVideo = useMemo(() => isDirectVideoFile(trimmedUrl), [trimmedUrl]);
  const youTubeEmbedUrl = useMemo(() => {
    if (!trimmedUrl || isNativeVideo) return null;
    const base = getYouTubeEmbedUrl(trimmedUrl);
    if (!base) return null;
    try {
      const parsed = new URL(base);
      parsed.hostname = 'www.youtube-nocookie.com';
      parsed.searchParams.set('rel', '0');
      parsed.searchParams.set('autoplay', '1');
      parsed.searchParams.delete('modestbranding');
      return parsed.toString();
    } catch {
      const privacyUrl = base.replace('https://www.youtube.com/', 'https://www.youtube-nocookie.com/');
      const sep = privacyUrl.includes('?') ? '&' : '?';
      return `${privacyUrl}${sep}rel=0&autoplay=1`;
    }
  }, [trimmedUrl, isNativeVideo]);

  const hasPlayableVideo = Boolean(isNativeVideo ? trimmedUrl : youTubeEmbedUrl);

  return (
    <section
      id="how-it-works"
      aria-label="Quote Checkin"
      className="scroll-mt-20 bg-[#ffffff] text-[#111111]"
    >
      <div className="cinematic-section mx-auto max-w-[1360px] px-5 pt-24 pb-20 sm:px-8 lg:px-12 lg:pt-32 lg:pb-24 will-change-[opacity,transform]">
        {/* Editorial introduction + unboxed 3-step index */}
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#5f5f5d]">Quote Checkin · 45–60 Day Sprint</p>
            <h2 className="mt-4 text-4xl sm:text-[3.25rem] font-medium tracking-[-0.025em] leading-[1.06] text-[#111111]">
              Quiet estimates, followed up like a person.
            </h2>
            <p className="mt-6 max-w-[38ch] text-[15px] sm:text-base leading-[1.65] text-[#5f5f5d]">
              A focused backlog reactivation sprint for sign and vehicle wrap shops sitting on 45–60 days of unclosed quotes waiting on proofs, permits, or budgets.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ol className="divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
              {RECOVERY_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="grid grid-cols-12 gap-4 py-7 first:pt-6 last:pb-6"
                >
                  <span className="col-span-2 text-sm tabular-nums text-[#787875] pt-0.5">
                    {step.number}
                  </span>
                  <div className="col-span-10">
                    <h3 className="text-lg font-medium tracking-[-0.02em] text-[#111111]">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.6] text-[#5f5f5d]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Zero-lag click-to-play 16:9 walkthrough stage (zero video/iframe bytes until clicked) */}
        <div className="mt-20 lg:mt-24">
          <div className="relative aspect-video w-full overflow-hidden rounded-[6px] bg-[#111111]">
            {hasPlayableVideo && isPlaying ? (
              isNativeVideo ? (
                <video
                  src={trimmedUrl}
                  poster={DEMO_VIDEO_POSTER || undefined}
                  controls
                  autoPlay
                  playsInline
                  preload="none"
                  className="h-full w-full bg-black object-contain"
                >
                  Your browser does not support video playback.
                </video>
              ) : (
                <iframe
                  src={youTubeEmbedUrl!}
                  title="Quote Checkin 55-second walkthrough"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )
            ) : hasPlayableVideo ? (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label="Play Quote Checkin 55-second walkthrough"
                className="group relative flex h-full w-full flex-col items-center justify-center px-6 text-center text-[#f5f5f4] cursor-pointer"
              >
                {DEMO_VIDEO_POSTER && (
                  <>
                    <img
                      src={DEMO_VIDEO_POSTER}
                      alt="Preview frame of the Quote Checkin 55-second walkthrough"
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-black/48 transition-colors duration-300 group-hover:bg-black/38"
                    />
                  </>
                )}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="flex h-12 w-12 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-white/55 bg-black/40 text-white transition-transform duration-200 group-hover:scale-105">
                    <Play className="ml-0.5 h-5 w-5 sm:h-7 sm:w-7 stroke-[1.5]" aria-hidden="true" />
                  </div>
                  <p className="mt-3 sm:mt-6 text-base sm:text-2xl font-medium tracking-[-0.02em] text-[#f5f5f4]">
                    Play 55-second walkthrough
                  </p>
                  <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-[#e0e0dc]">
                    Loads only when you press play
                  </p>
                </div>
              </button>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-[#f5f5f4]">
                <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-white/25 text-white/90">
                  <Play className="ml-0.5 h-5 w-5 sm:h-6 sm:w-6 stroke-[1.5]" aria-hidden="true" />
                </div>
                <p className="mt-7 text-xl sm:text-[1.75rem] font-medium tracking-[-0.025em] text-[#f5f5f4]">
                  55-second live walkthrough — coming shortly
                </p>
                <p className="mt-2.5 max-w-[44ch] text-sm leading-relaxed text-[#a1a19d]">
                  Watch how a sign and wrap shop uploads a stalled-quote CSV, runs plain-text check-ins, and stops automatically on reply.
                </p>
              </div>
            )}
          </div>

          {/* Flat typographic trust row — no boxes, no icons */}
          <div className="mt-10 grid grid-cols-1 gap-8 border-b border-[#e4e4e1] pb-10 md:grid-cols-3">
            {TRUST_ITEMS.map((item) => (
              <div key={item.title}>
                <p className="text-[15px] font-medium tracking-[-0.01em] text-[#111111]">
                  {item.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5f5f5d]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Quiet closing line */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#5f5f5d]">
              One-time 45–60 day reactivation sprint — no monthly software pitch, scope discussed over email.
            </p>
            <button
              type="button"
              onClick={() => onAskAboutSystem('Quote Checkin backlog reactivation sprint')}
              className="studio-link-plain text-sm font-medium text-[#111111] cursor-pointer"
            >
              Ask about the sprint
              <ArrowRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
