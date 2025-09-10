import { RunTaskRequest } from '../types';

// Generate unique session ID
export const generateSessionId = (): string => {
  return `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Generate unique message ID
export const generateMessageId = (): string => {
  return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// API endpoint configuration
export const API_BASE_URL = 'http://localhost';
export const TASK_ENDPOINT = `${API_BASE_URL}/run/task`;

// Send task request to backend with streaming SSE support
export const sendTaskRequest = async (
  request: RunTaskRequest,
  onMessage: (data: any) => void
): Promise<void> => {
  try {
    const response = await fetch(TASK_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    // Handle streaming SSE response
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }

        // Decode the chunk and add to buffer
        buffer += decoder.decode(value, { stream: true });
        
        // Process complete SSE events
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6); // Remove 'data: ' prefix
            
            if (data === '[DONE]') {
              return; // End of stream
            }
            
            try {
              const eventData = JSON.parse(data);
              onMessage(eventData);
            } catch (parseError) {
              console.warn('Failed to parse SSE data:', data, parseError);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    console.error('Failed to send task request:', error);
    throw error;
  }
};

// Format timestamp for display
export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

// Validate base64 image
export const isValidBase64Image = (str: string): boolean => {
  if (!str || typeof str !== 'string') return false;
  
  // Check if it starts with data:image
  if (str.startsWith('data:image/')) {
    return true;
  }
  
  // Check if it's a valid base64 string
  try {
    return btoa(atob(str)) === str;
  } catch (err) {
    return false;
  }
};