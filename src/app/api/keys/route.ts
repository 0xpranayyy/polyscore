import { deprecatedAlias } from "@/lib/api";
import { POST as v1POST } from "../v1/keys/route";

export const POST = deprecatedAlias(v1POST, "/api/v1/keys");
