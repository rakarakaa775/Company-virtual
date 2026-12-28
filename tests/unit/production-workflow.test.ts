import { describe, expect, it, vi } from "vitest";

import { runProductionWorkflow } from "../../modules/organization/application/run-production-workflow";

describe("production workflow runner", () => {
  it("executes the four skills sequentially and passes each output forward", async () => {
    const order: string[] = [];
    const result = await runProductionWorkflow(
      async ({ skill, previousOutput }) => {
        order.push(skill.id);
        return `${previousOutput ?? "start"}:${skill.id}`;
      },
      { timeoutMs: 1000 },
    );

    expect(order).toEqual([
      "design-brief",
      "asset-creation",
      "asset-engineering",
      "quality-assurance",
    ]);
    expect(result.status).toBe("completed");
    expect(result.stages).toHaveLength(4);
    expect(result.output).toBe(
      "start:design-brief:asset-creation:asset-engineering:quality-assurance",
    );
  });

  it("stops immediately when a skill fails", async () => {
    const execute = vi.fn(async ({ skill }: { skill: { id: string } }) => {
      if (skill.id === "asset-creation") throw new Error("generation failed");
      return skill.id;
    });

    const result = await runProductionWorkflow(execute, { timeoutMs: 1000 });

    expect(result.status).toBe("failed");
    expect(result.stages.map((stage) => stage.status)).toEqual(["completed", "failed"]);
    expect(execute).toHaveBeenCalledTimes(2);
  });

  it("does not start a skill when already cancelled", async () => {
    const controller = new AbortController();
    controller.abort();
    const execute = vi.fn(async () => "unused");

    const result = await runProductionWorkflow(execute, {
      signal: controller.signal,
      timeoutMs: 1000,
    });

    expect(result.status).toBe("cancelled");
    expect(result.stages).toHaveLength(0);
    expect(execute).not.toHaveBeenCalled();
  });

  it("aborts the active skill and stops when its timeout expires", async () => {
    let receivedSignal: AbortSignal | undefined;
    const result = await runProductionWorkflow(
      ({ signal }) => {
        receivedSignal = signal;
        return new Promise<string>(() => undefined);
      },
      { timeoutMs: 10 },
    );

    expect(result.status).toBe("timed-out");
    expect(result.stages[0]?.status).toBe("timed-out");
    expect(receivedSignal?.aborted).toBe(true);
    expect(result.stages).toHaveLength(1);
  });

  it("aborts the active skill when the owner cancels", async () => {
    const controller = new AbortController();
    let receivedSignal: AbortSignal | undefined;
    const execution = runProductionWorkflow(
      ({ signal }) => {
        receivedSignal = signal;
        return new Promise<string>(() => undefined);
      },
      { signal: controller.signal, timeoutMs: 1000 },
    );

    controller.abort();
    const result = await execution;

    expect(result.status).toBe("cancelled");
    expect(receivedSignal?.aborted).toBe(true);
    expect(result.stages[0]?.status).toBe("cancelled");
  });

  it("rejects invalid timeout values", async () => {
    await expect(
      runProductionWorkflow(async () => "unused", { timeoutMs: 0 }),
    ).rejects.toThrow("timeoutMs must be a positive finite number.");
  });
});
