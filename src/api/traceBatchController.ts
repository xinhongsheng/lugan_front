// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /traceBatch/add */
export async function addBatch(body: API.TraceBatchAddRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/traceBatch/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/audit */
export async function auditBatch(body: API.TraceBatch, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceBatch/audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/list/page/vo */
export async function listBatchByPage(body: API.PageRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponsePageResultTraceBatch>('/traceBatch/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/my/add */
export async function addMyBatch(body: API.TraceBatchAddRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/traceBatch/my/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/my/code/add */
export async function addMyCodes(body: API.TraceCodeAddRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/traceBatch/my/code/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/my/detail */
export async function getMyBatchDetail(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseMerchantBatchDetailVO>('/traceBatch/my/detail', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/my/list/page/vo */
export async function listMyBatch(body: API.PageRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponsePageResultTraceBatch>('/traceBatch/my/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/my/node/add */
export async function appendMyNodes(
  body: API.MerchantTraceNodeRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseInteger>('/traceBatch/my/node/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /traceBatch/submit */
export async function submitBatch(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/traceBatch/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
