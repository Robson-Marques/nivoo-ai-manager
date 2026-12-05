/** Shared selection of the model configured by the project. */
import { codexReasoningEffortArgs, modelEffortKey, projectModelReasoningEffort } from './model-effort';

export function projectModel(project: { aiModels: unknown }, providerId: string): string | undefined {
  const m = ((project.aiModels ?? {}) as Record<string, string>)[providerId];
  return typeof m==='string'&&m.trim()?m:undefined;
}

export { codexReasoningEffortArgs, modelEffortKey, projectModelReasoningEffort };
