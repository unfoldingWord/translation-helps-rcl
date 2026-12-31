/** @jest-environment jsdom */
import React from 'react'
import ReactDOM from 'react-dom'
import { act } from 'react-dom/test-utils'
import Card from '../Card'
import { ValidationProblemsPopup } from '../../ValidationWarning'

let root

const show = element => act(() => {
  ReactDOM.render(element, root)
})
const showCard = props => show(
  <Card id='c' title='Title' headers={[]} filters={[]} editable onMinimize={() => {}} {...props}><p>text</p></Card>
)
const click = element => act(() => {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
})
const byLabel = label => document.querySelector(`button[aria-label="${label}"]`)

beforeEach(() => {
  Element.prototype.scrollTo = () => {} // not in jsdom
  root = document.body.appendChild(document.createElement('div'))
})

afterEach(() => {
  ReactDOM.unmountComponentAtNode(root)
  document.body.innerHTML = ''
})

describe('Card', () => {
  it('keeps the close action alongside a custom toolbar', () => {
    const onClose = jest.fn()
    const onAction = jest.fn()
    const onRenderToolbar = ({ items }) => [
      ...items,
      <button key='custom' aria-label='Custom' onClick={onAction} />,
    ]
    showCard({ closeable: true, onClose, onRenderToolbar })

    expect(byLabel('Minimize')).toBeTruthy()
    expect(document.querySelector('#c_card_menu')).toBeNull()
    click(byLabel('Custom'))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
    expect(byLabel('Close')).toBe(document.querySelector('#settings_card_close'))
    click(byLabel('Close'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps closeable cards without a custom toolbar close-only', () => {
    showCard({ closeable: true, labels: { close: 'Fermer' } })
    expect(byLabel('Fermer')).toBe(document.querySelector('#settings_card_close'))
    expect(byLabel('Fermer').tabIndex).toBe(0)
    expect(byLabel('Minimize')).toBeNull()
    expect(document.querySelector('#c_card_menu')).toBeNull()
  })

  it('shows the warning only when alert is set', () => {
    showCard()
    expect(document.querySelector('#alert_button_c')).toBeNull()

    const onAlertClick = jest.fn()
    showCard({ alert: true, alertTitle: '2 problems', onAlertClick })
    expect(document.querySelector('#alert_button_c svg').getAttribute('color')).toEqual('#FBC02D')
    click(byLabel('2 problems'))
    expect(onAlertClick).toHaveBeenCalledTimes(1)
  })

  it('shows the title in a light tooltip on hover', () => {
    jest.useFakeTimers()
    showCard({ alert: true, alertTitle: '2 problems' })
    act(() => {
      byLabel('2 problems').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
      jest.advanceTimersByTime(1000)
    })
    jest.useRealTimers()
    const tooltip = document.querySelector('.MuiTooltip-tooltip')
    expect(tooltip.textContent).toEqual('2 problems')
    expect(getComputedStyle(tooltip).backgroundColor).toMatch(/^(#fff|rgb\(255, 255, 255\))$/)
  })

  it('uses English button text unless labels are given', () => {
    showCard({ markdownView: true })
    expect(['Minimize', 'Preview', 'Save'].map(label => !!byLabel(label))).toEqual([true, true, true])

    showCard({ saved: true, labels: { saved: 'Guardado', minimize: undefined } })
    expect(byLabel('Guardado')).toBeTruthy()
    expect(byLabel('Markdown')).toBeTruthy()
  })
})

describe('ValidationProblemsPopup', () => {
  it('lists the problems and reports the one clicked', () => {
    const problems = [{ reference: 'Note 1', message: 'Bad quote' }, { reference: 'Note 2', message: 'Empty', current: true }]
    const onProblemClick = jest.fn()
    show(<ValidationProblemsPopup open title='Problems' closeLabel='Close' onClose={() => {}} problems={problems} onProblemClick={onProblemClick} />)
    expect(document.querySelectorAll('li').length).toEqual(2)
    expect(document.querySelector('.Mui-selected').textContent).toEqual('EmptyNote 2')
    click(document.querySelector('.Mui-selected'))
    expect(onProblemClick).toHaveBeenCalledWith(problems[1])
    expect(document.querySelector('#validation_problems_action')).toBeNull()
  })

  it('can have a description and an action', () => {
    const onAction = jest.fn()
    const onClose = jest.fn()
    show(<ValidationProblemsPopup open title='Problems' description='Why' closeLabel='Cancel' onClose={onClose} actionLabel='Continue' onAction={onAction} />)
    expect(document.querySelector('#validation_problems_description').textContent).toEqual('Why')
    click(document.querySelector('#validation_problems_action'))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })
})
