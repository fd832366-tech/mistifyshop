<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once 'config.php';

class MistifyAPI {
    private $db;
    
    public function __construct() {
        $this->db = new SQLite3('database.db');
        $this->initDB();
    }
    
    private function initDB() {
        // Таблицы аналогичные Python версии
        $this->db->exec("CREATE TABLE IF NOT EXISTS users (...)");
        // ... остальные таблицы
    }
    
    public function register($data) {
        // Регистрация пользователя
    }
    
    public function login($data) {
        // Вход пользователя
    }
    
    public function getProducts() {
        $result = $this->db->query("SELECT * FROM products WHERE is_active = 1");
        $products = [];
        while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
            $products[] = $row;
        }
        return $products;
    }
}

$api = new MistifyAPI();
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Маршрутизация
switch($path) {
    case '/api/register':
        if ($method === 'POST') {
            $data = json_decode(file_get_contents('php://input'), true);
            echo json_encode($api->register($data));
        }
        break;
    case '/api/products':
        if ($method === 'GET') {
            echo json_encode($api->getProducts());
        }
        break;
}
?>