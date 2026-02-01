const express = require('express');
const app = express();

app.use(express.json());

const db = require('./db');

app.get('/', (req, res) => {
    res.send('Hello Express from GitHub Codespaces 🚀');
});

app.get('/hello', (req, res) => {
    res.send('hello vikas pandey');
});



// app.get('/users', async (req, res) => {
//     const [rows] = await db.query('SELECT * FROM users');
//     res.json({
//         data: rows,
//         meta: {
//             total: rows.length
//         }
//     });

// });

app.get('/users', async (req, res) => {
    const { search, minAge } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM users WHERE 1=1';
    let params = [];

    if (search) {
        sql += ' AND name LIKE ?';
        params.push(`%${search}%`);
    }

    if (minAge) {
        sql += ' AND age >= ?';
        params.push(minAge);
    }

    sql += ' LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await db.query(sql, params);

    res.json({
        success: true,
        page,
        users: rows
    });
});

app.get('/user_list', async (req, res) => {
    const sort = req.query.sort || 'id';
    const order = req.query.order === 'desc' ? 'DESC' : 'ASC';

    const allowedColumns = ['id', 'name', 'age', 'created_at'];

    if (!allowedColumns.includes(sort)) {
        return res.status(400).json({ error: 'Invalid sort column' });
    }

    const [rows] = await db.query(
        `SELECT * FROM users ORDER BY ${sort} ${order}`
    );

    res.json({ success: true, users: rows });
});

app.post('/users', async (req, res) => {
    try {
        const { name, email, age } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Name and email are required'
            });
        }

        const [result] = await db.query(
            'INSERT INTO users (name, email, age) VALUES (?, ?, ?)',
            [name, email, age]
        );

        res.status(201).json({
            success: true,
            message: 'User created',
            user_id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

app.get('/users_data', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM users');

        res.json({
            success: true,
            count: rows.length,
            users: rows
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

app.get('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            'SELECT * FROM users WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: rows[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


app.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age } = req.body;

        const [result] = await db.query(
            'UPDATE users SET name = ?, email = ?, age = ? WHERE id = ?',
            [name, email, age, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User updated'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


app.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            'DELETE FROM users WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User deleted'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});




app.get('/products', async (req, res) => {
    const [rows] = await db.query('SELECT * FROM products');
    res.json({
        data: rows,
        meta: {
            total: rows.length
        }
    });

});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
