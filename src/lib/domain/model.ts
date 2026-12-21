import { z } from "zod";

const usdPerMillionTokens = z.number().min(0);

/**
 * One model with its list prices. `source` and `checkedOn` are required so that
 * no price can enter the catalogue without a page to verify it against.
 */
export const modelSchema = z.object({
  id: z.string().min(1),
  provider: z.string().min(1),
  name: z.string().min(1),
  size: z.enum(["flagship", "mid", "small"]),
  inputPrice: usdPerMillionTokens,
  outputPrice: usdPerMillionTokens,
  source: z.url({ protocol: /^https$/ }),
  checkedOn: z.iso.date(),
});

export type Model = z.infer<typeof modelSchema>;
