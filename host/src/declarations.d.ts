import React from 'react';

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'react-widget': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
            'vue-widget': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
            'lit-widget': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
            'angular-widget': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
        }
    }
}
declare module '@mfe/react';
declare module '@mfe/vue';
declare module '@mfe/lit';
declare module '@mfe/angular';
