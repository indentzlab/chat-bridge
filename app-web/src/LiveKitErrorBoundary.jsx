import React from "react";

const LIVEKIT_UPDATE_PAGES_ERROR = "Element not part of the array";

class LiveKitErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    if (error?.message?.includes(LIVEKIT_UPDATE_PAGES_ERROR)) {
      return { hasError: true };
    }
    throw error;
  }

  componentDidCatch(error, errorInfo) {
    if (!error?.message?.includes(LIVEKIT_UPDATE_PAGES_ERROR)) {
      console.error("LiveKit error:", error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default LiveKitErrorBoundary;
