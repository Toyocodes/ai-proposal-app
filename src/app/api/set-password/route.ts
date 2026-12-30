import { apiRoute } from "@/lib/api/apiRoute";
import { readBody } from "@/lib/api/readBody";
import { setPassword, setPasswordSchema } from "@/lib/team/setPassword";

export const POST = apiRoute({ doing: "save your password", isPublic: true }, async (request) => {
  return Response.json({ home: await setPassword(await readBody(request, setPasswordSchema)) });
});
