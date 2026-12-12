// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /merchant/add */
export async function addMerchant(body: API.Merchant, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/merchant/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /merchant/audit */
export async function auditMerchant(body: API.Merchant, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/merchant/audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /merchant/list/page/vo */
export async function listMerchantByPage(
  body: API.AdminQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultMerchantVO>('/merchant/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /merchant/my */
export async function getMyMerchant(options?: { [key: string]: any }) {
  return request<API.BaseResponseMerchantVO>('/merchant/my', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /merchant/open/profile/get */
export async function getFarmerProfile(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getFarmerProfileParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseFarmerProfileVO>('/merchant/open/profile/get', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /merchant/profile/update */
export async function updateProfile(body: API.Merchant, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/merchant/profile/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /merchant/shop/status */
export async function updateShopStatus(body: API.Merchant, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/merchant/shop/status', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /merchant/upload/license */
export async function uploadMerchantLicense(body: {}, options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/merchant/upload/license', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
