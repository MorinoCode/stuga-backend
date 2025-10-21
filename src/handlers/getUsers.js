import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../db/dynamo.js";

export const handler = async () => {
  try {
    const result = await ddb.send(
      new ScanCommand({
        TableName: process.env.USERS_TABLE,
        ProjectionExpression: "userId, #nm",
        ExpressionAttributeNames: {
          "#nm": "name",
        },
      })
    );

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,OPTIONS",
      },
      body: JSON.stringify(result.Items || []),
    };
  } catch (err) {
    console.error("Error fetching users:", err);
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: "Failed to load users" }),
    };
  }
};
