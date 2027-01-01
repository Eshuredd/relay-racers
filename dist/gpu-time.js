// One asynchronous query at a time. Never wait for a result on the draw path.
export function gpuTimer(gl) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  if (!ext) return null
  let query, active = false, pending = false, skip = 0
  return {
    begin() {
      if (skip > 0) { skip--; return }
      let ms
      if (pending) {
        const ready = gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)
        if (gl.getParameter(ext.GPU_DISJOINT_EXT)) {
          gl.deleteQuery(query)
          query = null
        } else if (!ready) return
        else ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
        pending = false
      }
      query ??= gl.createQuery()
      if (query) {
        gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
        active = true
      }
      return ms
    },
    end() {
      if (!active) return
      gl.endQuery(ext.TIME_ELAPSED_EXT)
      active = false
      pending = true
      skip = 3
    },
    dispose() {
      if (query) gl.deleteQuery(query)
    }
  }
}
