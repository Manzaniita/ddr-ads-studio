import { ShieldAlert, ShieldCheck, Zap } from 'lucide-react';
import type { QuotaService, StudioProject } from '../../types/studio';

interface CostsQuotasViewProps {
  quotas: QuotaService[];
  projects: StudioProject[];
  hardCapEnabled: boolean;
  onToggleHardCap: (enabled: boolean) => void;
}

export function CostsQuotasView({
  quotas,
  projects,
  hardCapEnabled,
  onToggleHardCap,
}: CostsQuotasViewProps) {
  const totalSpent = projects.reduce((sum, p) => sum + p.costUsd, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Hard $0 Spending Cap Control */}
      <section
        className={`rounded-2xl border p-5 transition ${
          hardCapEnabled
            ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
            : 'border-amber-500/35 bg-amber-500/[0.06]'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                hardCapEnabled
                  ? 'bg-emerald-500/20 text-[#10B981]'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {hardCapEnabled ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <ShieldAlert className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Hard Spending Cap: $0.00 USD
                </h2>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    hardCapEnabled
                      ? 'bg-emerald-500/20 text-[#10B981]'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {hardCapEnabled ? 'BLOQUEO ACTIVO' : 'MODO LIBRE'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                {hardCapEnabled
                  ? 'El orquestador bloquea automáticamente cualquier API paga y enruta los 18 agentes únicamente por cuotas gratuitas verificadas.'
                  : 'Advertencia: el bloqueo estricto está desactivado. Volvé a activarlo para garantizar $0.00 de facturación.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleHardCap(!hardCapEnabled)}
            className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer items-center rounded-full border transition ${
              hardCapEnabled
                ? 'border-emerald-400/50 bg-[#10B981]'
                : 'border-white/20 bg-[#171C28]'
            }`}
            aria-label="Alternar tope estricto de $0.00"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                hardCapEnabled ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Free-Tier Quotas Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#38BDF8]" />
            <h3 className="text-sm font-semibold text-white">
              Monitor de Cuotas Free-Tier en Tiempo Real
            </h3>
          </div>
          <span className="font-mono text-xs text-[#10B981]">
            Gasto del mes: ${totalSpent.toFixed(2)} USD
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {quotas.map((q) => {
            const pct = Math.min(100, Math.round((q.used / q.limit) * 100));
            return (
              <div key={q.id} className="studio-surface rounded-xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-white">{q.name}</h4>
                    <p className="text-[11px] text-slate-400">{q.provider}</p>
                  </div>
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#10B981]">
                    ${q.costUsd.toFixed(2)}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between font-mono text-xs">
                  <span className="text-slate-200">
                    {q.used.toLocaleString('es-AR')} / {q.limit.toLocaleString('es-AR')}{' '}
                    <span className="text-slate-500">{q.unit}</span>
                  </span>
                  <span className="text-[#38BDF8]">{pct}% usado</span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#090B10]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8]"
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  />
                </div>

                <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-slate-500">
                  <span>{q.tier}</span>
                  <span>{q.resetWindow}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Project Cost Breakdown */}
      <section className="studio-surface overflow-hidden rounded-xl">
        <div className="border-b border-white/[0.08] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-white">
            Desglose de Costos por Proyecto
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#090B10] font-mono text-[10px] uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Proyecto</th>
                <th className="px-4 py-3">Pipeline</th>
                <th className="px-4 py-3">Render Cloud</th>
                <th className="px-4 py-3">Carga Local</th>
                <th className="px-4 py-3 text-right">Costo Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-medium text-white">{p.title}</td>
                  <td className="px-4 py-3 font-mono text-slate-300">
                    {p.pipeline} ({p.durationSec}s)
                  </td>
                  <td className="px-4 py-3 font-mono text-[#38BDF8]">
                    {p.renderMode}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-300">
                    {p.localCpuLoadPct}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-[#10B981]">
                    ${p.costUsd.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
