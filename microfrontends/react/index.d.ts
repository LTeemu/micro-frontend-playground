declare const module: any;
export default module;

// Custom elements
declare namespace JSX {
  interface IntrinsicElements {
    'metrics-gauge': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
  }
}
