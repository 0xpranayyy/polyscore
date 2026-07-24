import { deprecatedAlias } from "@/lib/api";
import { GET as v1GET } from "../v1/leaderboard/route";

export const GET = deprecatedAlias(v1GET, "/api/v1/leaderboard");
