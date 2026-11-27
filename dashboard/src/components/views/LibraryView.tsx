import { useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Music,
  Palette,
  Sparkles,
  Type,
  Volume2,
} from 'lucide-react';
import { BRAND_COLOR_TOKENS, LIBRARY_ASSETS } from '../../data/demoData';

export function LibraryView() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [assetFilter, setAssetFilter] = useState<'all' | 'music' | 'sfx' | 'template'>('all');

  const copyToken = (hex: string) => {
    void navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  };

  const filteredAssets = LIBRARY_ASSETS.filter(
    (a) => assetFilter === 'all' || a.type === assetFilter
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* DDR Brand Kit */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Brand Logos & Mark */}
        <div className="studio-surface space-y-4 rounded-xl p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#38BDF8]" />
            <h3 className="text-sm font-semibold text-white">
              Brand Kit · DDR Computación
            </h3>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#090B10] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#38BDF8] to-[#2563EB] font-mono text-sm font-bold text-[#090B10]">
                  DDR
                </div>
                <div>
                  <div className="text-sm font-bold tracking-tight text-white">
                    DDR COMPUTACIÓN
                  </div>
                  <div className="font-mono text-[10px] text-[#38BDF8]">
                    ddr.com.ar · Dark Master Lockup
                  </div>
                </div>
              </div>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-[#10B981]">
                SVG
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-slate-100 p-4 text-[#090B10]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#090B10] font-mono text-sm font-bold text-[#38BDF8]">
                  DDR
                </div>
                <div>
                  <div className="text-sm font-bold tracking-tight">
                    DDR COMPUTACIÓN
                  </div>
                  <div className="font-mono text-[10px] text-slate-600">
                    Light Endcard Variant
                  </div>
                </div>
              </div>
              <span className="rounded bg-slate-900/10 px-2 py-0.5 font-mono text-[10px]">
                SVG
              </span>
            </div>
          </div>

          {/* Typography */}
          <div className="rounded-xl border border-white/[0.08] bg-[#090B10] p-3.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-500">
              <Type className="h-3.5 w-3.5 text-[#38BDF8]" />
              Sistema tipográfico
            </div>
            <div className="mt-2.5 space-y-2">
              <div>
                <div className="text-sm font-semibold text-white">
                  Inter — Display & Copy Comercial
                </div>
                <div className="text-[11px] text-slate-400">
                  Weights 400 / 600 / 700 · Tracking -0.02em
                </div>
              </div>
              <div className="border-t border-white/[0.06] pt-2">
                <div className="font-mono text-xs font-medium text-[#38BDF8]">
                  JetBrains Mono — Specs, FPS & Timecodes
                </div>
                <div className="font-mono text-[10px] text-slate-400">
                  00:00.0 · 1440p · 7.168 CUDA · $0.00
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Color Tokens */}
        <div className="studio-surface rounded-xl p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#38BDF8]" />
              <h3 className="text-sm font-semibold text-white">
                Tokens de Color Oficiales
              </h3>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              Click para copiar HEX
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {BRAND_COLOR_TOKENS.map((token) => (
              <button
                key={token.token}
                type="button"
                onClick={() => copyToken(token.hex)}
                className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#090B10] p-3 text-left transition hover:border-[#38BDF8]/40"
              >
                <span
                  className="h-11 w-11 shrink-0 rounded-lg border border-white/15"
                  style={{ backgroundColor: token.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-white">
                      {token.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#38BDF8]">
                      {copiedHex === token.hex ? (
                        <>
                          <Check className="h-3 w-3 text-[#10B981]" />
                          Copiado
                        </>
                      ) : (
                        <>
                          {token.hex}
                          <Copy className="h-3 w-3 opacity-60" />
                        </>
                      )}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {token.token}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {token.usage}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Audio CC0 & Remotion Templates */}
      <section className="studio-surface rounded-xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Slots de Música CC0, SFX y Plantillas Remotion
            </h3>
            <p className="text-xs text-slate-400">
              Activos 100% libres de derechos listos para composición automática en la nube.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'music', label: 'Música CC0' },
                { id: 'sfx', label: 'SFX / Foley' },
                { id: 'template', label: 'Remotion' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAssetFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  assetFilter === tab.id
                    ? 'bg-[#171C28] text-[#38BDF8] ring-1 ring-[#38BDF8]/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredAssets.map((asset) => {
            const Icon =
              asset.type === 'music'
                ? Music
                : asset.type === 'sfx'
                  ? Volume2
                  : Code2;
            return (
              <div
                key={asset.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090B10] p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#171C28] text-[#38BDF8]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">
                      {asset.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      {asset.category} · {asset.meta}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-mono text-[10px] text-[#10B981]">
                    {asset.license}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {asset.durationOrFps}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
