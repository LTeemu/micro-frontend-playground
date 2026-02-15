import React from 'react'
import * as ReactDOMClient from 'react-dom/client'
import r2wc from 'react-to-webcomponent'
import ReactWidget from './components/ReactWidget'
import { MetricsGauge } from './components/MetricsGauge'

const WebReactWidget = r2wc(ReactWidget, React, ReactDOMClient)
const WebMetricsGauge = r2wc(MetricsGauge, React, ReactDOMClient)

customElements.define('react-widget', WebReactWidget)
customElements.define('metrics-gauge', WebMetricsGauge)
