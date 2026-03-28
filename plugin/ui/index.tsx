import * as React from 'react'
import * as ReactDOM from 'react-dom/client'
import MainApp from './MainApp'
import './globals.css'

const container = document.getElementById('app')
console.log('container', container)
console.log('__MOUNTED__', (window as any).__MOUNTED__)
if (container && !(window as any).__MOUNTED__) {
  const root = ReactDOM.createRoot(container!)
  root.render(<MainApp />)
  ;(window as any).__MOUNTED__ = true
}
