const userList = document.getElementById('userList');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const refreshBtn = document.getElementById('refreshBtn');
const userCountSpan = document.getElementById('userCount');
const messageDiv = document.getElementById('message');

async function loadUsers(query = '') {
    let url = '/api/users';
    if (query.trim() !== '') {
        url = `/api/users/search?q=${encodeURIComponent(query)}`;
    }

    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (!response.ok) {
            showMessage(data.error || 'Ошибка при загрузке данных', 'error');
            return;
        }
        
        displayUsers(data.users || [], data.message);
    } catch (err) {
        console.error('Ошибка:', err);
        showMessage('Ошибка при загрузке данных', 'error');
    }
}

function displayUsers(users, message = '') {
    if (users.length === 0) {
        userList.innerHTML = '<div class="no-users">Пользователи не найдены</div>';
        userCountSpan.textContent = '0';
        showMessage(message || 'Нет пользователей', 'info');
        return;
    }

    let html = '';
    users.forEach(user => {
        const fullName = `${user.name} ${user.second_name} ${user.patronymic || ''}`.trim();
        const balance = user.current_balance ? user.current_balance.toFixed(2) : '0.00';
        
        html += `
            <div class="user-card">
                <div class="full-name">${fullName}</div>
                <div class="email">${user.email}</div>
                <div class="birthday">Дата рождения: ${user.birthday || 'не указана'}</div>
                <div class="balance">Баланс: ${balance} ₽</div>
                <div class="user-id" style="font-size: 0.8em; color: #999;">ID: ${user.id}</div>
            </div>
        `;
    });
    
    userList.innerHTML = html;
    userCountSpan.textContent = users.length;
    
    if (message) {
        showMessage(message, 'success');
    }
}

function showMessage(text, type = 'info') {
    if (!messageDiv) return;
    
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}

refreshBtn.addEventListener('click', () => {
    searchInput.value = '';
    loadUsers('');
});

searchBtn.addEventListener('click', () => {
    if (searchInput.value.trim() === '') {
        showMessage('Введите email для поиска', 'warning');
        return;
    }
    loadUsers(searchInput.value);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

loadUsers('');