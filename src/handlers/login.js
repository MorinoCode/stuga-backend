import { GetCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "../db/dynamo.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
};

const JWT_SECRET = process.env.JWT_SECRET || "stuga_secret_key"; 

export const handler = async (event) => {
  // پاسخ به preflight برای CORS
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
        body: JSON.stringify({ error: "اسم و پسورد لازمه 😅" }),
      };
    }

    const userId = name.toLowerCase();

    // گرفتن کاربر از DynamoDB
    const out = await ddb.send(
      new GetCommand({
        TableName: process.env.USERS_TABLE,
        Key: { userId },
      })
    );

    const user = out.Item;
    if (!user) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: "کاربر پیدا نشد 😕" }),
      };
    }

    // بررسی رمز عبور
    const validPass = bcrypt.compareSync(password, user.passwordHash || "");
    if (!validPass) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: "رمز اشتباهه 😬" }),
      };
    }

    // ✅ ساخت JWT Token
    const token = jwt.sign(
      { userId: user.userId, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" } // اعتبار ۷ روز
    );

    // برگردوندن اطلاعات کاربر + توکن
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        user: { userId: user.userId, name: user.name },
        token,
      }),
    };
  } catch (err) {
    console.error("Login error:", err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "خطا در ورود 😞" }),
    };
  }
};
