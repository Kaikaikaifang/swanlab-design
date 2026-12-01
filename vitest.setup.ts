import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)

// LineChart observes its container in the browser. The unit fixture keeps the
// deterministic 400px fallback instead of emulating layout measurements.
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.assign(globalThis, {
  ResizeObserver: ResizeObserverMock,
  IS_REACT_ACT_ENVIRONMENT: true,
})
