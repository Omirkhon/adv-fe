let pending;
export function loadMapGL() {
  if (window.mapgl) return Promise.resolve(window.mapgl);
  if (pending) return pending;
  pending = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://mapgl.2gis.com/api/js/v1';
    script.async = true;
    const timer = setTimeout(() => finish(new Error('MapGL timeout')), 20000);
    function finish(error) {
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      if (error) { script.remove(); reject(error); }
      else resolve(window.mapgl);
    }
    script.onload = () => finish(window.mapgl ? null : new Error('MapGL unavailable'));
    script.onerror = () => finish(new Error('MapGL load failed'));
    document.head.append(script);
  }).catch(error => { pending = undefined; throw error; });
  return pending;
}
