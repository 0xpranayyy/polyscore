import { deprecatedAlias } from "@/lib/api";
import { GET as v1GET, DELETE as v1DELETE } from "../../v1/keys/manage/route";

export const GET = deprecatedAlias(v1GET, "/api/v1/keys/manage");
export const DELETE = deprecatedAlias(v1DELETE, "/api/v1/keys/manage");
