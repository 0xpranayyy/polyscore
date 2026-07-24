import { deprecatedAlias } from "@/lib/api";
import { GET as v1GET } from "../../../v1/wallet/[address]/history/route";

export const GET = deprecatedAlias(v1GET, "/api/v1/wallet/[address]/history");
