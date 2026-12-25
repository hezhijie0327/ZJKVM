// UI 文案基准词库（English）：由 ./en/<domain>.ts 领域模块聚合，TKey 来源于此。
// 新增 key = 加到对应的 ./en/<domain>.ts 与 ./zh/<domain>.ts。
// {name} 形式的占位符由 t(key, vars) 替换。

import { enCommon } from "@/lib/i18n/en/common";
import { enConnection } from "@/lib/i18n/en/connection";
import { enDemo } from "@/lib/i18n/en/demo";
import { enInput } from "@/lib/i18n/en/input";
import { enStage } from "@/lib/i18n/en/stage";

export const EN = {
  ...enCommon,
  ...enConnection,
  ...enStage,
  ...enInput,
  ...enDemo,
} as const;

export type TKey = keyof typeof EN;
