import { Server as HTTPServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { authenticateByPCPID } from '../services/pcp-auth'

export function setupWebSocket(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }
  })

  io.use(async (socket, next) => {
    const pcpInput = socket.handshake.auth.pcp_id

    if (!pcpInput) {
      return next(new Error('No PCP ID provided'))
    }

    const result = await authenticateByPCPID(pcpInput)

    if (!result.success) {
      return next(new Error('Invalid PCP ID'))
    }

    socket.data.user = result.user
    socket.data.pcpSummary = getPcpSummary(result.user!.pcp_file)
    next()
  })

  io.on('connection', (socket) => {
    const user = socket.data.user

    console.log(`User connected: ${user.pcp_id}`)

    socket.on('thread:subscribe', ({ threadId }) => {
      socket.join(`thread:${threadId}`)

      socket.to(`thread:${threadId}`).emit('thread:user_joined', {
        userId: user.id,
        username: user.pcp_file.metadata?.entity?.name || user.pcp_id,
        pcpSummary: socket.data.pcpSummary
      })
    })

    socket.on('thread:unsubscribe', ({ threadId }) => {
      socket.leave(`thread:${threadId}`)
    })

    socket.on('thread:typing', async ({ threadId }) => {
      socket.to(`thread:${threadId}`).emit('thread:typing_start', {
        userId: user.id,
        username: user.pcp_file.metadata?.entity?.name || user.pcp_id
      })

      // Auto-stop after 3 seconds
      setTimeout(() => {
        socket.to(`thread:${threadId}`).emit('thread:typing_stop', {
          userId: user.id
        })
      }, 3000)
    })

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${user.pcp_id}`)
    })
  })

  return io
}

function getPcpSummary(pcp: any): string {
  const name = pcp.metadata?.entity?.name || 'Unknown'
  const domains = pcp.personality?.domains || []
  const languages = domains
    ?.filter((d: any) => d.type === 'programming_language')
    .slice(0, 2)
    .map((d: any) => d.name)
    .join(' • ') || ''

  return languages ? `${name} • ${languages}` : name
}
