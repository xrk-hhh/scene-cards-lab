// TensorFlow's bundled Node adapter is not used in this browser-only application.
// Resolve its optional fetch import during Vite's dependency scan without Node shims.
export default (...args) => globalThis.fetch(...args);
