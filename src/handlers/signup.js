import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../db/dynamo.js";
import bcrypt from "bcryptjs";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*", // اجازه به همه origin‌ها
  "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};

export const handler = async (event) => {
  // پاسخ به درخواست OPTIONS برای CORS
  if (event.requestContext?.http?.method === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const { name, password } = body;

    if (!name || !password) {
      return {
        statusCode: 422,
        headers,
        body: JSON.stringify({ error: "اسم و پسورد یادت رفت 😅" }),
      };
    }

    const userId = name.toLowerCase();

    // چک کاربر موجود
    const existing = await ddb.send(
      new GetCommand({
        TableName: process.env.USERS_TABLE,
        Key: { userId },
      })
    );

    if (existing.Item) {
      return {
        statusCode: 409,
        headers,
        body: JSON.stringify({
          error: "بابا چندبار می‌خوای اکانت بسازی؟ 😄",
        }),
      };
    }

    // رمز هش شده
    const hash = bcrypt.hashSync(password, 8);

    const item = {
      userId,
      name,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };

    await ddb.send(
      new PutCommand({
        TableName: process.env.USERS_TABLE,
        Item: item,
      })
    );

    // موفقیت ✅
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        user: { userId, name },
      }),
    };
  } catch (err) {
    console.error("Signup error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "خطا در ثبت‌نام 😞" }),
    };
  }
};
