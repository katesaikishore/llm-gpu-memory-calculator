// GPU memory estimates for language models. No dependencies; runs in browsers and in Node.
// Sizes are in billions of parameters, memory is in GB.

/** @typedef {"qlora"|"lora"|"full"|"serve4"|"serve8"|"serve16"} Use */

// memory = ceil(perB × B + base), with floating-point noise removed so that a whole result is not rounded up.
export const USES = [
  { id: "qlora", group: "Fine-tune", name: "QLoRA fine-tune (4-bit)", perB: 0.75, base: 8,
    why: "Weights in 4-bit take 0.5 GB per billion parameters. The rest is adapters, activations and working memory." },
  { id: "lora", group: "Fine-tune", name: "LoRA fine-tune (16-bit)", perB: 2.25, base: 8,
    why: "The frozen weights stay in 16-bit, 2 GB per billion parameters, with the same extras as QLoRA." },
  { id: "full", group: "Fine-tune", name: "Full fine-tune (Adam, mixed precision)", perB: 16, base: 8,
    why: "Every parameter needs its 16-bit weight and gradient, a 32-bit master copy and two 32-bit Adam values: 16 bytes." },
  { id: "serve4", group: "Run", name: "Run the model in 4-bit", perB: 0.7, base: 6,
    why: "0.5 GB of weights per billion parameters, plus room for the KV cache." },
  { id: "serve8", group: "Run", name: "Run the model in 8-bit", perB: 1.2, base: 6,
    why: "1 GB of weights per billion parameters, plus room for the KV cache." },
  { id: "serve16", group: "Run", name: "Run the model in 16-bit", perB: 2.2, base: 6,
    why: "2 GB of weights per billion parameters, plus room for the KV cache." },
];

export const MIN_B = 0.5;
export const MAX_B = 700;

/** Common GPUs and their memory in GB, smallest first. Add yours: only `name` and `memGb` are needed. */
export const GPUS = [
  { name: "RTX 3060", memGb: 12 },
  { name: "T4", memGb: 16 },
  { name: "L4", memGb: 24 },
  { name: "RTX 4090", memGb: 24 },
  { name: "RTX 5090", memGb: 32 },
  { name: "L40S", memGb: 48 },
  { name: "A100 80GB", memGb: 80 },
  { name: "H100 80GB", memGb: 80 },
  { name: "RTX PRO 6000 Blackwell", memGb: 96 },
  { name: "H200", memGb: 141 },
  { name: "B200", memGb: 180 },
  { name: "MI300X", memGb: 192 },
];

/** @param {Use} id */
export function useInfo(id) {
  const use = USES.find((u) => u.id === id);
  if (!use) throw new RangeError(`Unknown use "${id}". Choose one of: ${USES.map((u) => u.id).join(", ")}`);
  return use;
}

/** Memory in whole GB for a model of `b` billion parameters. @param {number} b @param {Use} id */
export function memoryGb(b, id) {
  if (!(b >= MIN_B && b <= MAX_B)) throw new RangeError(`Model size must be ${MIN_B} to ${MAX_B} billion parameters`);
  const { perB, base } = useInfo(id);
  return Math.ceil(Number((perB * b + base).toFixed(6)));
}

/** The formula as text, for example "0.75 × B + 8". @param {Use} id */
export function formula(id) {
  const { perB, base } = useInfo(id);
  return `${perB} × B + ${base}`;
}

/** GPUs needed, out of the counts one machine usually has. null when 8 are not enough. */
export function gpusNeeded(needGb, memGb) {
  return [1, 2, 4, 8].find((n) => n * memGb >= needGb) ?? null;
}
