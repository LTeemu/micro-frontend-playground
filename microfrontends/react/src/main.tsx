import React from 'react'
import * as ReactDOMClient from 'react-dom/client'
import r2wc from 'react-to-webcomponent'
import ReactWidget from './components/ReactWidget'

const WebReactWidget = r2wc(ReactWidget, React, ReactDOMClient)

customElements.define('react-widget', WebReactWidget)
