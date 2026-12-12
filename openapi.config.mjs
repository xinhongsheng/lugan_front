import { generateService } from '@umijs/openapi'

// 后端默认跑 8089，契约文档写 9090。生成前可用 OPENAPI_SCHEMA_PATH 覆盖，避免改脚本。
const schemaPath = process.env.OPENAPI_SCHEMA_PATH || 'http://localhost:9090/api/v3/api-docs'

generateService({
  requestLibPath: "import request from '@/request'",
  schemaPath,
  serversPath: './src',
})
