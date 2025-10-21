import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../db/dynamo.js";
import { ok, bad } from "../utils/response.js";
import { randomUUID } from "crypto";

export const handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    if (!body.userId || !body.amount) return bad("Missing fields", 422);

    const expenseId = randomUUID();
    const item = {
      expenseId,
      userId: body.userId,
      amount: Number(body.amount),
      note: body.note || "",
      createdAt: new Date().toISOString(),
    };

    await ddb.send(
      new PutCommand({
        TableName: process.env.EXPENSES_TABLE,
        Item: item,
      })
    );

    return ok(item);
  } catch (err) {
    console.error("❌ Error saving expense:", err);
    return bad("Failed to save expense", 500);
  }
};
