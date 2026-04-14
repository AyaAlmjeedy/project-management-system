<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// تضمين ملف الاتصال بقاعدة البيانات
include_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input")); // لاستقبال بيانات POST/PUT كـ JSON

switch ($method) {
    case 'GET':
        // جلب جميع المشاريع أو مشروع واحد بالـ ID
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $stmt = $conn->prepare("SELECT * FROM projects WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            $project = $result->fetch_assoc();
            echo json_encode($project);
        } else {
            $result = $conn->query("SELECT p.*, COUNT(t.id) as task_count 
                                    FROM projects p 
                                    LEFT JOIN tasks t ON p.id = t.project_id 
                                    GROUP BY p.id 
                                    ORDER BY p.created_at DESC");
            $projects = [];
            while ($row = $result->fetch_assoc()) {
                $projects[] = $row;
            }
            echo json_encode($projects);
        }
        break;

    case 'POST':
        // إضافة مشروع جديد
        if (!empty($data->name) && !empty($data->description)) {
            $name = $data->name;
            $description = $data->description;
            $stmt = $conn->prepare("INSERT INTO projects (name, description) VALUES (?, ?)");
            $stmt->bind_param("ss", $name, $description);
            if ($stmt->execute()) {
                echo json_encode(["message" => "تم إضافة المشروع بنجاح.", "id" => $conn->insert_id]);
            } else {
                echo json_encode(["message" => "فشل إضافة المشروع."]);
            }
        } else {
            echo json_encode(["message" => "الاسم والوصف مطلوبان."]);
        }
        break;

    case 'PUT':
        // تحديث مشروع موجود
        if (!empty($data->id) && !empty($data->name) && !empty($data->description)) {
            $id = $data->id;
            $name = $data->name;
            $description = $data->description;
            $stmt = $conn->prepare("UPDATE projects SET name = ?, description = ? WHERE id = ?");
            $stmt->bind_param("ssi", $name, $description, $id);
            if ($stmt->execute()) {
                echo json_encode(["message" => "تم تحديث المشروع بنجاح."]);
            } else {
                echo json_encode(["message" => "فشل تحديث المشروع."]);
            }
        } else {
            echo json_encode(["message" => "الـ ID، الاسم والوصف مطلوبون."]);
        }
        break;

    case 'DELETE':
        // حذف مشروع
        if (isset($_GET['id'])) {
            $id = $_GET['id'];
            $stmt = $conn->prepare("DELETE FROM projects WHERE id = ?");
            $stmt->bind_param("i", $id);
            if ($stmt->execute()) {
                echo json_encode(["message" => "تم حذف المشروع بنجاح."]);
            } else {
                echo json_encode(["message" => "فشل حذف المشروع."]);
            }
        } else {
            echo json_encode(["message" => "الـ ID مطلوب."]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "طريقة الطلب غير مسموح بها."]);
        break;
}

$conn->close();
?>