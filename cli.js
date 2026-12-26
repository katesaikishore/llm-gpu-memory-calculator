#!/usr/bin/env node
import { GPUS, USES, formula, gpusNeeded, memoryGb } from "./calc.js";

const [size, use = "qlora"] = process.argv.slice(2);
if (!size || size === "-h" || size === "--help") {
  console.log(`Usage: node cli.js <billions of parameters> [use]\n\nUses:\n${USES.map((u) => `  ${u.id.padEnd(8)} ${u.name}`).join("\n")}`);
  process.exit(size ? 0 : 1);
}
try {
  const need = memoryGb(Number(size), use);
  console.log(`${need} GB (${formula(use)}, B = ${Number(size)})\n`);
  for (const g of GPUS) {
    const n = gpusNeeded(need, g.memGb);
    console.log(`${g.name.padEnd(24)}${n ? `${n}x` : "over 8"}`);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
