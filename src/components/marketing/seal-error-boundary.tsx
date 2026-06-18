"use client";

import { Component, type ReactNode } from "react";

/**
 * Tiny error boundary for the decorative 3D seal. If the model fails to load
 * (e.g. missing asset, WebGL unavailable), it renders the fallback instead of
 * letting the error reach the page.
 */
export class SealErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    // Decorative only — the fallback covers it; nothing to report.
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
