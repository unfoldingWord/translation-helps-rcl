/** @jest-environment jsdom */
import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import useTsvItems from '../useTsvItems'
import useTsvMerger from '../useTsvMerger'

const row = (Reference, ID, Note) => ({ Reference, ID, Note })
let container
let loaded
let merger
let savedFile
const setContent = file => {
  savedFile = file
}

function Harness({ content }) {
  loaded = useTsvItems({
    content, fetchMarkdown: false, projectId: 'tit', chapter: 1, verse: 1,
  })
  merger = useTsvMerger({
    itemIndex: 0, setContent, chapter: 1, verse: 1, tsvs: loaded.tsvs,
  })
  return null
}

const load = content => act(async () => {
  ReactDOM.render(<Harness content={content} />, container)
})
const edit = (newItem, itemIndex) => {
  act(() => merger.onTsvEdit(newItem, itemIndex))
  return savedFile.split('\n').slice(1).map(line => line.split('\t'))
}

describe('useTsvItems with rows that cover several verses', () => {
  beforeEach(() => {
    container = document.createElement('div')
    savedFile = null
  })
  afterEach(() => ReactDOM.unmountComponentAtNode(container))

  it.each([['the same ID', 'ab12'], ['no ID', '']])('keeps both rows with the same verses and %s when saving', async (_, id) => {
    const content = [row('1:1', 'aaaa', 'one'), row('1:1-2', id, 'two'), row('1:1-2', id, 'three')]

    await load(content.map(item => ({ ...item })))
    // editing another row
    expect(edit({ Note: 'changed' }, 0)).toEqual([['1:1', 'aaaa', 'changed'], ['1:1-2', id, 'two'], ['1:1-2', id, 'three']])
    // editing one of them doesn't change the other
    expect(edit({ Note: 'new' }, 1)).toEqual([['1:1', 'aaaa', 'changed'], ['1:1-2', id, 'new'], ['1:1-2', id, 'three']])
  })

  it('still saves a row that covers several verses once, with its edits in every verse', async () => {
    await load([row('1:1', 'aaaa', 'one'), row('1:1-3', 'ab12', 'two'), row('1:4;1:6', 'ab12', 'three')])
    expect(edit({ Note: 'new' }, 1)).toEqual([['1:1', 'aaaa', 'one'], ['1:1-3', 'ab12', 'new'], ['1:4;1:6', 'ab12', 'three']])
  })
})
