import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, USERS_TABLE, EXPENSES_TABLE } from "../db/dynamo.js";
import { ok, bad } from "../utils/response.js";
import { NOTES_TABLE } from "../db/dynamo.js";

export const handler = async () => {
  try {
    const out = await ddb.send(
      new ScanCommand({ TableName: process.env.NOTES_TABLE })
    );
    const items = (out.Items || []).sort((a, b) =>
      (b.createdAt || "").localeCompare(a.createdAt || "")
    );
    return ok(items);
  } catch (e) {
    return bad("failed to list notes", 500);
  }
};
