// SPDX-License-Identifier: Apache-2.0
import raw from "../config/framework.json";
import type { Framework } from "@/engine";

/** The built-in GPF-SB framework (config/framework.json), bundled into the app. */
export const defaultConfig = raw as unknown as Framework;
