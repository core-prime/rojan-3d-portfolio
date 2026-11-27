import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(e) { return { error: e }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ position:'fixed', inset:0, background:'#0d1117', color:'#00ff88', fontFamily:'monospace', padding:'2rem', display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div style={{ fontSize:'1.1rem', fontWeight:700 }}>⚠ RUNTIME ERROR</div>
          <pre style={{ fontSize:'0.75rem', color:'#f87171', whiteSpace:'pre-wrap' }}>{this.state.error.message}</pre>
          <pre style={{ fontSize:'0.65rem', color:'#6b7280', whiteSpace:'pre-wrap' }}>{this.state.error.stack}</pre>
          <button onClick={() => window.location.reload()} style={{ background:'#00ff88', border:'none', padding:'0.5rem 1.5rem', cursor:'pointer', fontWeight:700, width:'fit-content' }}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
