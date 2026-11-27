import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import type {
  AgentLogEntry,
  AgentNode,
  AgentStage,
  AgentStatus,
} from '../../types/studio';

interface AgentsViewProps {
  agents: AgentNode[];
  logs: AgentLogEntry[];
}

const STAGES: { id: AgentStage; label: string; badge: string; accent: string }[] = [
  { id: 'direccion', label: '1. Dirección', badge: '4 agentes', accent: '#38BDF8' },
  { id: 'estrategia', label: '2. Estrategia & Creatividad', badge: '5 agentes', accent: '#2563EB' },
  { id: 'produccion', label: '3. Producción Audiovisual', badge: '5 agentes', accent: '#A855F7' },
  { id: 'calidad', label: '4. Control de Calidad', badge: '4 agentes', accent: '#10B981' },
];

function StatusBadge({ status }: { status: AgentStatus }) {
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-[#10B981]">
        <CheckCircle2 className="h-3 w-3" />
        done
      </span>
    );
  }
  if (status === 'running') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-[#38BDF8]">
        <Activity className="h-3 w-3 animate-pulse" />
        running
      </span>
    );
  }
  if (status === 'retrying') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-400">
        <RefreshCw className="h-3 w-3 animate-spin" />
        retrying
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-400">
      <Clock className="h-3 w-3" />
      pending
    </span>
  );
}

export function AgentsView({ agents, logs }: AgentsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | AgentStatus>('all');
  const [selectedAgent, setSelectedAgent] = useState<AgentNode | null>(
    agents[0] ?? null
  );

  const counts = {
    done: agents.filter((a) => a.status === 'done').length,
    running: agents.filter((a) => a.status === 'running').length,
    retrying: agents.filter((a) => a.status === 'retrying').length,
    pending: agents.filter((a) => a.status === 'pending').length,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* Top summary bar */}
      <div className="studio-surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-white">
            18 Agentes Especializados
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-mono text-[#10B981]">{counts.done} done</span>
          <span className="font-mono text-[#38BDF8]">{counts.running} running</span>
          <span className="font-mono text-amber-400">{counts.retrying} retrying</span>
          <span className="font-mono text-slate-400">{counts.pending} pending</span>
        </div>

        <div className="flex items-center gap-1.5">
          {(['all', 'done', 'running', 'retrying', 'pending'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
                  statusFilter === st
                    ? 'bg-[#171C28] text-[#38BDF8] ring-1 ring-[#38BDF8]/40'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {st === 'all' ? 'Todos (18)' : st}
              </button>
            )
          )}
        </div>
      </div>

      {/* 4-Stage Visual Board */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const stageAgents = agents.filter(
            (a) =>
              a.stage === stage.id &&
              (statusFilter === 'all' || a.status === statusFilter)
          );
          return (
            <div
              key={stage.id}
              className="flex flex-col rounded-xl border border-white/[0.08] bg-[#11151F]/80"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-3.5 py-3">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: stage.accent }}
                  />
                  <h3 className="text-xs font-semibold text-white">
                    {stage.label}
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-slate-500">
                  {stage.badge}
                </span>
              </div>

              <div className="space-y-2.5 p-3">
                {stageAgents.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/[0.08] p-4 text-center text-xs text-slate-500">
                    Sin agentes en estado "{statusFilter}"
                  </div>
                ) : (
                  stageAgents.map((agent) => {
                    const isSelected = selectedAgent?.id === agent.id;
                    return (
                      <button
                        key={agent.id}
                        type="button"
                        onClick={() => setSelectedAgent(agent)}
                        className={`w-full rounded-lg border p-3 text-left transition ${
                          isSelected
                            ? 'border-[#38BDF8]/50 bg-[#171C28]'
                            : 'border-white/[0.07] bg-[#090B10] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold text-[#38BDF8]">
                            {agent.code}
                          </span>
                          <StatusBadge status={agent.status} />
                        </div>

                        <div className="mt-1.5 text-xs font-semibold text-white">
                          {agent.name}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-400">
                          {agent.role}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-white/[0.06] pt-2 font-mono text-[10px]">
                          <span className="truncate text-slate-400">
                            {agent.provider}
                          </span>
                          <span className="text-[#10B981]">
                            ${agent.costUsd.toFixed(2)}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Agent Inspector + Run Logs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {selectedAgent && (
          <div className="studio-surface rounded-xl p-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] text-[#38BDF8]">
                  {selectedAgent.code} · {selectedAgent.provider}
                </span>
                <h4 className="text-sm font-semibold text-white">
                  {selectedAgent.name}
                </h4>
              </div>
              <StatusBadge status={selectedAgent.status} />
            </div>
            <p className="mt-2 text-xs text-slate-300">{selectedAgent.role}</p>

            <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-[#090B10] p-3 font-mono text-[11px]">
              <div>
                <div className="text-[10px] text-slate-500">SKILL ASIGNADA</div>
                <div className="mt-0.5 truncate text-[#38BDF8]">
                  {selectedAgent.skill}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">TIEMPO / COSTO</div>
                <div className="mt-0.5 text-slate-200">
                  {selectedAgent.durationSec.toFixed(1)}s ·{' '}
                  <span className="text-[#10B981]">
                    ${selectedAgent.costUsd.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <div className="font-mono text-[10px] text-slate-500 uppercase">
                Entregables generados
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedAgent.deliverables.map((file) => (
                  <span
                    key={file}
                    className="rounded border border-white/[0.08] bg-[#090B10] px-2 py-0.5 font-mono text-[10px] text-slate-200"
                  >
                    {file}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#090B10] p-2.5 font-mono text-[11px] text-slate-300">
              {selectedAgent.lastLog}
            </div>
          </div>
        )}

        <div className="studio-surface rounded-xl p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#38BDF8]" />
              <h4 className="text-xs font-semibold text-white">
                Registro de ejecución del orquestador
              </h4>
            </div>
            <span className="font-mono text-[10px] text-slate-500">
              Live Stream · $0.00 Guard
            </span>
          </div>
          <div className="space-y-1.5 rounded-lg bg-[#090B10] p-3 font-mono text-[11px]">
            {logs.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-2.5 border-b border-white/[0.04] pb-1.5 last:border-none last:pb-0"
              >
                <span className="shrink-0 text-slate-500">{entry.timestamp}</span>
                <span className="shrink-0 text-[#38BDF8]">{entry.agentCode}</span>
                <span
                  className={
                    entry.level === 'success'
                      ? 'text-emerald-300'
                      : entry.level === 'warn'
                        ? 'text-amber-300'
                        : 'text-slate-300'
                  }
                >
                  {entry.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
