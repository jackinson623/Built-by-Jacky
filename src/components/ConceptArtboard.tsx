import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';

export type ConceptId = 'iron-chalk' | 'solis-physio';

interface ConceptArtboardProps {
  id: ConceptId;
  mode?: 'thumbnail' | 'interactive';
  viewport?: 'desktop' | 'mobile';
}

export function ConceptArtboard({
  id,
  mode = 'thumbnail',
  viewport = 'desktop',
}: ConceptArtboardProps) {
  const [selectedTrack, setSelectedTrack] = useState('Statics');
  const [selectedArea, setSelectedArea] = useState('Shoulder');

  const isMobile = mode === 'interactive' && viewport === 'mobile';
  const isInteractive = mode === 'interactive';

  if (id === 'iron-chalk') {
    return (
      <div
        className={`flex h-full w-full flex-col justify-between bg-[#101210] text-[#f2efe9] ${
          isMobile ? 'p-5' : isInteractive ? 'p-8 sm:p-10' : 'p-5 sm:p-6'
        }`}
      >
        {/* Mockup top bar */}
        <div className="flex items-center justify-between border-b border-[#2a2f2a] pb-3 text-[11px]">
          <span className="font-display font-bold tracking-tight text-[#f2efe9]">
            Iron &amp; Chalk
          </span>
          {!isMobile && (
            <div className="flex items-center gap-4 text-[#9ea49c]">
              <span>Programs</span>
              <span>Results</span>
              <span>Coaching</span>
            </div>
          )}
          <span className="font-mono-spec text-[#c7f25a]">Apply</span>
        </div>

        {/* Hero block */}
        <div className={isInteractive ? 'my-6' : 'my-4'}>
          <p className="font-mono-spec text-[10px] text-[#c7f25a]">
            Remote &amp; in-person strength coaching
          </p>
          <p
            className={`mt-2 font-display font-bold tracking-[-0.04em] leading-[0.98] text-[#f2efe9] ${
              isMobile
                ? 'text-2xl'
                : isInteractive
                  ? 'text-4xl sm:text-5xl max-w-xl'
                  : 'text-2xl sm:text-[26px]'
            }`}
          >
            First strict planche. Built without guesswork.
          </p>
          {isInteractive && (
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#a6aba4]">
              Weekly video form checks, tendon-safe progressions, and measurable hold targets tailored around your current strength level.
            </p>
          )}
        </div>

        {/* Track matrix */}
        <div className="space-y-3">
          {isInteractive && (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Coaching track preview"
            >
              {['Statics', 'Weighted Basics', '1:1 Remote'].map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setSelectedTrack(track)}
                  className={`btn-jab px-3.5 py-1.5 text-xs ${
                    selectedTrack === track
                      ? 'btn-jab-signal'
                      : 'btn-jab-outline-dark'
                  }`}
                >
                  {track}
                </button>
              ))}
            </div>
          )}

          <div
            className={`grid gap-px rounded-[var(--radius-control)] overflow-hidden bg-[#2a2f2a] border border-[#2a2f2a] ${
              isMobile ? 'grid-cols-1' : 'grid-cols-3'
            }`}
          >
            <div className="bg-[#171a17] p-3">
              <div className="font-mono-spec text-[10px] text-[#9ea49c]">Cadence</div>
              <div className="mt-1 text-xs font-semibold text-[#f2efe9]">
                {selectedTrack === '1:1 Remote' ? 'Direct feedback' : '4 days / wk'}
              </div>
            </div>
            <div className="bg-[#171a17] p-3">
              <div className="font-mono-spec text-[10px] text-[#9ea49c]">Focus</div>
              <div className="mt-1 text-xs font-semibold text-[#f2efe9]">
                {selectedTrack === 'Weighted Basics'
                  ? 'Dips & Pull-ups'
                  : selectedTrack === '1:1 Remote'
                    ? 'Custom block'
                    : 'Planche & Lever'}
              </div>
            </div>
            <div className="bg-[#171a17] p-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#f2efe9]">
                {selectedTrack === '1:1 Remote' ? '$220/mo' : '$95/mo'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#c7f25a]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Solis Physio
  const areas = ['Shoulder', 'Wrist', 'Lower Back', 'Knee'];

  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[#f4f2ec] text-[#111311] ${
        isInteractive ? 'border border-[#cdc6b9]' : ''
      } ${isMobile ? 'p-5' : isInteractive ? 'p-8 sm:p-10' : 'p-5 sm:p-6'}`}
    >
      <div className="flex items-center justify-between border-b border-[#cdc6b9] pb-3 text-[11px]">
        <span className="font-display font-bold tracking-tight text-[#111311]">
          Solis Physio
        </span>
        {!isMobile && (
          <div className="flex items-center gap-4 text-[#4a4f49]">
            <span>Assessments</span>
            <span>Clinicians</span>
            <span>FAQ</span>
          </div>
        )}
        <span className="font-semibold text-[#234733]">Book</span>
      </div>

      <div className={isInteractive ? 'my-6' : 'my-4'}>
        <p className="font-mono-spec text-[10px] text-[#234733]">
          Sports rehab &amp; tendon performance
        </p>
        <p
          className={`mt-2 font-display font-bold tracking-[-0.035em] leading-[1.05] text-[#111311] ${
            isMobile
              ? 'text-2xl'
              : isInteractive
                ? 'text-4xl sm:text-5xl max-w-lg'
                : 'text-2xl sm:text-[26px]'
          }`}
        >
          Find out why it hurts. Book an assessment today.
        </p>
        {isInteractive && (
          <div
            className="mt-4 flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Area triage preview"
          >
            {areas.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`btn-jab px-3.5 py-1.5 text-xs ${
                  selectedArea === area
                    ? 'btn-jab-dark'
                    : 'btn-jab-outline-light'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-[#cdc6b9] pt-3 text-xs">
        <div>
          <span className="font-mono-spec text-[10px] text-[#4a4f49]">
            {isInteractive ? `${selectedArea} screen` : 'Initial screen'}
          </span>
          <div className="mt-0.5 font-semibold text-[#111311]">60 min · $110</div>
        </div>
        <div className="flex items-end justify-end">
          <span className="inline-flex items-center gap-1 font-semibold text-[#234733]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Next slot: Thu
          </span>
        </div>
      </div>
    </div>
  );
}
