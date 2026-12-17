import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportErrorToServer } from "../lib/httpError";
import { HttpErrorView } from "./HttpErrorView";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    reportErrorToServer(
      Object.assign(error, {
        technicalDetail: errorInfo.componentStack ?? undefined,
      }),
      "ErrorBoundary",
      500,
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <HttpErrorView
            status={500}
            context="ErrorBoundary"
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
