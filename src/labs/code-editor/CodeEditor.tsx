import { useEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { indentWithTab } from '@codemirror/commands'
import { cpp } from '@codemirror/lang-cpp'
import { HighlightStyle, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { Annotation, Compartment, EditorState, RangeSetBuilder, StateEffect, StateField, type Extension } from '@codemirror/state'
import { Decoration, EditorView, GutterMarker, gutter, keymap, type DecorationSet } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'
import { toast } from '@/components/ui/blocks'
import { opNames } from '../cpu-simulator/cpu'
import { abi, mnemonics } from '../riscv/riscv'
import { LONGEST } from '../persistence/files'
import s from './code.module.css'

/** Uses tokens, so code follows the theme, as in the lessons. */
const colours = HighlightStyle.define([
  { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--text-3)', fontStyle: 'italic' },
  { tag: [t.keyword, t.typeName, t.standard(t.typeName), t.controlKeyword, t.modifier, t.processingInstruction, t.meta], color: 'var(--violet)' },
  { tag: [t.function(t.variableName), t.definition(t.function(t.variableName)), t.labelName, t.className], color: 'var(--blue)' },
  { tag: [t.number, t.bool, t.atom, t.constant(t.variableName)], color: 'var(--amber)' },
  { tag: [t.string, t.character, t.special(t.string)], color: 'var(--mint)' },
  { tag: [t.operator, t.punctuation, t.bracket], color: 'var(--text-2)' },
])
const look = EditorView.theme({
  '&': { color: 'var(--text)', backgroundColor: 'transparent', fontSize: '0.86rem', height: '100%' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.65', overflow: 'auto' },
  '.cm-content': { caretColor: 'var(--violet)', padding: '10px 0' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--text-3)', border: 'none', paddingLeft: '4px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'color-mix(in srgb, var(--hover) 45%, transparent)' },
  '&.cm-focused': { outline: 'none' },
  '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--violet)', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'color-mix(in srgb, var(--violet) 30%, transparent) !important' },
  '.cm-tooltip': { backgroundColor: 'var(--raised)', border: '1px solid var(--line-strong)', borderRadius: '6px', color: 'var(--text)' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'color-mix(in srgb, var(--violet) 26%, transparent)', color: 'var(--text)' },
  '.cm-panels': { backgroundColor: 'var(--raised)', color: 'var(--text)' },
  '.cm-foldPlaceholder': { backgroundColor: 'var(--hover)', border: 'none', color: 'var(--text-2)' },
})

/** The assembly language of the teaching processor. */
const assembly = StreamLanguage.define<{ start: boolean }>({
  startState: () => ({ start: true }),
  token(stream, state) {
    if (stream.sol()) state.start = true
    if (stream.eatSpace()) return null
    if (stream.match(/^;.*/)) return 'comment'
    if (state.start && stream.match(/^[A-Za-z_]\w*\s*:/)) return 'labelName'
    if (stream.match(/^#?-?(0x[0-9a-f]+|0b[01]+|\d+)/i)) return 'number'
    const word = stream.match(/^[A-Za-z_]\w*/) as RegExpMatchArray | null
    if (word) { state.start = false; return opNames.includes(word[0].toUpperCase()) ? 'keyword' : /^r[0-3]$/i.test(word[0]) ? 'typeName' : 'labelName' }
    stream.next()
    return 'punctuation'
  },
  languageData: { commentTokens: { line: ';' } },
})

/** RISC-V assembly, as ordinary assemblers read it. */
const riscv = StreamLanguage.define<{ start: boolean }>({
  startState: () => ({ start: true }),
  token(stream, state) {
    if (stream.sol()) state.start = true
    if (stream.eatSpace()) return null
    if (stream.match(/^#.*/)) return 'comment'
    if (stream.match(/^"(\\.|[^"\\])*"?/) || stream.match(/^'\\?.'/)) return 'string'
    if (state.start && stream.match(/^[A-Za-z_.][\w.]*\s*:/)) return 'labelName'
    if (stream.match(/^-?(0x[0-9a-f]+|0b[01]+|\d+)/i)) return 'number'
    if (stream.match(/^\.\w+/)) { state.start = false; return 'meta' }
    const word = stream.match(/^[A-Za-z_]\w*/) as RegExpMatchArray | null
    if (word) { const first = state.start; state.start = false; return first ? (mnemonics.includes(word[0].toLowerCase()) ? 'keyword' : null) : abi.includes(word[0]) || /^(x\d+|fp)$/.test(word[0]) ? 'typeName' : 'labelName' }
    stream.next()
    return 'punctuation'
  },
  languageData: { commentTokens: { line: '#' } },
})

/** Marks text that the page put here. Reporting it back as typing would break the undo of the bench. */
const outside = Annotation.define<boolean>()
const setMarks = StateEffect.define<{ line?: number; fault?: number }>()
const lineMarks = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(old, tr) {
    for (const e of tr.effects) if (e.is(setMarks)) {
      const builder = new RangeSetBuilder<Decoration>()
      const lines = [[e.value.line, s.running], [e.value.fault, s.fault]].filter((x): x is [number, string] => typeof x[0] === 'number' && x[0] >= 1 && x[0] <= tr.state.doc.lines).sort((a, b) => a[0] - b[0])
      if (lines.length === 2 && lines[0][0] === lines[1][0]) lines.shift()
      for (const [n, name] of lines) { const at = tr.state.doc.line(n).from; builder.add(at, at, Decoration.line({ class: name })) }
      return builder.finish()
    }
    return old.map(tr.changes)
  },
  provide: (f) => EditorView.decorations.from(f),
})
class Dot extends GutterMarker { override toDOM() { const el = document.createElement('span'); el.className = s.dot; el.textContent = '●'; return el } }
const dot = new Dot()

export interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language: 'arduino' | 'assembly' | 'riscv'
  label: string
  /** Line that runs now, counted from 1. */
  line?: number
  fault?: number
  /** Lines where the program should pause. */
  stops?: number[]
  onStop?: (line: number) => void
}

/** A small editor with line numbers, colours and pause points. What is typed here is only ever read by the lab’s own compilers. */
export default function CodeEditor({ value, onChange, language, label, line, fault, stops, onStop }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView>(null)
  const latest = useRef({ onChange, onStop, stops })
  latest.current = { onChange, onStop, stops }
  const gutters = useRef(new Compartment())
  const stopGutter = (): Extension => !onStop ? [] : gutter({
    class: s.stops,
    lineMarker: (v, block) => (latest.current.stops?.includes(v.state.doc.lineAt(block.from).number) ? dot : null),
    lineMarkerChange: () => true,
    renderEmptyElements: true,
    initialSpacer: () => dot,
    domEventHandlers: { mousedown: (v, block) => { latest.current.onStop?.(v.state.doc.lineAt(block.from).number); return true } },
  })

  useEffect(() => {
    const made = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          gutters.current.of(stopGutter()), basicSetup, keymap.of([indentWithTab, { key: 'F9', run: (v) => { latest.current.onStop?.(v.state.doc.lineAt(v.state.selection.main.head).number); return !!latest.current.onStop } }]), language === 'arduino' ? cpp() : language === 'riscv' ? riscv : assembly, syntaxHighlighting(colours), look, lineMarks,
          EditorState.tabSize.of(2), EditorView.contentAttributes.of({ 'aria-label': label, tabindex: '0', spellcheck: 'false', autocapitalize: 'off' }),
          EditorState.changeFilter.of((tr) => {
            const fits = tr.annotation(outside) || tr.newDoc.length <= LONGEST || tr.newDoc.length <= tr.startState.doc.length
            if (!fits) toast(`A program here can have up to ${LONGEST.toLocaleString('en-GB')} characters.`)
            return !!fits
          }),
          EditorView.updateListener.of((u) => { if (u.transactions.some((tr) => tr.docChanged && !tr.annotation(outside))) latest.current.onChange(u.state.doc.toString()) }),
        ],
      }),
    })
    view.current = made
    return () => made.destroy()
  }, [language, label])

  // Text that came from outside, such as an example or a reset.
  useEffect(() => { const v = view.current!; if (v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value }, annotations: outside.of(true) }) }, [value])
  useEffect(() => {
    const v = view.current!
    v.dispatch({ effects: setMarks.of({ line, fault }) })
    const at = fault ?? line
    if (at && at <= v.state.doc.lines) {
      // Scrolls inside the editor only, and leaves the page where it is.
      const block = v.lineBlockAt(v.state.doc.line(at).from), top = v.scrollDOM.scrollTop, height = v.scrollDOM.clientHeight
      if (block.top < top || block.bottom > top + height) v.scrollDOM.scrollTop = block.top - height / 3
    }
  }, [line, fault, value])
  useEffect(() => view.current!.dispatch({ effects: gutters.current.reconfigure(stopGutter()) }), [stops?.join()])

  return <div ref={host} className={s.editor} />
}
