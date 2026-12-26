# LLM GPU memory calculator

Estimates how much GPU memory a language model needs to run or fine-tune, and how many GPUs hold it. It is one web page and one small JavaScript file, with no dependencies.

[Try it with GPU prices](https://qbrin.cloud/gpu-memory-calculator) on Qbrin Cloud, open it [on Hugging Face](https://huggingface.co/spaces/katesaikishore/llm-gpu-memory-calculator), or run it yourself.

## Formulas

`B` is the number of parameters in billions. Results are in GB, rounded up.

| Use | Name in code | Memory | 8B model | 70B model |
| --- | --- | --- | ---: | ---: |
| QLoRA fine-tune (4-bit) | `qlora` | 0.75 × B + 8 | 14 | 61 |
| LoRA fine-tune (16-bit) | `lora` | 2.25 × B + 8 | 26 | 166 |
| Full fine-tune (Adam, mixed precision) | `full` | 16 × B + 8 | 136 | 1,128 |
| Run in 4-bit | `serve4` | 0.7 × B + 6 | 12 | 55 |
| Run in 8-bit | `serve8` | 1.2 × B + 6 | 16 | 90 |
| Run in 16-bit | `serve16` | 2.2 × B + 6 | 24 | 160 |

The first part covers the weights and anything that grows with the model. The second part is a fixed allowance for activations, the KV cache and the framework.

These are planning estimates for short to medium prompts and small batches. The calculator doesn't know the context length, batch size or architecture of your model, so long prompts and many users at once need more. For mixture-of-experts models, use the total number of parameters. Check the result with a short run before a long one.

## Use it

In the browser: serve this folder with any web server, for example `python3 -m http.server`, and open the address it prints. A link such as `?b=70&use=lora` opens the page with those values.

On the command line, with Node.js 20 or newer:

```
node cli.js 70 lora
```

In code:

```js
import { memoryGb, gpusNeeded } from "./calc.js";

memoryGb(70, "lora");  // 166
gpusNeeded(166, 80);   // 4, from 1, 2, 4 or 8 GPUs of 80 GB. null when 8 are not enough
```

## Contribute

GPUs are listed in `calc.js`. Add one with its name and memory, keep the list sorted by memory, and run `npm test`. If a formula is far from what you measured, open an issue with the model, the settings and the peak memory.

## License

MIT. Made by [Qbrin Cloud](https://qbrin.cloud), which rents GPUs.
