import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '../../../design/tokens/foundation.css'
import '../../../design/tokens/theme-boring.css'
import '@swanlab/ui/styles'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
