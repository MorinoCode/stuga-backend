import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../db/dynamo.js";

export const handler = async (event) => {
  try {
    const result = await ddb.send(
      new ScanCommand({
        TableName: process.env.EXPENSES_TABLE,
      })
    );

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify(result.Items || []),
    };
  } catch (err) {
    console.error("Error scanning expenses:", err);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Failed to load expenses" }),
    };
  }
};
