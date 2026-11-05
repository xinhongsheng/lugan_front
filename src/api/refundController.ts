// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /refund/admin/list/page/vo */
export async function listRefundOrderVoByPage(
  body: API.RefundOrderQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultRefundOrderVO>('/refund/admin/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /refund/audit */
export async function auditRefund(body: API.RefundAuditRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/refund/audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /refund/handle */
export async function handleRefund(body: API.RefundAuditRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/refund/handle', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /refund/merchant/list/page/vo */
export async function listMerchantRefund(
  body: API.RefundOrderQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultRefundOrderVO>('/refund/merchant/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /refund/merchant/pending/count */
export async function countMerchantPendingRefund(options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/refund/merchant/pending/count', {
    method: 'POST',
    ...(options || {}),
  })
}
