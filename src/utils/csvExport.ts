/**
 * 商家控制台的 CSV 导出。只导出当前页已加载的行，避免提示与实际条数不符。
 */

function cell(value: unknown) {
  const text = value === undefined || value === null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

/**
 * 把表头和数据行拼成 CSV 并触发下载。文件名带 .csv 后缀。
 *
 * @param filename 文件名，不带后缀
 * @param header 表头
 * @param rows 数据行
 */
export function downloadCsv(filename: string, header: string[], rows: unknown[][]) {
  const lines = [header.map(cell).join(','), ...rows.map((row) => row.map(cell).join(','))]
  const blob = new Blob([`\ufeff${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
