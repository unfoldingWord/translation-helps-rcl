/** @jest-environment jsdom */
import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import useExtraContent from '../useExtraContent'
import { addGlQuotesTo, getGlAlignmentBibles, getGlAlignmentBiblesList } from '../../core'

jest.mock('../../core', () => ({
  addGlQuotesTo: jest.fn((chapter, verse, items, glBibles) =>
    items.map(item => ({ ...item, glQuote: glBibles[0].json.chapters[chapter][verse].text }))),
  getGlAlignmentBibles: jest.fn(() => Promise.resolve([])),
  getGlAlignmentBiblesList: jest.fn(() => Promise.resolve([])),
}))

const items = [{ ID: 'a1', OrigWords: 'Παῦλος', Occurrence: '1' }]
const book = text => ({ chapters: { 1: { 1: { text } } } })
let result
function Harness(props) {
  result = useExtraContent({
    resourceId: 'twl',
    viewMode: 'list',
    projectId: 'tit',
    chapter: 1,
    verse: 1,
    initialized: true,
    loading: false,
    error: false,
    items,
    reference: { projectId: 'tit', chapter: 1, verse: 1 },
    ...props,
  })
  return null
}

describe('useExtraContent with glBooks from the app', () => {
  let container
  const render = props => act(() => {
    ReactDOM.render(<Harness {...props} />, container)
  })
  beforeEach(() => {
    container = document.createElement('div')
    jest.clearAllMocks()
  })
  afterEach(() => ReactDOM.unmountComponentAtNode(container))

  it('uses the app\'s book and loads nothing itself', () => {
    render({ glBooks: [book('Paul')] })
    expect(result.processedItems[0].glQuote).toEqual('Paul')
    expect(getGlAlignmentBiblesList).not.toHaveBeenCalled()
    expect(getGlAlignmentBibles).not.toHaveBeenCalled()
  })

  it('has no GL quotes while the app is loading (null), then uses its book', () => {
    render({ glBooks: null })
    expect(result.processedItems).toEqual(null)
    expect(getGlAlignmentBiblesList).not.toHaveBeenCalled()
    render({ glBooks: [book('Paul')] })
    expect(result.processedItems[0].glQuote).toEqual('Paul')
  })

  it('updates when the app gives another book (e.g. an edit saved to the user branch)', () => {
    render({ glBooks: [book('Paul')] })
    render({ glBooks: [book('Paulus')] })
    expect(result.processedItems[0].glQuote).toEqual('Paulus')
  })

  it('without glBooks, loads the GL bibles itself as before', async () => {
    getGlAlignmentBiblesList.mockImplementation(() => Promise.resolve(['en_ult']))
    getGlAlignmentBibles.mockImplementation(() => Promise.resolve([{ json: book('loaded') }]))
    await act(async () => {
      ReactDOM.render(<Harness />, container)
      await new Promise(resolve => setTimeout(resolve, 50))
    })
    expect(getGlAlignmentBiblesList).toHaveBeenCalledTimes(1)
    expect(getGlAlignmentBibles).toHaveBeenCalledTimes(1)
    expect(result.processedItems[0].glQuote).toEqual('loaded')
  })
})
