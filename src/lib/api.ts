export type ProcessId =
  | "injection-molding"
  | "cnc-milling"
  | "cnc-turning"
  | "3d-printing"
  | "casting"
  | "stamping"
  | "forging"
  | "extrusion"
  | "welding"
  | "thermoforming"
  | "mixing"
  | "weaving"
  | "assembly"
  | "refining"
  | "growing"
  | "unknown";

export interface MakingStep {
  step: number;
  title: string;
  description: string;
  detail: string;
}

export interface HowItsMadeResult {
  itemName: string;
  primaryProcess: string;
  processId: ProcessId;
  material: string;
  whyThisProcess: string;
  steps: MakingStep[];
  keyFacts: string[];
  funFact: string;
}

export async function explainObject(object: string): Promise<HowItsMadeResult> {
  const response = await fetch("/api/explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ object }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error((err as { error: string }).error || "Request failed");
  }

  return response.json() as Promise<HowItsMadeResult>;
}
