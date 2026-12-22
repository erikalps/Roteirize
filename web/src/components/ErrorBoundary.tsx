import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { hasError: boolean }

class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false }

    static getDerivedStateFromError(): State {
        return { hasError: true }
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Erro na interface:', error, info.componentStack)
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-fallback" role="alert">
                    <h1>Algo deu errado</h1>
                    <p>Recarregue a página para tentar de novo.</p>
                    <button type="button" onClick={() => window.location.reload()}>
                        Recarregar
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}

export default ErrorBoundary