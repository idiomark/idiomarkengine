'use client'

import { SocketProvider, useSocket } from '../../components/real-time/SocketProvider'

function TestSocket() {
  const { socket, connected } = useSocket()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-4">WebSocket Connection Test</h1>

        <div className="space-y-4">
          <div className={`p-4 rounded-lg ${connected ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <p className="font-semibold">
              Status: {connected ? 'Connected' : 'Disconnected'}
            </p>
          </div>

          {connected && (
            <div className="space-y-2">
              <button
                onClick={() => socket?.emit('thread:subscribe', { threadId: 'test' })}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
              >
                Join Test Thread
              </button>

              <button
                onClick={() => socket?.emit('thread:typing', { threadId: 'test' })}
                className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition ml-2"
              >
                Send Typing Indicator
              </button>

              <button
                onClick={() => socket?.emit('thread:unsubscribe', { threadId: 'test' })}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition ml-2"
              >
                Leave Test Thread
              </button>
            </div>
          )}

          <div className="mt-6 p-4 bg-gray-50 rounded border border-gray-200">
            <p className="text-sm text-gray-600">
              Open browser console to see connection logs and events.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TestPage() {
  return (
    <SocketProvider pcpId="test_user">
      <TestSocket />
    </SocketProvider>
  )
}
