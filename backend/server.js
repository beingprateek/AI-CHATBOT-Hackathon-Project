require('dotenv').config();
const app = require('./src/app.js');
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require('./src/services/ai.service.js');

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors:{
    origin: "http://localhost:5173",
  }
});

const chatHistory = [
  {
    role: "user",
    parts: [{text: "who was the PM of INDIA in 2019 ?"}]
  },
  {
    role: "model",
    parts: [{
      text: "Narendra Modi was the Prime Minister of India in 2019. He was re-elected for his second term in May 2019. "
    }]
  }
];

io.on("connection", (socket) => {
  console.log("A user connected");

  socket.on("disconnect", () => {
    console.log('A user disconnected');
  });

  socket.on("ai-message", async(data) => {
    console.log("AI message received: ", data);

    chatHistory.push({
      role: "user",
      parts: [{text: data}]
    })
    const mama = await generateResponse(chatHistory);

    chatHistory.push({
      role: "model",
      parts: [{text: mama}]
    })
    
    console.log("AI response: ", mama);

    socket.emit("ai-message-response", mama);
  })



});

httpServer.listen(3000, ()=> {
    console.log('Server is running on port 3000');
});
