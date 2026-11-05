// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 GET /stat/merchant/daily/export */
export async function exportDaily(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.exportDailyParams,
  options?: { [key: string]: any }
) {
  return request<any>('/stat/merchant/daily/export', {
    method: 'GET',
    params: {
      ...params,
      queryRequest: undefined,
      ...params['queryRequest'],
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /stat/merchant/daily/list/page/vo */
export async function listDaily(
  body: API.MerchantStatQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultMerchantStatDayVO>('/stat/merchant/daily/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /stat/merchant/spec/list */
export async function listSpecAmount(
  body: API.MerchantStatQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListMerchantStatSpecVO>('/stat/merchant/spec/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /stat/merchant/summary */
export async function summary(
  body: API.MerchantStatQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseMerchantStatSummaryVO>('/stat/merchant/summary', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
