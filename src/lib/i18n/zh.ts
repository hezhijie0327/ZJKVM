// 简体中文词库：由 ./zh/<domain>.ts 领域模块聚合，与 en.ts 的 TKey 一一对应，缺 key / 拼错 key 编译报错。
// EN（en.ts 聚合 ./en/<domain>.ts）是基准，新增 key 时同步加到对应的 zh/<domain>.ts。

import type { TKey } from "@/lib/i18n/en";
import { zhCommon } from "@/lib/i18n/zh/common";
import { zhConnection } from "@/lib/i18n/zh/connection";
import { zhDemo } from "@/lib/i18n/zh/demo";
import { zhInput } from "@/lib/i18n/zh/input";
import { zhStage } from "@/lib/i18n/zh/stage";

export const ZH: Record<TKey, string> = {
  ...zhCommon,
  ...zhConnection,
  ...zhStage,
  ...zhInput,
  ...zhDemo,
};
