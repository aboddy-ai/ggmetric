/**
 * Aaron's decisions on research-driven score changes. When deep research on a studio would move one of its games'
 * Flop Risk, the change is held as a pending review (GET /api/research/reviews). The pitch desk shows it to Aaron and
 * commits his answer here: APPROVED reviews are applied within the hour, REJECTED ones are dropped.
 */
export const APPROVED_SCORE_REVIEWS: string[] = [
  "87e0bdfd-4b2e-44b3-8bea-8a2cf67d0057", // PUBG: Black Budget 45 -> 54
  "6758ea65-aaf9-468c-a0f8-1366ce92b237", // GRAVHOUNDS 50 -> 45
  "16f3acb5-1fbe-4769-aedc-feaa6a2f1f47", // Captain & Company 50 -> 54
  "c8e1ac19-fa2f-4ab5-b641-4f4bde2a579e", // JOIN US 50 -> 45
  "31e0d4c8-879d-496c-b411-bf4cbdef83df", // Nubby's Number Factory 37 -> 30
];
export const REJECTED_SCORE_REVIEWS: string[] = [
  "7f87f6b1-c28b-4373-ab24-fb9d54dcd98a", // Godforge 50 -> 45
];
