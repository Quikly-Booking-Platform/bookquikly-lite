import { useEffect, useState, type ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faAlignCenter,
  faAlignJustify,
  faAlignLeft,
  faAlignRight,
  faBold,
  faCode,
  faItalic,
  faLink,
  faList,
  faListOl,
  faQuoteLeft,
  faRotateLeft,
  faRotateRight,
  faTable,
  faTextSlash,
  faUnderline,
} from '@fortawesome/free-solid-svg-icons'
import { useSlate, useSlateSelection } from 'slate-react'
import {
  clearStyles,
  getActiveLinkUrl,
  insertTable,
  isAlignActive,
  isBlockActive,
  isLinkActive,
  isMarkActive,
  toggleAlign,
  toggleBlock,
  toggleMark,
  unwrapLink,
  wrapLink,
} from './commands'

function ToolbarButton({
  onClick,
  active,
  children,
  title,
}: {
  onClick: () => void
  active: boolean
  children: ReactNode
  title: string
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(event) => {
        event.preventDefault()
        onClick()
      }}
      className={`inline-flex h-8 w-8 items-center justify-center rounded border transition-colors ${
        active
          ? 'border-gray-400 bg-gray-200 text-gray-900'
          : 'border-transparent text-gray-600 hover:border-gray-200 hover:bg-white hover:text-gray-900'
      }`}
    >
      {children}
    </button>
  )
}

export default function Toolbar() {
  const editor = useSlate()
  useSlateSelection()
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  useEffect(() => {
    if (linkOpen) {
      setLinkUrl(getActiveLinkUrl(editor))
    }
  }, [editor, linkOpen])

  return (
    <div className="border-b border-gray-200 bg-gray-50">
      <div className="flex flex-wrap items-center gap-0.5 p-2">
        <ToolbarButton onClick={() => editor.undo()} active={false} title="Undo">
          <FontAwesomeIcon icon={faRotateLeft} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.redo()} active={false} title="Redo">
          <FontAwesomeIcon icon={faRotateRight} className="h-3.5 w-3.5" />
        </ToolbarButton>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <ToolbarButton
          onClick={() => toggleMark(editor, 'bold')}
          active={isMarkActive(editor, 'bold')}
          title="Bold"
        >
          <FontAwesomeIcon icon={faBold} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleMark(editor, 'italic')}
          active={isMarkActive(editor, 'italic')}
          title="Italic"
        >
          <FontAwesomeIcon icon={faItalic} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleMark(editor, 'underline')}
          active={isMarkActive(editor, 'underline')}
          title="Underline"
        >
          <FontAwesomeIcon icon={faUnderline} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleMark(editor, 'code')}
          active={isMarkActive(editor, 'code')}
          title="Code"
        >
          <FontAwesomeIcon icon={faCode} className="h-3.5 w-3.5" />
        </ToolbarButton>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <ToolbarButton
          onClick={() => toggleBlock(editor, 'heading-one')}
          active={isBlockActive(editor, 'heading-one')}
          title="Heading 1"
        >
          <span className="text-xs font-semibold">H1</span>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleBlock(editor, 'heading-two')}
          active={isBlockActive(editor, 'heading-two')}
          title="Heading 2"
        >
          <span className="text-xs font-semibold">H2</span>
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleBlock(editor, 'block-quote')}
          active={isBlockActive(editor, 'block-quote')}
          title="Quote"
        >
          <FontAwesomeIcon icon={faQuoteLeft} className="h-3.5 w-3.5" />
        </ToolbarButton>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <ToolbarButton
          onClick={() => toggleBlock(editor, 'numbered-list')}
          active={isBlockActive(editor, 'numbered-list')}
          title="Numbered list"
        >
          <FontAwesomeIcon icon={faListOl} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleBlock(editor, 'bulleted-list')}
          active={isBlockActive(editor, 'bulleted-list')}
          title="Bulleted list"
        >
          <FontAwesomeIcon icon={faList} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => {
            setLinkUrl(getActiveLinkUrl(editor))
            setLinkOpen((open) => !open)
          }}
          active={isLinkActive(editor) || linkOpen}
          title="Link"
        >
          <FontAwesomeIcon icon={faLink} className="h-3.5 w-3.5" />
        </ToolbarButton>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <ToolbarButton
          onClick={() => toggleAlign(editor, 'left')}
          active={isAlignActive(editor, 'left')}
          title="Align left"
        >
          <FontAwesomeIcon icon={faAlignLeft} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleAlign(editor, 'center')}
          active={isAlignActive(editor, 'center')}
          title="Align center"
        >
          <FontAwesomeIcon icon={faAlignCenter} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleAlign(editor, 'right')}
          active={isAlignActive(editor, 'right')}
          title="Align right"
        >
          <FontAwesomeIcon icon={faAlignRight} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => toggleAlign(editor, 'justify')}
          active={isAlignActive(editor, 'justify')}
          title="Justify"
        >
          <FontAwesomeIcon icon={faAlignJustify} className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton onClick={() => clearStyles(editor)} active={false} title="Clear styles">
          <FontAwesomeIcon icon={faTextSlash} className="h-3.5 w-3.5" />
        </ToolbarButton>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <ToolbarButton onClick={() => insertTable(editor)} active={false} title="Insert table">
          <FontAwesomeIcon icon={faTable} className="h-3.5 w-3.5" />
        </ToolbarButton>
      </div>

      {linkOpen ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 px-3 py-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://"
            aria-label="Link URL"
            className="h-8 min-w-[12rem] flex-1 rounded border border-gray-300 px-2 text-sm outline-none focus:border-gray-500"
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                wrapLink(editor, linkUrl)
                setLinkOpen(false)
              }
              if (event.key === 'Escape') {
                event.preventDefault()
                setLinkOpen(false)
              }
            }}
          />
          <button
            type="button"
            className="h-8 rounded border border-gray-300 bg-white px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
            onMouseDown={(event) => {
              event.preventDefault()
              wrapLink(editor, linkUrl)
              setLinkOpen(false)
            }}
          >
            Apply
          </button>
          {isLinkActive(editor) ? (
            <button
              type="button"
              className="h-8 rounded border border-gray-200 px-3 text-sm text-gray-600 hover:bg-gray-50"
              onMouseDown={(event) => {
                event.preventDefault()
                unwrapLink(editor)
                setLinkOpen(false)
              }}
            >
              Remove
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
