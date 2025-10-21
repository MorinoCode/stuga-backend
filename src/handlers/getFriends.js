import { ScanCommand } from '@aws-sdk/lib-dynamodb'
import { ddb, USERS_TABLE } from '../db/dynamo.js'
import { ok, bad } from '../utils/response.js'
export const handler = async ()=>{ try{ const out=await ddb.send(new ScanCommand({TableName:USERS_TABLE})); const items=(out.Items||[]).map(u=>({id:u.userId,name:u.name,avatarUrl:u.avatarUrl})); return ok(items) }catch(e){ return bad('failed to list friends',500) } }
