<?php
// إعدادات الاتصال بقاعدة البيانات
define('DB_HOST', 'localhost');
define('DB_USER', 'root'); // اسم المستخدم لقاعدة البيانات، عادةً يكون 'root' في التطوير المحلي
define('DB_PASS', '');     // كلمة المرور لقاعدة البيانات، اتركها فارغة إذا لم تكن هناك كلمة مرور
define('DB_NAME', 'project_management_db'); // اسم قاعدة البيانات

// محاولة الاتصال بقاعدة البيانات
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// التحقق من وجود أخطاء في الاتصال
if ($conn->connect_error) {
    die("فشل الاتصال بقاعدة البيانات: " . $conn->connect_error);
}

// تعيين ترميز الأحرف للاتصال
$conn->set_charset("utf8mb4");
?>