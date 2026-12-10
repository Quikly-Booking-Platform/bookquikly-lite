import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Transforms } from 'slate'
import type { Descendant } from 'slate'
import { Editable, ReactEditor, Slate } from 'slate-react'
import { toggleMark } from './commands'
import { htmlToSlate, slateToHtml } from './html'
import { renderElement, renderLeaf } from './render'
import Toolbar from './Toolbar'
import { createEmptyValue, type CustomElement } from './types'
import { createRichTextEditor, selectEndIfNeeded } from './withPlugins'

export interface RichTextEditorHandle {
  insertText: (text: string) => void
  insertHtml: (html: string) => void
  focus: () => void
}

export interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
  showToolbar?: boolean
  disabled?: boolean
  className?: string
}

const RichTextEditor = forwardRef<RichTextEditorHandle, RichTextEditorProps>(
  function RichTextEditor(
    {
      value,
      onChange,
      placeholder = 'Enter your text...',
      minHeight = 200,
      showToolbar = true,
      disabled = false,
      className,
    },
    ref
  ) {
    const [editor] = useState(() => createRichTextEditor())
    const [initialValue] = useState(() => createEmptyValue())
    const skipNextChange = useRef(true)
    const lastEmittedHtml = useRef<string | null>(null)
    const onChangeRef = useRef(onChange)
    onChangeRef.current = onChange

    const emitHtml = useCallback((html: string) => {
      if (html === lastEmittedHtml.current) {
        return
      }
      lastEmittedHtml.current = html
      onChangeRef.current(html)
    }, [])

    useEffect(() => {
      const nodes = htmlToSlate(value ?? '')
      editor.children = nodes
      editor.history = { undos: [], redos: [] }
      lastEmittedHtml.current = slateToHtml(nodes)
      skipNextChange.current = true
      editor.onChange()
      skipNextChange.current = false
    }, [editor])

    const emitCurrentHtml = useCallback(() => {
      skipNextChange.current = false
      emitHtml(slateToHtml(editor.children as CustomElement[]))
    }, [editor, emitHtml])

    const handleValueChange = useCallback(
      (nodes: Descendant[]) => {
        const html = slateToHtml(nodes as CustomElement[])
        if (skipNextChange.current) {
          skipNextChange.current = false
          lastEmittedHtml.current = html
          return
        }
        emitHtml(html)
      },
      [emitHtml]
    )

    const focusEditor = useCallback(() => {
      ReactEditor.focus(editor)
      selectEndIfNeeded(editor)
    }, [editor])

    const insertText = useCallback(
      (text: string) => {
        focusEditor()
        Transforms.insertText(editor, text)
      },
      [editor, focusEditor]
    )

    const insertHtml = useCallback(
      (html: string) => {
        focusEditor()
        const fragment = htmlToSlate(html)
        Transforms.insertFragment(editor, fragment)
      },
      [editor, focusEditor]
    )

    useImperativeHandle(
      ref,
      () => ({
        insertText,
        insertHtml,
        focus: focusEditor,
      }),
      [insertText, insertHtml, focusEditor]
    )

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent) => {
        if (!(event.metaKey || event.ctrlKey)) return
        const key = event.key.toLowerCase()
        if (key === 'b') {
          event.preventDefault()
          toggleMark(editor, 'bold')
        } else if (key === 'i') {
          event.preventDefault()
          toggleMark(editor, 'italic')
        } else if (key === 'u') {
          event.preventDefault()
          toggleMark(editor, 'underline')
        } else if (key === '`') {
          event.preventDefault()
          toggleMark(editor, 'code')
        }
      },
      [editor]
    )

    const editableMinHeight = minHeight - (showToolbar ? 60 : 0)

    return (
      <div
        className={`overflow-hidden rounded-md border border-gray-200 bg-white ${disabled ? 'pointer-events-none opacity-50' : ''} ${className || ''}`}
        dir="ltr"
        style={{ direction: 'ltr', writingMode: 'horizontal-tb' }}
      >
        <Slate
          editor={editor}
          initialValue={initialValue}
          onChange={handleValueChange}
          onValueChange={handleValueChange}
        >
          {showToolbar ? <Toolbar /> : null}
          <div
            className="relative"
            dir="ltr"
            style={{
              minHeight: editableMinHeight,
              direction: 'ltr',
              writingMode: 'horizontal-tb',
            }}
          >
            <Editable
              className="rich-text-email-content relative min-h-full resize-none p-3 text-sm leading-5 outline-none"
              style={{ minHeight: editableMinHeight }}
              placeholder={placeholder}
              readOnly={disabled}
              renderElement={renderElement}
              renderLeaf={renderLeaf}
              onKeyDown={handleKeyDown}
              onFocus={emitCurrentHtml}
              onBlur={emitCurrentHtml}
              aria-label={placeholder}
            />
          </div>
        </Slate>
      </div>
    )
  }
)

export default RichTextEditor
