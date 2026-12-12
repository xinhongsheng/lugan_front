// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /topic/add */
export async function addTopic(body: API.Topic, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/topic/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /topic/delete */
export async function deleteTopic(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/topic/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /topic/get/vo */
export async function getTopicVoById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getTopicVOByIdParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseTopicVO>('/topic/get/vo', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /topic/list/page/vo */
export async function listTopicByPage(
  body: API.AdminQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultTopicVO>('/topic/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /topic/open/list/page/vo */
export async function listOpenTopicVoByPage(
  body: API.PageRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultTopicVO>('/topic/open/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /topic/update */
export async function updateTopic(body: API.Topic, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/topic/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
