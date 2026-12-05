/** Stable key for a reasoning preference scoped to one connection and model. */
export function modelEffortKey(providerId: string, model: string): string {
  return `${providerId}::${model}`;
}

/** Read a stored effort only for the exact model selected by the caller. */
export function projectModelReasoningEffort(
  project: { aiModelEfforts?: unknown },
  providerId: string,
  model?: string,
): string | undefined {
  if (!model) return undefined;
  const values = project.aiModelEfforts && typeof project.aiModelEfforts === 'object' && !Array.isArray(project.aiModelEfforts)
    ? project.aiModelEfforts as Record<string, unknown>
    : {};
  const value = values[modelEffortKey(providerId, model)];
  return typeof value === 'string' && value.trim() ? value : undefined;
}

/** Parse the levels advertised by `codex debug models`; never infer support from a model name. */
export function supportedReasoningEfforts(model: unknown): string[] | undefined {
  if (!model || typeof model !== 'object' || Array.isArray(model)) return undefined;
  const levels = (model as Record<string, unknown>).supported_reasoning_levels;
  if (!Array.isArray(levels)) return undefined;
  const efforts = [...new Set(levels.flatMap((level) => {
    if (!level || typeof level !== 'object' || Array.isArray(level)) return [];
    const effort = (level as Record<string, unknown>).effort;
    return typeof effort === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(effort) ? [effort] : [];
  }))];
  return efforts.length ? efforts : undefined;
}

/** Codex CLI reads this setting from its per-invocation TOML override. */
export function codexReasoningEffortArgs(effort?: string): string[] {
  if (effort === undefined) return [];
  if (!/^[a-z][a-z0-9-]{0,31}$/.test(effort)) throw new Error('Nível de esforço de raciocínio inválido');
  return ['-c', `model_reasoning_effort=${JSON.stringify(effort)}`];
}
