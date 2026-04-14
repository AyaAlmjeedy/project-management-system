// هذا الملف يمكن استخدامه لتضمين JavaScript إضافي للمكونات
// على سبيل المثال، لتنسيق حالة المهام ديناميكياً

document.addEventListener('DOMContentLoaded', () => {
    // يمكن إضافة مستمعات أحداث عامة هنا لتحديث حالة المهام
    // مثل إضافة فئة CSS بناءً على قيمة حالة المهمة
    applyTaskStatusStyles();
});

function applyTaskStatusStyles() {
    document.querySelectorAll('.task-status').forEach(span => {
        const status = span.textContent.trim(); // "معلقة", "قيد التقدم", "منتهية"
        span.classList.remove('status-pending', 'status-in-progress', 'status-completed'); // إزالة أي فئات سابقة

        if (status === 'معلقة') {
            span.classList.add('status-pending');
        } else if (status === 'قيد التقدم') {
            span.classList.add('status-in-progress');
        } else if (status === 'منتهية') {
            span.classList.add('status-completed');
        }
    });
}

// يمكن استدعاء هذه الدالة بعد كل عملية تحميل أو تحديث للمهام
// لاحظ أنها مستخدمة بالفعل في `main.js` بعد `loadTasks`
// لهذا السبب، قد لا تكون هناك حاجة لإضافة منطق DOMContentLoaded هنا إذا كانت الوظائف محددة بدقة.


// إضافة تنسيقات لحالات المهام في CSS
const styleSheet = document.styleSheets[0]; // الحصول على أول ورقة أنماط

// إضافة قاعدة CSS لحالة 'معلقة'
styleSheet.insertRule(`
.task-status.status-pending {
    background-color: #ffc107; /* أصفر تحذيري */
    color: #333;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 0.9em;
    font-weight: bold;
}
`, styleSheet.cssRules.length);

// إضافة قاعدة CSS لحالة 'قيد التقدم'
styleSheet.insertRule(`
.task-status.status-in-progress {
    background-color: #17a2b8; /* أزرق معلوماتي */
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 0.9em;
    font-weight: bold;
}
`, styleSheet.cssRules.length);

// إضافة قاعدة CSS لحالة 'منتهية'
styleSheet.insertRule(`
.task-status.status-completed {
    background-color: #28a745; /* أخضر نجاح */
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 0.9em;
    font-weight: bold;
}
`, styleSheet.cssRules.length);