import { defineCustomElement } from 'vue'
import VueWidget from './components/VueWidget.ce.vue'

const WebVueWidget = defineCustomElement(VueWidget)

customElements.define('vue-widget', WebVueWidget)
