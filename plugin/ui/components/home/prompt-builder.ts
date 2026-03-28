import type { SelectedFeature } from './tool-selector'
import type { Feature } from '../../store/featureStore'

/**
 * 组装提示词
 * @param feature 功能配置
 * @param selectedFeature 选中的功能和选项
 * @param userInput 用户输入文本
 * @param nodeData 节点数据
 * @param htmlCode 节点的 HTML 代码（可选）
 * @returns 组装后的提示词
 */
export function buildPrompt(
  feature: Feature | null,
  selectedFeature: SelectedFeature | null,
  userInput: string,
  nodeData: {
    name: string | null
    screenshot: string | null
    structuredData: any | null
    id: string | null
  },
  htmlCode?: string | null
): string {
  let prompt = ''

  // 如果有选中的功能，添加功能提示词
  if (feature && selectedFeature) {
    prompt += feature.prompt

    let optionPrompt = ''
    // 如果有选中的选项，添加选项描述
    if (feature.options && selectedFeature.selectedOptionIds.length > 0) {
      const selectedOptions = feature.options.filter(
        opt => selectedFeature.selectedOptionIds.indexOf(opt.id) !== -1
      )

      if (selectedOptions.length > 0) {
        optionPrompt += '\n\n选中的选项：\n'
        selectedOptions.forEach(option => {
          optionPrompt += `- ${option.name}${option.description ? `: ${option.description}` : ''}\n`
        })
      }
    }

    // 将 {options} 替换为 optionPrompt
    prompt = prompt.replace('{options}', optionPrompt)
  }

  // 如果有 HTML 代码，添加到提示词中
  if (htmlCode && htmlCode.trim()) {
    prompt = prompt.replace('{htmlFragment}', htmlCode)
  }

  // 添加用户输入
  if (userInput.trim()) {
    prompt += `
    ## 用户附加需求
    ${userInput.trim()}
    `
  }

  return prompt.trim()
}
