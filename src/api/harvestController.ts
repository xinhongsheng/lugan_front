// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /harvest/board */
export async function board(body: API.HarvestBoardQueryRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseHarvestBoardVO>('/harvest/board', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /harvest/my/board */
export async function myBoard(options?: { [key: string]: any }) {
  return request<API.BaseResponseHarvestStatVO>('/harvest/my/board', {
    method: 'POST',
    ...(options || {}),
  })
}
