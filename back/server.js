const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require("./db");

// 라우팅
const userRouter = require('./routes/user');
const boardRouter = require('./routes/board');


const app = express();
app.use(cors());
app.use(express.json())

// ejs 설정
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '.')); // .은 경로

app.get("/", async (req, res) => {
  res.send("Hello Express")
});


// 서버 시작
async function startServer(){
    await db.init(); 
    let connection = await db.getConnection();
    userRouter.setConnection(connection);
    boardRouter.setConnection(connection);

    app.use("/user", userRouter);
    app.use("/board", boardRouter);
    app.listen(3000, () => {
        console.log('Server is running on port 3000');
    });
}
startServer();
