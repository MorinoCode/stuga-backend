import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
export const ddb = DynamoDBDocumentClient.from(client);

// اگر بخوای جدول‌هات رو راحت‌تر استفاده کنی، می‌تونی این‌هارو اضافه کنی 👇
export const USERS_TABLE = process.env.USERS_TABLE;
export const EXPENSES_TABLE = process.env.EXPENSES_TABLE;
export const NOTES_TABLE = process.env.NOTES_TABLE;
