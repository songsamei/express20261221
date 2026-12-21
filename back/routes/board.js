const express = require('express');
const router = express.Router();
const jwtAuthentication = require("../middleware/jwtAuthentication");
const limiter = require("../middleware/rate-limit");
let connection;
router.setConnection = (conn) => {
    connection = conn;
}

router.get('/', async (req, res) => {
  const { order } = req.query;
  console.log("order => " + order);
  try {
    let query = `
        SELECT 
            B.*,
            U.NAME,
            TO_CHAR(B.CDATETIME, 'YYYY-MM-DD') AS CDATE
        FROM TBL_BOARD B
        INNER JOIN TBL_USER U ON B.USERID = U.USERID 
    `
    if(order != ""){
        query += order;
    }

    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name);
    // 쿼리 결과를 JSON 형태로 변환
    const rows = result.rows.map(row => {
      // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
      const obj = {};
      columnNames.forEach((columnName, index) => {
        obj[columnName] = row[index];
      });
      return obj;
    });

    res.json({
        result : "success",
        list : rows
    });
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});

router.get('/:boardNo', async (req, res) => {
  const { boardNo } = req.params;
  try {
    let query = `SELECT * FROM TBL_BOARD WHERE BOARDNO = '${boardNo}'`;
    console.log(query);

    const result = await connection.execute(query);
    const columnNames = result.metaData.map(column => column.name);

    // 쿼리 결과를 JSON 형태로 변환
    const rows = result.rows.map(row => {
      // 각 행의 데이터를 컬럼명에 맞게 매핑하여 JSON 객체로 변환
      const obj = {};
      columnNames.forEach((columnName, index) => {
        obj[columnName] = row[index];
      });
      return obj;
    });

    res.json({
        result : "success",
        info : rows[0] // {}
    }); // [{}]
  } catch (error) {
    console.error('Error executing query', error);
    res.status(500).send('Error executing query');
  }
});

router.delete('/:boardNo', jwtAuthentication, async (req, res) => {
  const { boardNo } = req.params;
  
  try {
    await connection.execute(
      `DELETE FROM TBL_BOARD WHERE BOARDNO = :boardNo`,
      [boardNo],
      { autoCommit: true }
    );
    res.json({
        result : "success"
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

router.post('/', limiter(3, 120000), async (req, res) => {
  const { title, content, userId } = req.body;

  try {
    await connection.execute(
      `INSERT INTO TBL_BOARD(BOARDNO, TITLE, CONTENTS, USERID) VALUES(BOARD_SEQ.NEXTVAL, :title, :content, :userId)`,
      [ title, content, userId],
      { autoCommit: true }
    );
    res.json({
        result : "success",
        message : "추가되었습니다."
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

router.put('/:boardNo', async (req, res) => {
  const { boardNo } = req.params;
  const { title, content } = req.body;

  try {
    await connection.execute(
      `UPDATE TBL_BOARD SET TITLE = :title , CONTENTS = :content, UDATETIME = SYSDATE WHERE BOARDNO = :boardNo`,
      [ title, content, boardNo ],
      { autoCommit: true }
    );
    res.json({
        result : "success",
        message : "수정되었습니다."
    });
  } catch (error) {
    console.error('Error executing delete', error);
    res.status(500).send('Error executing delete');
  }
});

module.exports = router;