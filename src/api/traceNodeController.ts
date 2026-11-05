// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /traceNode/add */
export async function addNode(body: API.TraceNodeAddRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/traceNode/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceNode/list */
export async function listNodes(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseListTraceNodeVO>('/traceNode/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
