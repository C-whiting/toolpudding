import { Component } from 'react'

export default class ToolBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <section className="intro" role="alert"><h1>{this.props.title}</h1><p>The tool could not load. Check your connection and try again.</p><a className="primary" href={this.props.path}>Reload tool</a></section>
    return this.props.children
  }
}
