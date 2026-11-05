// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /traceScan/list/page/vo */
export async function listScanByPage(body: API.PageRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponsePageResultTraceScanLogVO>('/traceScan/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
