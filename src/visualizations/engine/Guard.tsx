import { Component, type ReactNode } from 'react'

/** One broken drawing must not take the page down. */
export class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  render() { return this.state.failed ? <p className="muted">This drawing could not be shown. The text around it covers the same idea.</p> : this.props.children }
}
