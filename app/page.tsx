'use client'

import { useState, useCallback, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { Components } from 'react-markdown'

// 預設的示範 Markdown 內容
const DEFAULT_MARKDOWN = `# Markdown 即時預覽工具

## 功能介紹

這是一個支援 **GFM（GitHub Flavored Markdown）** 的即時預覽工具。

### 支援的語法

- **粗體文字**
- *斜體文字*
- ~~刪除線~~
- \`行內程式碼\`

### 程式碼區塊（語法高亮）

\`\`\`typescript
interface User {
  id: number
  name: string
  email: string
}

const greeting = (user: User): string => {
  return \`Hello, \${user.name}!\`
}
\`\`\`

### 表格

| 功能     | 支援狀態 |
| -------- | -------- |
| 標題     | ✅       |
| 粗體斜體 | ✅       |
| 清單     | ✅       |
| 程式碼   | ✅       |
| 表格     | ✅       |
| 圖片     | ✅       |

### 連結

[前往 GitHub](https://github.com)

> 這是一段引言文字，用來展示 blockquote 的樣式效果。

---

開始在左側輸入你的 Markdown 吧！
`

export default function Home() {
  // 編輯區的 Markdown 原始內容
  const [markdownText, setMarkdownText] = useState(DEFAULT_MARKDOWN)
  // 預覽區顯示的內容（debounce 後更新）
  const [previewText, setPreviewText] = useState(DEFAULT_MARKDOWN)
  // 編輯區是否折疊
  const [editorCollapsed, setEditorCollapsed] = useState(false)
  // debounce 計時器的參考
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // 隱藏的 file input 參考
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 處理編輯區輸入，debounce 300ms 後更新預覽
  const handleTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value
    setMarkdownText(newText)

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    debounceTimer.current = setTimeout(() => {
      setPreviewText(newText)
    }, 300)
  }, [])

  // 開啟本機 .md 檔案
  const handleOpenFile = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  // 讀取選取的檔案內容
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      setMarkdownText(content)
      setPreviewText(content)
    }
    reader.readAsText(file, 'UTF-8')

    // 清空 input 讓同一個檔案可再次選取
    e.target.value = ''
  }, [])

  // 自訂 react-markdown 的渲染元件（程式碼語法高亮）
  const markdownComponents: Components = {
    code({ className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '')
      const isBlock = match !== null

      if (isBlock) {
        return (
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        )
      }

      return (
        <code
          className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono text-pink-600 dark:text-pink-400"
          {...props}
        >
          {children}
        </code>
      )
    },
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* 頂部工具列 */}
      <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">
          Markdown 即時預覽工具
        </h1>
        <div className="flex items-center gap-3">
          {/* 折疊編輯區按鈕 */}
          <button
            onClick={() => setEditorCollapsed(prev => !prev)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {editorCollapsed
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              }
            </svg>
            {editorCollapsed ? '展開編輯區' : '收起編輯區'}
          </button>
          {/* 開啟檔案按鈕 */}
          <button
            onClick={handleOpenFile}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            開啟檔案
          </button>
          {/* 隱藏的 file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".md"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </header>

      {/* 主體：左右分割（小螢幕改為上下排列） */}
      <main className="flex flex-1 flex-col md:flex-row overflow-hidden">
        {/* 左側：編輯區（可折疊） */}
        <section className={`flex flex-col border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 min-h-0 transition-all duration-300 ${editorCollapsed ? 'hidden' : 'flex-1 md:w-1/2'}`}>
          <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Markdown 編輯區
            </span>
          </div>
          <textarea
            className="flex-1 w-full p-4 font-mono text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-900 resize-none outline-none leading-relaxed placeholder-gray-400"
            value={markdownText}
            onChange={handleTextChange}
            placeholder="在此輸入 Markdown..."
            spellCheck={false}
          />
        </section>

        {/* 右側：預覽區（折疊編輯區時佔滿全寬） */}
        <section className={`flex flex-col min-h-0 ${editorCollapsed ? 'flex-1 w-full' : 'flex-1 md:w-1/2'}`}>
          <div className="px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              即時預覽
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-white dark:bg-gray-900">
            {/* prose 提供良好的排版基礎 */}
            <article className="prose prose-gray dark:prose-invert max-w-none prose-code:before:content-none prose-code:after:content-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {previewText}
              </ReactMarkdown>
            </article>
          </div>
        </section>
      </main>
    </div>
  )
}
