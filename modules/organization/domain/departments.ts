export type ProductionSkill = {
  readonly id: string;
  readonly name: string;
  readonly responsibility: string;
};

export type AssetProductionAgent = {
  readonly id: "asset-production-agent";
  readonly name: "Asset Production Agent";
  readonly execution: "sequential";
  readonly skills: readonly ProductionSkill[];
};

export const assetProductionAgent: AssetProductionAgent = {
  id: "asset-production-agent",
  name: "Asset Production Agent",
  execution: "sequential",
  skills: [
    {
      id: "design-brief",
      name: "Design & Brief",
      responsibility:
        "Turn owner requests into production briefs and acceptance criteria.",
    },
    {
      id: "asset-creation",
      name: "Asset Creation",
      responsibility: "Create assets using the configured generation model.",
    },
    {
      id: "asset-engineering",
      name: "Asset Engineering",
      responsibility: "Validate asset formats, dimensions, metadata, and integrity.",
    },
    {
      id: "quality-assurance",
      name: "Quality Assurance",
      responsibility: "Run automated checks and prepare independent visual review.",
    },
  ],
};
