import { SystemCenter } from './components/SystemCenter';

if (!customElements.get('system-center')) {
    customElements.define('system-center', SystemCenter);
}
