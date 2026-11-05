// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /traceCode/activate */
export async function activate(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceCode/activate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceCode/add */
export async function addCodes(body: API.TraceCodeAddRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/traceCode/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceCode/bind */
export async function bind(body: API.TraceBindRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceCode/bind', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /traceCode/export */
export async function exportUsingGet(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.exportUsingGETParams,
  options?: { [key: string]: any }
) {
  return request<any>('/traceCode/export', {
    method: 'GET',
    params: {
      // type has a default value: csv
      type: 'csv',
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceCode/list/page/vo */
export async function listCodeByPage(
  body: API.TraceCodeQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultTraceCodeVO>('/traceCode/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceCode/rehash */
export async function rehash(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceCode/rehash', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceCode/unbind */
export async function unbind(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceCode/unbind', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceCode/void */
export async function voidCode(body: API.TraceVoidRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceCode/void', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
