import 'zone.js';
import '@angular/compiler';
import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { AngularWidgetComponent } from './components/AngularWidgetComponent';

createApplication({
    providers: [],
}).then((app) => {
    const element = createCustomElement(AngularWidgetComponent, {
        injector: app.injector,
    });

    if (!customElements.get('angular-widget')) {
        customElements.define('angular-widget', element);
    }
});
