const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const multer = require("multer");
const path = require("path");
const { error } = require('console');

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Pass@123',
  database: 'kimayamb_appsjewelloans'
});

db.connect(err => {
  if (err) throw err;
  console.log('MySQL Connected...');
});

app.get('/customer', (req, res) => {
  const sql = 'select count(*) from tbl_customers';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.get('/devices', (req, res) => {
  const sql = 'select COUNT(*) from tbl_devices';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.get('/customer', (req, res) => {
  const sql = 'select count(*) from tbl_customers';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.get('/customer', (req, res) => {
  const sql = 'select count(*) from tbl_customers';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.get('/tbl_category', (req, res) => {
  const sql = 'select id,name from tbl_poster_category';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  })
});

app.get('/tbl_posters', (req, res) => {
  const sql = 'select * from tbl_posters';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  })
});

app.get('/tbl_poster_category', (req, res) => {
  const sql = 'select * from tbl_poster_category';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  })
});

app.delete('/tbl_poster_category/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM tbl_poster_category WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  });
});

app.delete('/tbl_posters/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM tbl_posters WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  });
});


const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.post("/tbl_poster", upload.fields([
  { name: "poster_thumb_url", maxCount: 1 },
  { name: "poster_img_url", maxCount: 1 }
]), (req, res) => {
  const { pos_cat_id, logo_pos, hallmark_pos, layout_mode, footer_mode, is_featured, status } = req.body;

  const baseUrl = `${req.protocol}://${req.get("host")}`;

  const poster_thumb_url = req.files["poster_thumb_url"]
    ? `${baseUrl}/uploads/${req.files["poster_thumb_url"][0].filename}`
    : null;

  const poster_img_url = req.files["poster_img_url"]
    ? `${baseUrl}/uploads/${req.files["poster_img_url"][0].filename}`
    : null;

  const sql = `
    INSERT INTO tbl_posters 
    (pos_cat_id, poster_thumb_url, poster_img_url, logo_pos, hallmark_pos, layout_mode, footer_mode, is_featured, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(sql, [pos_cat_id, poster_thumb_url, poster_img_url, logo_pos, hallmark_pos, layout_mode, footer_mode, is_featured, status], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Poster inserted successfully" });
  });
});



app.put("/tbl_poster/:id", upload.fields([
  { name: "poster_thumb_url", maxCount: 1 },
  { name: "poster_img_url", maxCount: 1 }
]), (req, res) => {
  const { id } = req.params;
  const { pos_cat_id, logo_pos, hallmark_pos, layout_mode, footer_mode, is_featured, status } = req.body;

  const baseUrl = `${req.protocol}://${req.get("host")}`;

  const poster_thumb_url = req.files["poster_thumb_url"] ? `${baseUrl}/uploads/${req.files["poster_thumb_url"][0].filename}` : null;
  const poster_img_url = req.files["poster_img_url"] ? `${baseUrl}/uploads/${req.files["poster_img_url"][0].filename}` : null;


  let sql = `UPDATE tbl_posters SET 
              pos_cat_id=?, 
              logo_pos=?, 
              hallmark_pos=?, 
              layout_mode=?, 
              footer_mode=?, 
              is_featured=?, 
              status=?`;

  let values = [pos_cat_id, logo_pos, hallmark_pos, layout_mode, footer_mode, is_featured, status];

  if (poster_thumb_url) {
    sql += `, poster_thumb_url=?`;
    values.push(poster_thumb_url);
  }
  if (poster_img_url) {
    sql += `, poster_img_url=?`;
    values.push(poster_img_url);
  }

  sql += ` WHERE id=?`;
  values.push(id);

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Poster not found" });
    }
    res.status(200).json({ message: "Poster updated successfully" });
  });
});




