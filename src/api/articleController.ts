// @ts-ignore
/* eslint-disable */
import request from '@/request'

/** 此处后端没有提供注释 POST /article/add */
export async function addArticle(body: API.Article, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/article/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /article/audit */
export async function auditArticle(body: API.Article, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/article/audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /article/delete */
export async function deleteArticle(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/article/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /article/get/vo */
export async function getArticleVoById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getArticleVOByIdParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseArticleDetailVO>('/article/get/vo', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /article/list/page/vo */
export async function listArticleByPage(
  body: API.AdminQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultArticle>('/article/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 GET /article/my/get/vo */
export async function getMyArticleVoById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getMyArticleVOByIdParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseArticleDetailVO>('/article/my/get/vo', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /article/my/list/page/vo */
export async function listMyArticleVoByPage(
  body: API.ArticleQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultArticleVO>('/article/my/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /article/open/list/page/vo */
export async function listOpenArticleVoByPage(
  body: API.ArticleQueryRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePageResultArticleVO>('/article/open/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 此处后端没有提供注释 POST /article/update */
export async function updateArticle(body: API.Article, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/article/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
