import { Server as SocketIOServer } from "socket.io"
import ApiError from "../errors/ApiErrors"

interface UserSocketMap {
  [id: string]: string
}

// Global Variables
const userSocketMap: UserSocketMap = {}
let io: SocketIOServer

export const getReciverSocketId = (id: string) => {
  return userSocketMap[id]
}

export function initializeSocket(socketServer: SocketIOServer) {
  io = socketServer

  // socket connection
  io.on("connection", (socket: any) => {
    console.log("New client connected:", socket.id)

    const id = socket.handshake.query.id as string
    console.log("Socket connected for this userId :", id)

    if (id && !userSocketMap[id]) {
      userSocketMap[id] = socket.id
    } else {
      console.log("User already connected.")
    }

    // Join room (for private chat between teacher and student)
    socket.on("join_chat_room", (roomId: string) => {
      socket.join(roomId)
      console.log(`User joined room: ${roomId}`)
    })

    socket.on("is_user_online", (userId: string, callback: any) => {
      const isOnline = !!userSocketMap[userId]
      callback(isOnline)
    })

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id)
      for (const id in userSocketMap) {
        if (userSocketMap[id] === socket.id) {
          delete userSocketMap[id]
          break
        }
      }
    })
  })
}

export function getSocketInstance() {
  if (!io) {
    throw new ApiError(500, "Socket not initialized")
  }

  return io
}