app.post('/tbl_poster_category', upload.fields([
  { name: "icon", maxCount: 1 }
]), (req, res) => {
  const { name, type, poster_dt, order_no, status } = req.body;
  const baseUrl = `${req.protocol}://${req.get("host")}`;

  const icon = req.files["icon"] ? `${baseUrl}/uploads/${req.files["icon"][0].filename}` : null;

  const sql = ` Insert into tbl_poster_category(name,type,icon,poster_dt,order_no,status) values(?, ?, ?, ?, ?,?)`;

  db.query(sql, [name, type, icon, poster_dt, order_no, status], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Poster Category Data inserted successfully" });
  });
})

app.put("/tbl_poster_category/:id", upload.fields([
  { name: "icon", maxCount: 1 }
]), (req, res) => {
  const { id } = req.params;
  const { name, type, poster_dt, order_no, status } = req.body;

  const baseUrl = `${req.protocol}://${req.get("host")}`;

  const icon = req.files["icon"] ? `${baseUrl}/uploads/${req.files["icon"][0].filename}` : null;

  let sql;
  let values;

  if (icon) {

    sql = `UPDATE tbl_poster_category 
           SET name = ?, type = ?, icon = ?, poster_dt = ?, order_no = ?, status = ? 
           WHERE id = ?`;
    values = [name, type, icon, poster_dt, order_no, status, id];
  } else {

    sql = `UPDATE tbl_poster_category 
           SET name = ?, type = ?, poster_dt = ?, order_no = ?, status = ? 
           WHERE id = ?`;
    values = [name, type, poster_dt, order_no, status, id];
  }

  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Poster category not found" });
    }

    res.json({ message: "Poster Category Data updated successfully" });
  });
});

app.get('/tbl_customers', (req, res) => {
  const sql = 'select * from tbl_customers';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  })
});

app.get('/device_no', (req, res) => {
  const sql = 'select c.id as c_id,count(*) as Device from tbl_customers c join tbl_devices d on c.id=d.user_id group by c.id;';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  })
});


app.put('/tbl_customers/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, mobile, expiry_date } = req.body;

  const sql = `UPDATE tbl_customers 
               SET name=?, email=?, mobile=?, expiry_date=?, updated_at=NOW()
               WHERE id=?`;

  db.query(sql, [name, email, mobile, expiry_date, id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ success: true, message: "Customer updated successfully!" });
  });
});

app.delete('/tbl_customers/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM tbl_customers WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json({ message: 'Customer deleted successfully' });
  });
});


app.get('/tbl_devices/:user_id', (req, res) => {
  const user_id = req.params.user_id;
  const sql = 'SELECT * FROM tbl_devices WHERE user_id = ?';
  db.query(sql, [user_id], (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});

app.get('/tbl_admin', (req, res) => {
  const sql = 'SELECT * FROM tbl_admin';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });

});

app.post('/tbl_admin', (req, res) => {
  const { id, name, username, password, token } = req.body;


  const checkSql = `SELECT * FROM tbl_admin WHERE id = ? OR username = ?`;

  db.query(checkSql, [id, username], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length > 0) {
      return res.status(400).json({ message: "ID or Username already exists" });
    }


    const insertSql = `INSERT INTO tbl_admin (id, name, username, password, token) VALUES (?, ?, ?, ?, ?)`;

    db.query(insertSql, [id, name, username, password, token], (err, insertResult) => {
      if (err) return res.status(500).json({ error: err.message });

      res.status(201).json({
        message: "Signup successful!",
        insertedId: insertResult.insertId,
      });
    });
  });
});




app.delete('/tbl_admin/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'DELETE FROM tbl_admin WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  });
});

app.put('/tbl_admin/:id', (req, res) => {
  const { id } = req.params;
  const { name, username, password } = req.body;

  const sql = `UPDATE tbl_admin 
               SET name=?, username=?, password=?, updated_at=NOW()
               WHERE id=?`;
 

  db.query(sql, [name, username, password, id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ success: true, message: "User updated successfully!" });
  });
});




  app.listen(3002, () => {
    console.log('Server running on port 3002');
  });