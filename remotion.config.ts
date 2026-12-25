import { Config } from "@remotion/cli/config";
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as any) || "angle");
Config.setConcurrency(1);
