import { assetProductionAgent, type ProductionSkill } from "../domain/departments";

export type SkillExecutionContext<TOutput> = {
  readonly skill: ProductionSkill;
  readonly previousOutput: TOutput | undefined;
  readonly signal: AbortSignal;
};

export type SkillExecutor<TOutput> = (
  context: SkillExecutionContext<TOutput>,
) => Promise<TOutput>;

export type SkillStageResult<TOutput> = {
  readonly skillId: string;
  readonly status: "completed" | "failed" | "cancelled" | "timed-out";
  readonly output?: TOutput;
  readonly error?: string;
};

export type ProductionWorkflowResult<TOutput> = {
  readonly status: "completed" | "failed" | "cancelled" | "timed-out";
  readonly stages: readonly SkillStageResult<TOutput>[];
  readonly output: TOutput | undefined;
};

export type WorkflowOptions = {
  readonly signal?: AbortSignal;
  readonly timeoutMs: number;
};

export async function runProductionWorkflow<TOutput>(
  executor: SkillExecutor<TOutput>,
  { signal, timeoutMs }: WorkflowOptions,
): Promise<ProductionWorkflowResult<TOutput>> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new RangeError("timeoutMs must be a positive finite number.");
  }

  const stages: SkillStageResult<TOutput>[] = [];
  let output: TOutput | undefined;

  for (const skill of assetProductionAgent.skills) {
    if (signal?.aborted) {
      return { status: "cancelled", stages, output };
    }

    const controller = new AbortController();
    let timedOut = false;
    const abortFromParent = () => controller.abort();
    signal?.addEventListener("abort", abortFromParent, { once: true });

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const aborted = new Promise<never>((_, reject) => {
        controller.signal.addEventListener(
          "abort",
          () => reject(new Error("Skill execution was aborted.")),
          { once: true },
        );
      });
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          controller.abort();
          reject(new Error(`Skill timed out after ${timeoutMs}ms.`));
        }, timeoutMs);
      });

      const result = await Promise.race([
        executor({ skill, previousOutput: output, signal: controller.signal }),
        aborted,
        timeout,
      ]);
      output = result;
      stages.push({ skillId: skill.id, status: "completed", output: result });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const status = timedOut ? "timed-out" : signal?.aborted ? "cancelled" : "failed";
      stages.push({ skillId: skill.id, status, error: message });
      return { status, stages, output };
    } finally {
      if (timer) clearTimeout(timer);
      signal?.removeEventListener("abort", abortFromParent);
    }
  }

  return { status: "completed", stages, output };
}
