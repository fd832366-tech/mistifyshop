from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import bcrypt
import jwt
import datetime
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
app.config['SECRET_KEY'] = 'mistify_secret_key_2024'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['DATABASE'] = 'database.db'
CORS(app)

# Инициализация базы данных
def init_db()
    conn = sqlite3.connect(app.config['DATABASE'])
    c = conn.cursor()
    
    # Таблица пользователей
    c.execute('''CREATE TABLE IF NOT EXISTS users
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  username TEXT UNIQUE NOT NULL,
                  email TEXT UNIQUE NOT NULL,
                  password TEXT NOT NULL,
                  role TEXT DEFAULT 'customer',
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  is_active BOOLEAN DEFAULT TRUE)''')
    
    # Таблица товаров
    c.execute('''CREATE TABLE IF NOT EXISTS products
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT NOT NULL,
                  description TEXT,
                  price REAL NOT NULL,
                  strength TEXT,
                  image TEXT,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  is_active BOOLEAN DEFAULT TRUE)''')
    
    # Таблица заказов
    c.execute('''CREATE TABLE IF NOT EXISTS orders
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  user_id INTEGER,
                  items TEXT NOT NULL,
                  total REAL NOT NULL,
                  address TEXT,
                  phone TEXT,
                  status TEXT DEFAULT 'pending',
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  FOREIGN KEY (user_id) REFERENCES users (id))''')
    
    # Создаем администратора по умолчанию
    c.execute(SELECT COUNT() FROM users WHERE role='admin')
    if c.fetchone()[0] == 0
        hashed_password = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt())
        c.execute(INSERT INTO users (username, email, password, role) VALUES (, , , ),
                  ('admin', 'admin@mistify.pl', hashed_password, 'admin'))
        print(Создан администратор admin  admin123)
    
    conn.commit()
    conn.close()

# Регистрация пользователя
@app.route('apiregister', methods=['POST'])
def register()
    try
        data = request.get_json()
        username = data['username']
        email = data['email']
        password = data['password']
        
        conn = sqlite3.connect(app.config['DATABASE'])
        c = conn.cursor()
        
        # Проверяем существующего пользователя
        c.execute(SELECT id FROM users WHERE email =  OR username = , (email, username))
        if c.fetchone()
            conn.close()
            return jsonify({'error' 'Пользователь уже существует'}), 400
        
        # Хешируем пароль
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        c.execute(INSERT INTO users (username, email, password) VALUES (, , ),
                  (username, email, hashed_password))
        user_id = c.lastrowid
        
        # Создаем JWT токен
        token = jwt.encode({
            'user_id' user_id,
            'username' username,
            'role' 'customer',
            'exp' datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'message' 'Регистрация успешна',
            'token' token,
            'user' {
                'id' user_id,
                'username' username,
                'email' email,
                'role' 'customer'
            }
        })
        
    except Exception as e
        return jsonify({'error' str(e)}), 500

# Вход пользователя
@app.route('apilogin', methods=['POST'])
def login()
    try
        data = request.get_json()
        login = data['login']
        password = data['password']
        
        conn = sqlite3.connect(app.config['DATABASE'])
        c = conn.cursor()
        
        c.execute('''SELECT id, username, email, password, role 
                     FROM users WHERE (username =  OR email = ) AND is_active = TRUE''', 
                  (login, login))
        user = c.fetchone()
        
        if not user or not bcrypt.checkpw(password.encode('utf-8'), user[3])
            conn.close()
            return jsonify({'error' 'Неверные учетные данные'}), 400
        
        # Создаем JWT токен
        token = jwt.encode({
            'user_id' user[0],
            'username' user[1],
            'role' user[4],
            'exp' datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, app.config['SECRET_KEY'], algorithm='HS256')
        
        conn.close()
        
        return jsonify({
            'message' 'Вход успешен',
            'token' token,
            'user' {
                'id' user[0],
                'username' user[1],
                'email' user[2],
                'role' user[4]
            }
        })
        
    except Exception as e
        return jsonify({'error' str(e)}), 500

# Получить все товары
@app.route('apiproducts', methods=['GET'])
def get_products()
    try
        conn = sqlite3.connect(app.config['DATABASE'])
        c = conn.cursor()
        c.execute(SELECT  FROM products WHERE is_active = TRUE)
        products = []
        for row in c.fetchall()
            products.append({
                'id' row[0],
                'name' row[1],
                'description' row[2],
                'price' row[3],
                'strength' row[4],
                'image' row[5],
                'created_at' row[6]
            })
        conn.close()
        return jsonify(products)
    except Exception as e
        return jsonify({'error' str(e)}), 500

if __name__ == '__main__'
    init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)