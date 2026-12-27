import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';

export type ConceptId = 'iron-chalk' | 'kuroda-coffee' | 'solis-physio';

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
  const [selectedRoast, setSelectedRoast] = useState('Whole Bean');
  const [selectedTrack, setSelectedTrack] = useState('Statics');
  const [selectedArea, setSelectedArea] = useState('Shoulder');

  const isMobile = mode === 'interactive' && viewport === 'mobile';
  const isInteractive = mode === 'interactive';

  if (id === 'iron-chalk') {
    return (
      <div
        className={`flex h-full w-full flex-col justify-between bg-[#10100F] text-[#F4F4F2] ${
          isMobile ? 'p-5' : isInteractive ? 'p-8 sm:p-10' : 'p-5 sm:p-6'
        }`}
      >
        {/* Mockup top bar */}
        <div className="flex items-center justify-between border-b border-[#2B2B27] pb-3 text-[11px]">
          <span className="font-display font-semibold tracking-tight text-[#F4F4F2]">
            Iron &amp; Chalk
          </span>
          {!isMobile && (
            <div className="flex items-center gap-4 text-[#9C9C94]">
              <span>Programs</span>
              <span>Results</span>
              <span>Coaching</span>
            </div>
          )}
          <span className="font-mono-tabular text-[#D8D8D0]">Apply</span>
        </div>

        {/* Hero block */}
        <div className={isInteractive ? 'my-6' : 'my-4'}>
          <p className="font-mono-tabular text-[10px] text-[#E04D36]">
            Remote &amp; in-person strength coaching
          </p>
          <p
            className={`mt-2 font-display font-semibold tracking-[-0.04em] leading-[0.98] text-[#F4F4F2] ${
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
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A8A8A0]">
              Weekly video form checks, tendon-safe progressions, and measurable hold targets tailored around your current strength level.
            </p>
          )}
        </div>

        {/* Interactive or static track matrix */}
        <div className="space-y-3">
          {isInteractive ? (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Coaching track preview">
              {['Statics', 'Weighted Basics', '1:1 Remote'].map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setSelectedTrack(track)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                    selectedTrack === track
                      ? 'bg-[#F4F4F2] text-[#111110]'
                      : 'border border-[#33332E] text-[#A8A8A0] hover:text-[#F4F4F2]'
                  }`}
                >
                  {track}
                </button>
              ))}
            </div>
          ) : null}

          <div
            className={`grid gap-px bg-[#2B2B27] border border-[#2B2B27] ${
              isMobile ? 'grid-cols-1' : 'grid-cols-3'
            }`}
          >
            <div className="bg-[#161614] p-3">
              <div className="font-mono-tabular text-[10px] text-[#9C9C94]">Cadence</div>
              <div className="mt-1 text-xs font-medium text-[#F4F4F2]">
                {selectedTrack === '1:1 Remote' ? 'Direct feedback' : '4 days / wk'}
              </div>
            </div>
            <div className="bg-[#161614] p-3">
              <div className="font-mono-tabular text-[10px] text-[#9C9C94]">Focus</div>
              <div className="mt-1 text-xs font-medium text-[#F4F4F2]">
                {selectedTrack === 'Weighted Basics'
                  ? 'Dips & Pull-ups'
                  : selectedTrack === '1:1 Remote'
                    ? 'Custom block'
                    : 'Planche & Lever'}
              </div>
            </div>
            <div className="bg-[#161614] p-3 flex items-center justify-between">
              <span className="text-xs font-medium text-[#F4F4F2]">
                {selectedTrack === '1:1 Remote' ? '$220/mo' : '$95/mo'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E04D36]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'kuroda-coffee') {
    const lots = [
      { name: 'Ethiopia Guji', notes: 'Bergamot · Peach', price: '$19' },
      { name: 'Colombia Huila', notes: 'Cacao · Plum', price: '$18' },
      { name: 'Kenya Nyeri', notes: 'Blackcurrant · Citrus', price: '$21' },
    ];

    return (
      <div
        className={`flex h-full w-full flex-col justify-between bg-[#ECECE7] text-[#111110] ${
          isMobile ? 'p-5' : isInteractive ? 'p-8 sm:p-10' : 'p-5 sm:p-6'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#CBCBC3] pb-3 text-[11px]">
          <span className="font-display font-semibold tracking-tight text-[#111110]">
            Kuroda Roasters
          </span>
          {!isMobile && (
            <div className="flex items-center gap-4 text-[#55554F]">
              <span>Lots</span>
              <span>Subscriptions</span>
              <span>Brew</span>
            </div>
          )}
          <span className="font-mono-tabular text-[#111110]">Bag (0)</span>
        </div>

        <div className={isInteractive ? 'my-6' : 'my-4'}>
          <p className="font-mono-tabular text-[10px] text-[#55554F]">
            Roasted every Tuesday · Free shipping $40+
          </p>
          <p
            className={`mt-2 font-display font-medium tracking-[-0.035em] leading-[1.03] text-[#111110] ${
              isMobile
                ? 'text-2xl'
                : isInteractive
                  ? 'text-4xl sm:text-5xl max-w-lg'
                  : 'text-2xl sm:text-[26px]'
            }`}
          >
            Seasonal single-origin coffee, minus the clutter.
          </p>

          {isInteractive && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Grind selector preview">
              {['Whole Bean', 'Espresso', 'Pour-Over'].map((grind) => (
                <button
                  key={grind}
                  type="button"
                  onClick={() => setSelectedRoast(grind)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                    selectedRoast === grind
                      ? 'bg-[#111110] text-[#F4F4F2]'
                      : 'border border-[#C5C5BD] text-[#52524D] hover:text-[#111110]'
                  }`}
                >
                  {grind}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Crisp editorial product index table */}
        <div className="divide-y divide-[#CBCBC3] border-y border-[#CBCBC3] text-xs">
          {(isInteractive ? lots : lots.slice(0, 2)).map((lot) => (
            <div key={lot.name} className="flex items-center justify-between py-2.5 gap-2">
              <div className="min-w-0">
                <span className="font-medium text-[#111110]">{lot.name}</span>
                {!isMobile && (
                  <span className="ml-2 text-[#55554F] hidden sm:inline">· {lot.notes}</span>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {isInteractive && (
                  <span className="text-[11px] text-[#55554F] hidden sm:inline">
                    {selectedRoast}
                  </span>
                )}
                <span className="font-mono-tabular font-medium text-[#111110]">{lot.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Solis Physio
  const areas = ['Shoulder', 'Wrist', 'Lower Back', 'Knee'];

  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[#F7F8F7] text-[#111110] ${
        isInteractive ? 'border border-[#D4D8D5]' : ''
      } ${
        isMobile ? 'p-5' : isInteractive ? 'p-8 sm:p-10' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#D4D8D5] pb-3 text-[11px]">
        <span className="font-display font-semibold tracking-tight text-[#111110]">
          Solis Physio
        </span>
        {!isMobile && (
          <div className="flex items-center gap-4 text-[#4E5752]">
            <span>Assessments</span>
            <span>Clinicians</span>
            <span>FAQ</span>
          </div>
        )}
        <span className="font-medium text-[#1E5641]">Book</span>
      </div>

      <div className={isInteractive ? 'my-6' : 'my-4'}>
        <p className="font-mono-tabular text-[10px] text-[#1E5641]">
          Sports rehab &amp; tendon performance
        </p>
        <p
          className={`mt-2 font-display font-medium tracking-[-0.035em] leading-[1.05] text-[#111110] ${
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
          <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label="Area triage preview">
            {areas.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  selectedArea === area
                    ? 'bg-[#1E5641] text-[#F7F8F7]'
                    : 'border border-[#C9D0CC] text-[#4E5752] hover:text-[#111110]'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-[#D4D8D5] pt-3 text-xs">
        <div>
          <span className="font-mono-tabular text-[10px] text-[#4E5752]">
            {isInteractive ? `${selectedArea} screen` : 'Initial screen'}
          </span>
          <div className="mt-0.5 font-medium text-[#111110]">60 min · $110</div>
        </div>
        <div className="flex items-end justify-end">
          <span className="inline-flex items-center gap-1 font-medium text-[#1E5641]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Next slot: Thu
          </span>
        </div>
      </div>
    </div>
  );
}
