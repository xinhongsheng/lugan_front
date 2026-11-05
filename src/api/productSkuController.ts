// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /productSku/my/list */
export async function listMySkus(options?: { [key: string]: any }) {
  return request<API.BaseResponseListMerchantSkuVO>('/productSku/my/list', {
    method: 'POST',
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /productSku/stock/batch */
export async function updateStockBatch(
  body: API.ProductStockBatchRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/productSku/stock/batch', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /productSku/stock/safety */
export async function updateSafetyStock(
  body: API.ProductSafetyStockRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/productSku/stock/safety', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /productSku/stock/update */
export async function updateStock(
  body: API.ProductStockUpdateRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/productSku/stock/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
