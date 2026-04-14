// عناوين الـ API
const API_BASE_URL = window.location.protocol + "//" + window.location.hostname + "/pro-management/api/"; // تأكد من المسار الصحيح
const PROJECTS_API_URL = API_BASE_URL + "projects.php";
const TASKS_API_URL = API_BASE_URL + "tasks.php";

// العناصر الرئيسية في DOM
const pages = document.querySelectorAll('.page-content');
const navItems = document.querySelectorAll('.nav-item');
const loadingSpinner = document.getElementById('loading-spinner');
const messagesContainer = document.getElementById('messages-container');

// متغيرات للمودال
let currentDeleteItem = null; // لتخزين العنصر المراد حذفه
let currentDeleteType = null; // project أو task

// عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    // تفعيل أول صفحة (الرئيسية) عند التحميل
    showPage('dashboard');
    loadDashboardStats();
    loadProjectsForFilter(); // تحميل المشاريع لقائمة الفلتر في صفحة المهام
    attachNavListeners(); // إرفاق مستمعي الأحداث لعناصر التنقل
});

// إرفاق مستمعي الأحداث لعناصر التنقل في الشريط الجانبي
function attachNavListeners() {
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const pageId = item.dataset.page;
            showPage(pageId);
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // تنفيذ وظائف تحميل البيانات الخاصة بكل صفحة
            if (pageId === 'projects') {
                loadProjects();
            } else if (pageId === 'tasks') {
                loadProjectsForFilter(); // تحديث قائمة المشاريع في فلتر المهام
                // تحميل المهام سيتم عند اختيار مشروع من القائمة
                document.getElementById('project-filter').value = ''; // إعادة تعيين فلتر المشروع
                document.getElementById('task-status-filter').value = ''; // إعادة تعيين فلتر الحالة
                document.getElementById('tasks-table-body').innerHTML = ''; // مسح المهام المعروضة
                document.getElementById('no-tasks-message').style.display = 'block';
            } else if (pageId === 'dashboard') {
                loadDashboardStats();
            }
        });
    });
}

// إظهار صفحة معينة وإخفاء البقية
function showPage(pageId) {
    pages.forEach(page => {
        page.classList.remove('active-page');
    });
    document.getElementById(`${pageId}-page`).classList.add('active-page');
    document.querySelector('.header h2').textContent = document.querySelector(`.nav-item[data-page="${pageId}"] span`).textContent;
}

// -----------------------------------------------------------------------------
// وظائف المساعدات العامة (Fetch, رسائل النظام، التحميل)
// -----------------------------------------------------------------------------

// دالة لإظهار/إخفاء مؤشر التحميل
function toggleLoading(show) {
    loadingSpinner.style.display = show ? 'flex' : 'none';
}

