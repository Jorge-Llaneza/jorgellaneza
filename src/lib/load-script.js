const loading = {};

/** Loads a classic script from another site, once. */
export function loadScript(src) {
  return (loading[src] ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => { delete loading[src]; s.remove(); reject(new Error('Could not load ' + src)); };
    document.head.append(s);
  }));
}
