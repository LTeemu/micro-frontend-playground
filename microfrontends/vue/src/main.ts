import { defineCustomElement } from 'vue'
import VueWidget from './components/VueWidget.ce.vue'
import MetricsChart from './components/MetricsChart.ce.vue'

const WebVueWidget = defineCustomElement(VueWidget)
const WebMetricsChart = defineCustomElement(MetricsChart)

customElements.define('vue-widget', WebVueWidget)
customElements.define('metrics-chart', WebMetricsChart)
