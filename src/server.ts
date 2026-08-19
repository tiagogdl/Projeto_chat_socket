import express from 'express';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()
const server = http.createServer(app)
const io = new Server(server)

app.use(express.static(path.join(__dirname, '..', 'public')))

let connectedUsers = []

io.on('connection', (socket) => {
    console.log("Conexão detectada...")

    socket.on('join-request', (userName) => {
        socket.userName = userName
        connectedUsers.push(userName)
        console.log( connectedUsers )

        socket.emit('user-ok', connectedUsers)
        socket.broadcast.emit('list-update', {
            joined: userName,
            list: connectedUsers
        })
    })

    socket.on('disconnect', () => {
        connectedUsers = connectedUsers.filter(u => u != socket.userName)
        console.log(connectedUsers)

        socket.broadcast.emit('list-update', {
            left: socket.userName,
            list: connectedUsers
        })
    })

    socket.on('send-msg', (txt) => {
        let obj = {
            userName: socket.userName,
            message: txt
        }

        socket.broadcast.emit('show-msg', obj)
    })
})

server.listen(3000)