// دالة لعرض رسائل للمستخدم
function showMessage(message, type = 'info') { // type يمكن أن تكون 'success', 'error', 'info'
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    let iconClass = '';
    if (type === 'success') iconClass = 'fas fa-check-circle';
    else if (type === 'error') iconClass = 'fas fa-times-circle';
    else iconClass = 'fas fa-info-circle';

    messageDiv.innerHTML = `<i class="${iconClass}"></i> ${message}`;
    messagesContainer.appendChild(messageDiv);

    // إزالة الرسالة بعد 5 ثوانٍ
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// دالة مساعدة لعمل طلبات API
async function fetchData(url, method = 'GET', data = null) {
    toggleLoading(true);
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };
        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `فشل طلب API: ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        showMessage(`حدث خطأ: ${error.message}`, 'error');
        console.error('Fetch error:', error);
        return null;
    } finally {
        toggleLoading(false);
    }
}

// -----------------------------------------------------------------------------
// وظائف صفحة المشاريع
// -----------------------------------------------------------------------------

// تحميل وعرض المشاريع
async function loadProjects() {
    const projectsTableBody = document.getElementById('projects-table-body');
    const noProjectsMessage = document.getElementById('no-projects-message');
    projectsTableBody.innerHTML = ''; // مسح المحتوى الحالي

    const projects = await fetchData(PROJECTS_API_URL);

    if (projects && projects.length > 0) {
        noProjectsMessage.style.display = 'none';
        projects.forEach(project => {
            const row = projectsTableBody.insertRow();
            row.innerHTML = `
                <td>${project.name}</td>
                <td>${project.description}</td>
                <td>${project.task_count || 0}</td>
                <td class="actions">
                    <button class="btn edit-btn" onclick="editProject(${project.id}, '${project.name}', '${project.description}')">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="btn delete-btn" onclick="confirmDelete(${project.id}, '${project.name}', 'project')">
                        <i class="fas fa-trash-alt"></i> حذف
                    </button>
                </td>
            `;
        });
    } else {
        noProjectsMessage.style.display = 'block';
    }
}

// فتح مودال إضافة/تعديل مشروع
function openProjectModal(id = '', name = '', description = '') {
    const modal = document.getElementById('project-modal');
    document.getElementById('project-modal-title').textContent = id ? 'تعديل مشروع' : 'إضافة مشروع جديد';
    document.getElementById('project-id').value = id;
    document.getElementById('project-name').value = name;
    document.getElementById('project-description').value = description;
    modal.style.display = 'flex';
}

// إغلاق مودال المشروع
function closeProjectModal() {
    document.getElementById('project-modal').style.display = 'none';
    document.getElementById('project-form').reset(); // إعادة تعيين حقول النموذج
}

// حفظ (إضافة أو تحديث) مشروع
document.getElementById('project-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('project-id').value;
    const name = document.getElementById('project-name').value;
    const description = document.getElementById('project-description').value;

    const projectData = { name, description };
    let result;

    if (id) {
        // تحديث مشروع موجود
        projectData.id = id;
        result = await fetchData(`${PROJECTS_API_URL}`, 'PUT', projectData);
    } else {
        // إضافة مشروع جديد
        result = await fetchData(PROJECTS_API_URL, 'POST', projectData);
    }

    if (result && result.message) {
        showMessage(result.message, result.message.includes('بنجاح') ? 'success' : 'error');
        closeProjectModal();
        loadProjects(); // إعادة تحميل المشاريع بعد التعديل/الإضافة
        loadProjectsForFilter(); // تحديث قائمة الفلتر
    }
});

// تعديل مشروع
function editProject(id, name, description) {
    openProjectModal(id, name, description);
}

// فتح مودال تأكيد الحذف
function confirmDelete(id, name, type) {
    document.getElementById('delete-item-name').textContent = name;
    document.getElementById('confirm-delete-modal').style.display = 'flex';
    currentDeleteItem = id;
    currentDeleteType = type;
}

// إغلاق مودال تأكيد الحذف
function closeConfirmDeleteModal() {
    document.getElementById('confirm-delete-modal').style.display = 'none';
    currentDeleteItem = null;
    currentDeleteType = null;
}

// معالجة تأكيد الحذف
document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    if (currentDeleteItem && currentDeleteType) {
        let url = '';
        if (currentDeleteType === 'project') {
            url = `${PROJECTS_API_URL}?id=${currentDeleteItem}`;
        } else if (currentDeleteType === 'task') {
            url = `${TASKS_API_URL}?id=${currentDeleteItem}`;
        }

        const result = await fetchData(url, 'DELETE');
        if (result && result.message) {
            showMessage(result.message, result.message.includes('بنجاح') ? 'success' : 'error');
            closeConfirmDeleteModal();
            if (currentDeleteType === 'project') {
                loadProjects();
                loadProjectsForFilter(); // تحديث قائمة الفلتر
            } else if (currentDeleteType === 'task') {
                loadTasks(); // إعادة تحميل المهام للمشروع الحالي
            }
        }
    }
});

// -----------------------------------------------------------------------------
// وظائف صفحة المهام
// -----------------------------------------------------------------------------

// تحميل المشاريع في قائمة الفلتر لصفحة المهام
async function loadProjectsForFilter() {
    const projectFilter = document.getElementById('project-filter');
    projectFilter.innerHTML = '<option value="">اختر مشروع لعرض مهامه</option>'; // إعادة تعيين القائمة

    const projects = await fetchData(PROJECTS_API_URL);
    if (projects && projects.length > 0) {
        projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            projectFilter.appendChild(option);
        });
    }
}

// تحميل وعرض المهام للمشروع المحدد
async function loadTasks() {
    const projectFilter = document.getElementById('project-filter');
    const selectedProjectId = projectFilter.value;
    const taskStatusFilter = document.getElementById('task-status-filter');
    const selectedStatus = taskStatusFilter.value;

    const tasksTableBody = document.getElementById('tasks-table-body');
    const noTasksMessage = document.getElementById('no-tasks-message');
    tasksTableBody.innerHTML = ''; // مسح المحتوى الحالي

    if (!selectedProjectId) {
        noTasksMessage.style.display = 'block';
        noTasksMessage.querySelector('p').innerHTML = 'الرجاء اختيار مشروع لعرض مهامه أو <a href="#" onclick="openTaskModal()">إضافة مهمة جديدة</a>.';
        return;
    }

    // تخزين الـ project_id في حقل مخفي للمودال
    document.getElementById('task-project-id').value = selectedProjectId;

    let url = `${TASKS_API_URL}?project_id=${selectedProjectId}`;
    if (selectedStatus) {
        url += `&status=${selectedStatus}`;
    }

    const tasks = await fetchData(url);

    if (tasks && tasks.length > 0) {
        noTasksMessage.style.display = 'none';
        tasks.forEach(task => {
            const row = tasksTableBody.insertRow();
            let statusText = '';
            let statusClass = '';
            switch(task.status) {
                case 'pending': statusText = 'معلقة'; statusClass = 'status-pending'; break;
                case 'in-progress': statusText = 'قيد التقدم'; statusClass = 'status-in-progress'; break;
                case 'completed': statusText = 'منتهية'; statusClass = 'status-completed'; break;
                default: statusText = task.status;
            }
            row.innerHTML = `
                <td>${task.name}</td>
                <td>${task.description || 'لا يوجد وصف'}</td>
                <td><span class="task-status ${statusClass}">${statusText}</span></td>
                <td class="actions">
                    <button class="btn edit-btn" onclick="editTask(${task.id}, ${task.project_id}, '${task.name}', '${task.description}', '${task.status}')">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="btn delete-btn" onclick="confirmDelete(${task.id}, '${task.name}', 'task')">
                        <i class="fas fa-trash-alt"></i> حذف
                    </button>
                </td>
            `;
        });
    } else {
        noTasksMessage.style.display = 'block';
        noTasksMessage.querySelector('p').innerHTML = 'لا توجد مهام لهذا المشروع حتى الآن. <a href="#" onclick="openTaskModal()">ابدأ بإضافة مهمة جديدة</a>.';
    }
}

// فتح مودال إضافة/تعديل مهمة
function openTaskModal(id = '', project_id = '', name = '', description = '', status = 'pending') {
    const modal = document.getElementById('task-modal');
    document.getElementById('task-modal-title').textContent = id ? 'تعديل مهمة' : 'إضافة مهمة جديدة';
    document.getElementById('task-id').value = id;
    // التأكد من أن project_id في المودال هو نفسه المشروع المختار حالياً
    const currentSelectedProjectId = document.getElementById('project-filter').value;
    document.getElementById('task-project-id').value = project_id || currentSelectedProjectId;
    document.getElementById('task-name').value = name;
    document.getElementById('task-description').value = description;
    document.getElementById('task-status').value = status;

    // إذا لم يكن هناك مشروع مختار، لا يمكن إضافة مهمة
    if (!document.getElementById('task-project-id').value) {
        showMessage('الرجاء اختيار مشروع أولاً لإضافة مهمة.', 'info');
        return;
    }
    modal.style.display = 'flex';
}

// إغلاق مودال المهمة
function closeTaskModal() {
    document.getElementById('task-modal').style.display = 'none';
    document.getElementById('task-form').reset();
}

// حفظ (إضافة أو تحديث) مهمة
document.getElementById('task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('task-id').value;
    const project_id = document.getElementById('task-project-id').value;
    const name = document.getElementById('task-name').value;
    const description = document.getElementById('task-description').value;
    const status = document.getElementById('task-status').value;

    const taskData = { project_id, name, description, status };
    let result;

    if (id) {
        // تحديث مهمة موجودة
        taskData.id = id;
        result = await fetchData(`${TASKS_API_URL}`, 'PUT', taskData);
    } else {
        // إضافة مهمة جديدة
        result = await fetchData(TASKS_API_URL, 'POST', taskData);
    }

    if (result && result.message) {
        showMessage(result.message, result.message.includes('بنجاح') ? 'success' : 'error');
        closeTaskModal();
        loadTasks(); // إعادة تحميل المهام للمشروع الحالي
        loadDashboardStats(); // تحديث إحصائيات لوحة التحكم
    }
});

// تعديل مهمة
function editTask(id, project_id, name, description, status) {
    openTaskModal(id, project_id, name, description, status);
}

// -----------------------------------------------------------------------------
// وظائف صفحة لوحة التحكم (الرئيسية)
// -----------------------------------------------------------------------------

async function loadDashboardStats() {
    const projects = await fetchData(PROJECTS_API_URL);
    let allTasks = [];

    if (projects) {
        document.getElementById('total-projects-count').textContent = projects.length;

        // جلب جميع المهام من جميع المشاريع لحساب الإحصائيات
        for (const project of projects) {
            const tasks = await fetchData(`${TASKS_API_URL}?project_id=${project.id}`);
            if (tasks) {
                allTasks = allTasks.concat(tasks);
            }
        }
    }

    document.getElementById('total-tasks-count').textContent = allTasks.length;
    document.getElementById('completed-tasks-count').textContent = allTasks.filter(task => task.status === 'completed').length;
    document.getElementById('in-progress-tasks-count').textContent = allTasks.filter(task => task.status === 'in-progress').length;

    // تحديث الأنشطة الأخيرة (لأغراض العرض فقط، يمكن تحسينها بجلب الأنشطة الفعلية)
    const recentActivitiesList = document.getElementById('recent-activities-list');
    recentActivitiesList.innerHTML = '';
    const sortedTasks = allTasks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5); // أحدث 5 مهام

    if (sortedTasks.length > 0) {
        sortedTasks.forEach(task => {
            const li = document.createElement('li');
            const projectName = projects.find(p => p.id == task.project_id)?.name || 'مشروع غير معروف';
            let statusText = '';
            switch(task.status) {
                case 'pending': statusText = 'معلقة'; break;
                case 'in-progress': statusText = 'قيد التقدم'; break;
                case 'completed': statusText = 'منتهية'; break;
            }
            li.innerHTML = `
                <span>تم تحديث المهمة <strong>"${task.name}"</strong> في مشروع <strong>"${projectName}"</strong> إلى حالة <strong>"${statusText}"</strong>.</span>
                <span class="timestamp">${new Date(task.created_at).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            `;
            recentActivitiesList.appendChild(li);
        });
    } else {
        recentActivitiesList.innerHTML = '<li>لا توجد أنشطة حديثة لعرضها.</li>';
    }
}