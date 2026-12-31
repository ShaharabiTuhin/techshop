import { Component } from 'react';

// A crashing section must never blank the whole site: show a small
// fallback with a reload button and keep header/footer/navigation alive.
export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.error('Section error:', err); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="alert" role="alert" style={{ margin: '24px auto', maxWidth: 720 }}>
        <b>এই অংশটা লোড হতে সমস্যা হয়েছে।</b> বাকি site ঠিক আছে —{' '}
        <button className="btn primary" onClick={() => window.location.reload()}>আবার চেষ্টা করুন</button>
      </section>
    );
  }
}
