import { PutCommand } from "@aws-sdk/lib-dynamodb"
import { ddb } from "../db/dynamo.js"
import { ok, bad } from "../utils/response.js"
import { v4 as uuid } from 'uuid'

export const handler = async (event) => {
  try{
    const body = JSON.parse(event.body||'{}')
    if(!body.userId || !body.text) return bad('userId and text required', 422)
    const item = {
      noteId: uuid(),
      userId: body.userId,
      text: body.text,
      createdAt: new Date().toISOString()
    }
    await ddb.send(new PutCommand({ TableName: process.env.NOTES_TABLE, Item: item }))
    return ok(item)
  }catch(e){
    return bad('failed to add note', 500)
  }
}
