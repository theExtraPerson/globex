import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card, CardBody, Button } from '@heroui/react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
                    <Card className="max-w-md w-full border-none shadow-2xl">
                        <CardBody className="p-8 text-center space-y-6">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto">
                                <AlertTriangle className="w-8 h-8 text-red-600" />
                            </div>
                            <div className="space-y-2">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Something went wrong</h1>
                                <p className="text-gray-600 dark:text-gray-400">
                                    An unexpected error occurred. We've been notified and are working on a fix.
                                </p>
                                {process.env.NODE_ENV === 'development' && (
                                    <pre className="text-xs bg-gray-100 p-3 rounded text-left overflow-auto max-h-32 text-red-500">
                                        {this.state.error?.message}
                                    </pre>
                                )}
                            </div>
                            <Button
                                color="primary"
                                size="lg"
                                fullWidth
                                startContent={<RefreshCcw className="w-4 h-4" />}
                                onClick={() => window.location.reload()}
                            >
                                Reload Application
                            </Button>
                        </CardBody>
                    </Card>
                </div>
            );
        }

        return this.children;
    }
}
