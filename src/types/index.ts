// Request interface for backend API
export interface RunTaskRequest {
  task: string;
  session_id: string;
  sandbox_id?: string;
  is_interrupt_feedback?: boolean;
}

// SSE Event interface from backend
export interface SSEEvent {
  session_id: string;
  status: 'message' | 'error' | 'interrupted';
  summary: string;
  screenshot: string;
  error_message: string;
  timestamp: string;
}

// Chat message interface for frontend state
export interface ChatMessage {
  id: string;
  type: 'user' | 'bot' | 'error' | 'interrupted';
  content: string;
  timestamp: string;
  screenshot?: string;
  error_message?: string;
  session_id: string;
}

// Session interface
export interface ChatSession {
  id: string;
  created_at: string;
  active: boolean;
  messages: ChatMessage[];
}

// Component state interfaces
export interface ChatState {
  currentSession: ChatSession;
  isConnected: boolean;
  isLoading: boolean;
  inputValue: string;
}

export interface SSEConnectionState {
  eventSource: EventSource | null;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
}

// UI Component props
export interface MessageBubbleProps {
  message: ChatMessage;
  onScreenshotClick?: (screenshot: string) => void;
}

export interface InterruptionDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onResume: () => void;
  message: string;
}

export interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (message: string) => void;
  disabled: boolean;
}