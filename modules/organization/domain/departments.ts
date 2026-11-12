export type SpecialistDepartment = {
  readonly id: string;
  readonly name: string;
  readonly specialistRoleCount: number;
};

export const specialistDepartments: readonly SpecialistDepartment[] = [
  { id: "engineering", name: "Engineering", specialistRoleCount: 4 },
  { id: "infrastructure", name: "Infrastructure", specialistRoleCount: 4 },
  {
    id: "security-quality",
    name: "Security & Quality",
    specialistRoleCount: 4,
  },
  {
    id: "research-intelligence",
    name: "Research & Intelligence",
    specialistRoleCount: 4,
  },
  {
    id: "product-design",
    name: "Product & Design",
    specialistRoleCount: 4,
  },
  {
    id: "business-operations",
    name: "Business & Operations",
    specialistRoleCount: 4,
  },
];
