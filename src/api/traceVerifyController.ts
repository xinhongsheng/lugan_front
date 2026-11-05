// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 GET /trace/verify */
export async function verifyByGet(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.verifyByGetParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseTraceVerifyVO>('/trace/verify', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /trace/verify */
export async function verifyByPost(body: API.TraceVerifyRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseTraceVerifyVO>('/trace/verify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
